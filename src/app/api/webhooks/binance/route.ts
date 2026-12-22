import crypto from 'crypto';
import { KFS_BRAND } from "../../../../config/brandConfig";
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

// Binance Pay Webhook
export async function POST(req: Request) {
  try {
    // 1. Verificación criptográfica estricta HMAC-SHA256 de Binance Pay
    const binanceSignature = req.headers.get('binancepay-signature') || req.headers.get('x-binance-signature');
    const binanceTimestamp = req.headers.get('binancepay-timestamp') || '';
    const binanceNonce = req.headers.get('binancepay-nonce') || '';
    const rawBody = await req.text();
    const secret = process.env.BINANCE_PAY_SECRET;

    if (!binanceSignature) {
      return NextResponse.json({ error: 'Unauthorized. Firma HMAC de Binance Pay ausente' }, { status: 401 });
    }

    if (!secret) {
      console.warn("[Webhook Binance] Rechazado: BINANCE_PAY_SECRET no configurado.");
      return NextResponse.json({ error: 'Unauthorized. BINANCE_PAY_SECRET no configurado en el servidor' }, { status: 401 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Supabase no configurado o fuera de línea', success: false }, { status: 503 });
    }

    const payloadToSign = `${binanceTimestamp}\n${binanceNonce}\n${rawBody}\n`;
    const expectedSignature = crypto.createHmac('sha256', secret).update(payloadToSign).digest('hex').toUpperCase();
    const rawExpectedSignature = crypto.createHmac('sha256', secret).update(rawBody).digest('hex').toUpperCase();

    if (!timingSafeMatch(binanceSignature.toUpperCase(), expectedSignature) && !timingSafeMatch(binanceSignature.toUpperCase(), rawExpectedSignature)) {
      console.warn("[Webhook Binance] Firma criptográfica inválida detectada.");
      return NextResponse.json({ error: 'Firma criptográfica inválida' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody);
    const { bizType, data, bizId } = payload;
    
    // Verificamos si es un pago exitoso
    if (bizType !== 'PAY' || data?.status !== 'SUCCESS') {
      return NextResponse.json({ success: true, message: 'Ignored or pending' });
    }

    // 2. Extraemos el merchantTradeNo y bizId
    const customerId = data.merchantTradeNo; 
    const amountUSD = parseFloat(data.orderAmount);
    const transactionId = bizId || data.bizId || `binance_${customerId}_${Date.now()}`;

    if (!customerId || isNaN(amountUSD) || amountUSD <= 0) {
      return NextResponse.json({ returnCode: "FAIL", returnMessage: "Invalid customer or amount" }, { status: 400 });
    }

    // --- IDEMPOTENCY CHECK ---
    // Verificamos si este webhook ya fue procesado buscando el transactionId
    const { data: existingTx } = await supabase
      .from('transactions')
      .select('id')
      .eq('id', transactionId)
      .maybeSingle();
      
    if (existingTx) {
      console.warn(`[Webhook Binance] Transacción duplicada ignorada: ${transactionId}`);
      return NextResponse.json({ returnCode: "SUCCESS", returnMessage: "Already processed" });
    }
    // -------------------------

    // 3. Obtener estado actual (Híbrido) con reintentos OCC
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
      const customerIdx = db.customers?.findIndex((c: any) => c.id === customerId);
      
      if (customerIdx === undefined || customerIdx === -1) {
        return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
      }

      const customer = db.customers[customerIdx];
      const isFirstRecharge = !customer.hasRecharged;
      let kPointsBonus = 0;

      // Bonos Virales de recarga ({KFS_BRAND.productAcronym} Network effect)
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

      const updatedClients = [...(db.clients || [])];
      const updatedPromotoras = [...(db.promotoras || [])];

      // Bono Viral de Primera Recarga (500 Axis Points o 0.50 EUR)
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

      const newDb = {
        ...db,
        customers: updatedCustomers,
        clients: updatedClients,
        promotoras: updatedPromotoras
      };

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
          }).eq('id', customerId);
          await supabase.from('kfs_customers').update({
            kpoints_balance: cust.k_points_balance || 0
          }).eq('id', customerId);
          
          // Registrar transaccion para idempotencia
          const txPayload = {
             id: transactionId,
             clientId: 'binance_system',
             customerId: customerId,
             type: 'RECHARGE',
             amount: amountUSD,
             paymentMethod: 'BINANCE_PAY',
             status: 'COMPLETED',
             timestamp: nextUpdatedAt
          };
          await supabase.from('transactions').insert(txPayload);
          await supabase.from('kfs_transactions').insert({
             id: transactionId,
             type: 'RECHARGE',
             amount_usd: amountUSD,
             currency: 'USD',
             status: 'COMPLETED',
             sender_id: 'binance_system',
             receiver_id: customerId,
             created_at: nextUpdatedAt
          });
        } catch (_e) {
          // Relational sync notice
          console.warn('Error syncing relational tables:', _e);
        }
      } else {
        console.warn(`[Collision Detectado] Intento ${attempts}/${maxAttempts} para binance webhook de ${customerId}. Reintentando...`);
        await new Promise(r => setTimeout(r, 50 + Math.floor(Math.random() * 100)));
      }
    }

    if (!writeSuccess) {
      return NextResponse.json({ error: 'Update conflict. Please try again.' }, { status: 409 });
    }

    // Retorno a Binance: SUCCESS
    return NextResponse.json({ returnCode: "SUCCESS", returnMessage: "" });
  } catch (err: any) {
    return NextResponse.json({ returnCode: "FAIL", returnMessage: err.message }, { status: 500 });
  }
}
