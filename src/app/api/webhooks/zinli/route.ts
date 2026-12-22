import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const cleanEnv = (val?: string) => (val ? val.replace(/[\uFEFF\u200B]/g, '').trim() : '');
const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
const supabaseKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY) || cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
const isConfigured = Boolean(supabaseUrl && supabaseUrl.startsWith('http') && !supabaseUrl.includes('[SENSITIVE]') && supabaseKey && !supabaseKey.includes('[SENSITIVE]'));
const supabase = isConfigured ? createClient(supabaseUrl, supabaseKey) : null;

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// Zinli Webhook (Validación criptográfica HMAC-SHA256)
export async function POST(req: Request) {
  try {
    const signature = req.headers.get('x-zinli-signature') || req.headers.get('x-signature');
    const secret = process.env.ZINLI_WEBHOOK_SECRET;

    if (!signature) {
      return NextResponse.json({ error: 'Unauthorized. Firma criptográfica HMAC ausente' }, { status: 401 });
    }

    if (!secret) {
      console.warn("[Webhook Zinli] Rechazado: ZINLI_WEBHOOK_SECRET no configurado.");
      return NextResponse.json({ error: 'Unauthorized. ZINLI_WEBHOOK_SECRET no configurado en el servidor' }, { status: 401 });
    }

    const rawBody = await req.text();
    const expectedSignature = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

    if (!timingSafeMatch(signature.toLowerCase(), expectedSignature.toLowerCase())) {
      console.warn("[Webhook Zinli] Firma HMAC inválida detectada.");
      return NextResponse.json({ error: 'Unauthorized. Firma HMAC inválida' }, { status: 401 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase no configurado o fuera de línea', success: false }, { status: 503 });
    }

    const payload = JSON.parse(rawBody);
    // Payload verificado criptográficamente
    const { referenceId, amountUSD, customerPhone, status } = payload;
    
    if (status !== 'COMPLETED') {
      return NextResponse.json({ success: true, message: 'Ignored or pending' });
    }

    if (!customerPhone || typeof amountUSD !== 'number' || isNaN(amountUSD) || amountUSD <= 0) {
      return NextResponse.json({ error: 'Monto o teléfono de cliente inválido' }, { status: 400 });
    }

    // Idempotencia estricta usando referenceId para impedir doble acreditación por reintento/replay
    const txId = referenceId ? `zinli_${String(referenceId).trim()}` : '';
    if (txId) {
      const { data: existingTx } = await supabase
        .from('transactions')
        .select('id')
        .eq('id', txId)
        .maybeSingle();

      if (existingTx) {
        return NextResponse.json({ success: true, message: 'Already processed', idempotent: true });
      }
    }

    const syncId = "kfs-general-db-prod";
    let attempts = 0;
    const maxAttempts = 3;
    let writeSuccess = false;

    while (attempts < maxAttempts && !writeSuccess) {
      attempts++;

      const { data: storeData, error: storeError } = await supabase
        .from('kfs_store_states')
        .select('db_state, updated_at')
        .eq('id', syncId)
        .single();

      if (storeError || !storeData) {
        return NextResponse.json({ error: 'Database state not found or Supabase unreachable', success: false }, { status: 503 });
      }

      const oldUpdatedAt = storeData.updated_at;
      const db = storeData.db_state;
      // Buscamos al cliente por teléfono (ya que Zinli se asocia al teléfono)
      const customerIdx = db.customers?.findIndex((c: any) => c.phone === customerPhone);
      
      if (customerIdx === undefined || customerIdx === -1) {
        return NextResponse.json({ error: 'Customer not found by phone' }, { status: 404 });
      }

      const customer = db.customers[customerIdx];
      const isFirstRecharge = !customer.hasRecharged;
      let kPointsBonus = 0;

      if (amountUSD >= 5 && amountUSD < 10) kPointsBonus = 100;
      else if (amountUSD >= 10 && amountUSD < 20) kPointsBonus = 300;
      else if (amountUSD >= 20) kPointsBonus = 800;

      const updatedCustomers = [...(db.customers || [])];
      updatedCustomers[customerIdx] = {
        ...customer,
        real_balance: (customer.real_balance || 0) + amountUSD,
        k_points_balance: (customer.k_points_balance || 0) + kPointsBonus,
        hasRecharged: true
      };

      if (isFirstRecharge && customer.referred_by_customer_id) {
         const refId = customer.referred_by_customer_id;
         const cIdx = updatedCustomers.findIndex((c: any) => c.id === refId);
         if (cIdx !== -1) {
             updatedCustomers[cIdx] = {
                 ...updatedCustomers[cIdx],
                 k_points_balance: (updatedCustomers[cIdx].k_points_balance || 0) + 500,
                 k_points_expiry: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
             };
         }
      }

      const newDb = { ...db, customers: updatedCustomers };

      const nextUpdatedAt = new Date().toISOString();
      const { data: updateData, error: updateError } = await supabase
        .from('kfs_store_states')
        .update({
          db_state: newDb,
          updated_at: nextUpdatedAt
        })
        .eq('id', syncId)
        .eq('updated_at', oldUpdatedAt)
        .select();

      if (!updateError && updateData && updateData.length > 0) {
        writeSuccess = true;

        // Dual-sync customer to relational tables
        try {
          const cust = updatedCustomers[customerIdx];
          await supabase.from('customers').update({
            walletUSD: cust.real_balance,
            k_points_balance: cust.k_points_balance || 0
          }).eq('phone', customerPhone);
          await supabase.from('kfs_customers').update({
            kpoints_balance: cust.k_points_balance || 0
          }).eq('phone', customerPhone);
          if (txId) {
            await supabase.from('transactions').insert({
              id: txId,
              clientId: 'zinli_system',
              customerId: cust.id,
              type: 'RECHARGE',
              amount: amountUSD,
              paymentMethod: 'ZINLI',
              status: 'COMPLETED',
              timestamp: nextUpdatedAt
            });
            await supabase.from('kfs_transactions').insert({
              id: txId,
              type: 'RECHARGE',
              amount_usd: amountUSD,
              currency: 'USD',
              status: 'COMPLETED',
              sender_id: 'zinli_system',
              receiver_id: cust.id,
              created_at: nextUpdatedAt
            });
          }
        } catch (_e) {
          // Relational sync notice
        }
      } else {
        console.warn(`[Collision Detectado] Intento ${attempts}/${maxAttempts} para zinli webhook de ${customerPhone}. Reintentando...`);
        await new Promise(r => setTimeout(r, 50 + Math.floor(Math.random() * 100)));
      }
    }

    if (!writeSuccess) {
      return NextResponse.json({ error: 'Update conflict. Please try again.' }, { status: 409 });
    }

    return NextResponse.json({ success: true, message: "Zinli funds added" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
