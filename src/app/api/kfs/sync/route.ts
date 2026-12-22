import { NextResponse } from 'next/server';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { initialDB, CURRENT_WIPE_VERSION } from '@/config/initialDB';
import {
  DEMO_COMMERCE_ID,
  DEMO_COMMERCE_CLIENT,
  DEMO_COMMERCE_PRODUCTS,
  DEMO_COMMERCE_VENDEDORES,
  DEMO_COMMERCE_VALES,
  DEMO_COMMERCE_RIDERS,
  DEMO_COMMERCE_TRANSACTIONS,
  DEMO_COMMERCE_CUSTOMERS
} from '@/config/demoCommerceDB';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const cleanEnv = (val?: string) => (val ? val.replace(/[\uFEFF\u200B]/g, '').trim() : '');

// In-Memory Cloud State Hub (Serves all connected devices and phones across instances)
let serverCloudDb: any = null;
let serverUpdatedAt: string = new Date().toISOString();

function getInitialCloudDb() {
  const base = { ...initialDB };

  // Inject standard demo commerce baseline if not present
  if (!base.clients) base.clients = [];
  if (!base.clients.some((c: any) => c.id === DEMO_COMMERCE_ID)) {
    base.clients.push(DEMO_COMMERCE_CLIENT);
  }

  if (!base.products) base.products = [];
  DEMO_COMMERCE_PRODUCTS.forEach((p: any) => {
    if (!base.products.some((ep: any) => ep.id === p.id)) {
      base.products.push(p);
    }
  });

  if (!base.vendedores) base.vendedores = [];
  DEMO_COMMERCE_VENDEDORES.forEach((v: any) => {
    if (!base.vendedores.some((ev: any) => ev.id === v.id)) {
      base.vendedores.push(v);
    }
  });

  if (!base.vales) base.vales = [];
  DEMO_COMMERCE_VALES.forEach((v: any) => {
    if (!base.vales.some((ev: any) => ev.id === v.id)) {
      base.vales.push(v);
    }
  });

  if (!base.riders) base.riders = [];
  DEMO_COMMERCE_RIDERS.forEach((r: any) => {
    if (!base.riders.some((er: any) => er.id === r.id)) {
      base.riders.push(r);
    }
  });

  if (!base.customers) base.customers = [];
  DEMO_COMMERCE_CUSTOMERS.forEach((c: any) => {
    if (!base.customers.some((ec: any) => ec.id === c.id)) {
      base.customers.push(c);
    }
  });

  if (!base.transactions) base.transactions = [];
  if (!base.transactions.some((t: any) => t.clientId === DEMO_COMMERCE_ID)) {
    base.transactions.push(...DEMO_COMMERCE_TRANSACTIONS);
  }

  return base;
}

const TMP_STATE_PATH = path.join(os.tmpdir(), 'kfs_cloud_hub_state.json');

function countEntities(db: any): number {
  if (!db) return 0;
  return (
    (db.clients?.length || 0) +
    (db.customers?.length || 0) +
    (db.products?.length || 0) +
    (db.transactions?.length || 0) +
    (db.riders?.length || 0) +
    (db.promotoras?.length || 0)
  );
}

function persistDiskSnapshot(db: any, updatedAt: string) {
  try {
    fs.promises
      .writeFile(TMP_STATE_PATH, JSON.stringify({ updated_at: updatedAt, db_state: db }), 'utf8')
      .catch(() => {});
  } catch (_) {}
}

function ensureCloudDb() {
  if (!serverCloudDb) {
    const baseline = getInitialCloudDb();
    try {
      if (fs.existsSync(TMP_STATE_PATH)) {
        const raw = fs.readFileSync(TMP_STATE_PATH, 'utf8');
        const parsed = JSON.parse(raw);
        if (parsed && parsed.db_state) {
          serverCloudDb = parsed.db_state;
          serverUpdatedAt = parsed.updated_at || new Date().toISOString();
          return serverCloudDb;
        }
      }
    } catch (_) {}
    serverCloudDb = baseline;
    serverUpdatedAt = new Date().toISOString();
  }
  return serverCloudDb;
}

const getItemKey = (item: any) => {
  if (!item) return null;
  return item.id || item.timestamp || item.barcode || (typeof item === 'object' ? JSON.stringify(item) : String(item));
};

function mergeAdditiveArray(existingArr: any[] = [], incomingArr: any[] = []) {
  const map = new Map();
  existingArr.forEach((item) => {
    const key = getItemKey(item);
    if (key) map.set(key, item);
  });
  incomingArr.forEach((item) => {
    const key = getItemKey(item);
    if (key) map.set(key, item);
  });
  return Array.from(map.values());
}

async function tryPushToSupabase(dbState: any) {
  const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const supabaseKey = cleanEnv(process.env.SUPABASE_SERVICE_ROLE_KEY) || cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  if (
    !supabaseUrl ||
    !supabaseKey ||
    !supabaseUrl.startsWith('http') ||
    supabaseUrl.includes('[SENSITIVE]')
  ) {
    return;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2000);
    await fetch(`${supabaseUrl}/rest/v1/kfs_store_states`, {
      method: 'POST',
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${supabaseKey}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates'
      },
      body: JSON.stringify({
        id: 'kfs-general-db-prod',
        db_state: dbState,
        updated_at: serverUpdatedAt
      }),
      signal: controller.signal
    });
    clearTimeout(timeout);
  } catch (_) {
    // Graceful fallback: Server Cloud Hub continues operating seamlessly
  }
}

// GET: Sincronización ultrarrápida (delta check por timestamp y aislamiento Multi-Tenant)
export async function GET(request: Request) {
  const db = ensureCloudDb();
  const { searchParams } = new URL(request.url);
  const since = searchParams.get('since');
  const clientId = searchParams.get('clientId');
  const role = searchParams.get('role');

  // Si el cliente ya tiene la última marca de tiempo, responder inmediatamente con payload mínimo
  if (since && since >= serverUpdatedAt) {
    return NextResponse.json(
      {
        status: 'up_to_date',
        updated_at: serverUpdatedAt,
        server_time: new Date().toISOString(),
        c: countEntities(db)
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        }
      }
    );
  }

  // Verificación criptográfica de credencial de administrador para acceso global (core / arquitecto)
  const internalSecretHeader = request.headers.get('x-kfs-internal-secret') || '';
  const serverInternalSecret = cleanEnv(process.env.KFS_INTERNAL_SECRET) || cleanEnv(process.env.INTERNAL_SERVICE_KEY);
  const authHeader = request.headers.get('authorization') || '';
  let isVerifiedAdmin = false;

  if (serverInternalSecret && internalSecretHeader && internalSecretHeader === serverInternalSecret) {
    isVerifiedAdmin = true;
  } else if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.replace('Bearer ', '').trim();
    const supabaseUrl = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
    const supabaseKey = cleanEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
    if (supabaseUrl && supabaseKey && token) {
      try {
        const authRes = await fetch(`${supabaseUrl}/auth/v1/user`, {
          headers: { apikey: supabaseKey, Authorization: `Bearer ${token}` }
        });
        if (authRes.ok) {
          const userObj = await authRes.json();
          if (userObj?.user_metadata?.role === 'core' || userObj?.user_metadata?.role === 'arquitecto') {
            isVerifiedAdmin = true;
          }
        }
      } catch (_) {}
    }
  }

  // Aislamiento Multi-Tenant Estricto: prohibido devolver db global sin credencial de administrador verificada
  if ((role === 'core' || role === 'arquitecto') && isVerifiedAdmin) {
    return NextResponse.json(
      {
        status: 'updated',
        updated_at: serverUpdatedAt,
        c: countEntities(db),
        db_state: db
      },
      {
        headers: {
          'Cache-Control': 'no-store, no-cache, must-revalidate'
        }
      }
    );
  }

  if (!clientId || clientId.trim() === '') {
    return NextResponse.json(
      { error: 'clientId obligatorio. Acceso global denegado sin credencial de administrador verificada.' },
      { status: 401 }
    );
  }

  const sanitizeClientForTenant = (c: any) => {
    const copy = { ...c };
    delete copy.password;
    delete copy.tempPassword;
    return copy;
  };

  const tenantOrders = (db.orders || []).filter((o: any) => o.clientId === clientId);
  const tenantTransactions = (db.transactions || []).filter((t: any) => t.clientId === clientId);
  const tenantCustomerIds = new Set<string>();
  const tenantCustomerPhones = new Set<string>();
  tenantOrders.forEach((o: any) => {
    if (o.customerId) tenantCustomerIds.add(String(o.customerId));
    if (o.customerPhone) tenantCustomerPhones.add(String(o.customerPhone).replace(/\D/g, ''));
  });
  tenantTransactions.forEach((t: any) => {
    if (t.customerId) tenantCustomerIds.add(String(t.customerId));
    if (t.customerPhone) tenantCustomerPhones.add(String(t.customerPhone).replace(/\D/g, ''));
  });

  const responseDb = {
    clients: (db.clients || []).filter((c: any) => c.id === clientId).map(sanitizeClientForTenant),
    products: (db.products || []).filter((p: any) => p.clientId === clientId || p.seller_id === clientId),
    transactions: tenantTransactions,
    orders: tenantOrders,
    posTerminals: (db.posTerminals || []).filter((pt: any) => pt.clientId === clientId),
    vales: (db.vales || []).filter((v: any) => v.clientId === clientId),
    expenses: (db.expenses || []).filter((e: any) => e.clientId === clientId),
    vendedores: (db.vendedores || []).filter((v: any) => v.clientId === clientId).map(sanitizeClientForTenant),
    zReports: (db.zReports || []).filter((z: any) => z.clientId === clientId || z.client_id === clientId),
    blindAudits: (db.blindAudits || []).filter((b: any) => b.clientId === clientId),
    fiscalLogs: (db.fiscalLogs || []).filter((f: any) => f.clientId === clientId),
    crm: (db.crm || []).filter((cr: any) => !cr.clientId || cr.clientId === clientId),
    buyers: (db.buyers || []).filter((b: any) => b.clientId === clientId),
    coupons: (db.coupons || []).filter((cp: any) => cp.scope === 'global' || cp.clientId === clientId),
    supportTickets: (db.supportTickets || []).filter((st: any) => st.clientId === clientId || st.userId === clientId),
    payouts: (db.payouts || []).filter((po: any) => po.userId === clientId),
    topups: (db.topups || []).filter((tu: any) => tu.userId === clientId || tu.clientId === clientId),
    riders: (db.riders || []).filter((r: any) => !r.assignedToBusiness || r.assignedToBusiness === clientId).map(sanitizeClientForTenant),
    customers: (db.customers || [])
      .filter((cu: any) => {
        const normPhone = String(cu.phone || '').replace(/\D/g, '');
        return (
          cu.id === clientId ||
          cu.referred_by_merchant_id === clientId ||
          tenantCustomerIds.has(String(cu.id)) ||
          (normPhone.length >= 7 && tenantCustomerPhones.has(normPhone))
        );
      })
      .map((cu: any) => ({
        id: cu.id,
        name: cu.name,
        phone: cu.phone,
        k_points_balance: cu.k_points_balance || 0,
        referred_by_merchant_id: cu.referred_by_merchant_id || null,
      })),
    rewardTasks: db.rewardTasks || [],
    notifications: (db.notifications || []).filter((n: any) => !n.targetId || n.targetId === 'all' || n.targetId === clientId),
    kreatekCore: {
      wipeVersion: db.kreatekCore?.wipeVersion || CURRENT_WIPE_VERSION,
      deletedKeys: db.kreatekCore?.deletedKeys || [],
    },
  };

  // Devolver estado estrictamente filtrado para el tenant
  return NextResponse.json(
    {
      status: 'updated',
      updated_at: serverUpdatedAt,
      c: countEntities(responseDb),
      db_state: responseDb
    },
    {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate'
      }
    }
  );
}

// POST: Recepción de eventos atómicos o estado de sincronización multidispositivo
const ALLOWED_SYNC_ACTIONS = new Set([
  'FULL_SYNC', 'TRANSACTION', 'PRODUCT', 'CLIENT', 'CUSTOMER',
  'EXPENSE', 'Z_REPORT', 'VALE', 'PROMOTORA', 'RIDER', 'BATCH'
]);

export async function POST(request: Request) {
  const internalSecret = request.headers.get('x-kfs-internal-secret') || '';
  const serverInternalSecret = cleanEnv(process.env.KFS_INTERNAL_SECRET) || cleanEnv(process.env.INTERNAL_SERVICE_KEY);
  const hasInternalSecret = Boolean(serverInternalSecret && internalSecret === serverInternalSecret);

  // Bloquear inyecciones externas Cross-Origin cuando no viene firma interna
  if (!hasInternalSecret) {
    const origin = request.headers.get('origin') || '';
    const host = request.headers.get('host') || '';
    const secFetchSite = request.headers.get('sec-fetch-site') || '';
    if (secFetchSite === 'cross-site' || (origin && host && !origin.includes(host))) {
      return NextResponse.json(
        { error: 'Cross-origin sync write rejected.' },
        { status: 403 }
      );
    }
  }

  const db = ensureCloudDb();

  try {
    const body = await request.json();
    const { action, payload, db_state } = body || {};

    if (!action || !ALLOWED_SYNC_ACTIONS.has(action)) {
      return NextResponse.json(
        { error: 'Acción de sincronización inválida o no autorizada.' },
        { status: 400 }
      );
    }

    if (action === 'FULL_SYNC' && db_state) {
      // Fusión aditiva completa preservando datos existentes
      const collections = [
        'orders', 'transactions', 'auditLogs', 'supportTickets',
        'products', 'clients', 'promotoras', 'vendedores',
        'customers', 'riders', 'expenses', 'posTerminals',
        'zReports', 'blindAudits', 'vales', 'candidates',
        'unlockedContacts', 'coupons', 'rewardTasks', 'rewardSubmissions',
        'kfsNetworkLedger', 'topups', 'fiscalLogs', 'crm', 'notifications'
      ];

      for (const col of collections) {
        if (Array.isArray(db_state[col])) {
          db[col] = mergeAdditiveArray(db[col] || [], db_state[col]);
        }
      }

      if (db_state.kreatekCore) {
        if (hasInternalSecret) {
          db.kreatekCore = {
            ...(db.kreatekCore || {}),
            ...db_state.kreatekCore,
            wipeVersion: CURRENT_WIPE_VERSION
          };
        } else {
          const existingDeleted = Array.isArray(db.kreatekCore?.deletedKeys) ? db.kreatekCore.deletedKeys : [];
          const incomingDeleted = Array.isArray(db_state.kreatekCore.deletedKeys) ? db_state.kreatekCore.deletedKeys : [];
          db.kreatekCore = {
            ...(db.kreatekCore || {}),
            wipeVersion: CURRENT_WIPE_VERSION,
            deletedKeys: Array.from(new Set([...existingDeleted, ...incomingDeleted]))
          };
        }
      }
    } else if (action === 'TRANSACTION' && payload) {
      if (!db.transactions) db.transactions = [];
      const key = getItemKey(payload);
      const exists = db.transactions.some((t: any) => getItemKey(t) === key);
      if (!exists) {
        db.transactions.push(payload);
        // Si la transacción incluye items vendidos, descontar stock en la nube
        if (Array.isArray(payload.items)) {
          payload.items.forEach((it: any) => {
            const targetProdId = it.productId || it.id;
            const targetQty = Math.max(0, Number(it.quantity ?? it.qty ?? 1) || 1);
            const p = (db.products || []).find((prod: any) => prod.id === targetProdId);
            if (p && p.stock !== undefined) {
              p.stock = Math.max(0, p.stock - targetQty);
            }
          });
        }
      }
    } else if (action === 'PRODUCT' && payload) {
      if (!db.products) db.products = [];
      const key = getItemKey(payload);
      const idx = db.products.findIndex((p: any) => getItemKey(p) === key);
      if (idx >= 0) {
        db.products[idx] = { ...db.products[idx], ...payload };
      } else {
        db.products.push(payload);
      }
    } else if (action === 'CLIENT' && payload) {
      if (!db.clients) db.clients = [];
      const key = getItemKey(payload);
      const idx = db.clients.findIndex((c: any) => getItemKey(c) === key);
      if (idx >= 0) {
        db.clients[idx] = { ...db.clients[idx], ...payload };
      } else {
        db.clients.push(payload);
      }
    } else if (action === 'CUSTOMER' && payload) {
      if (!db.customers) db.customers = [];
      const key = getItemKey(payload);
      const idx = db.customers.findIndex((c: any) => getItemKey(c) === key);
      if (idx >= 0) {
        db.customers[idx] = { ...db.customers[idx], ...payload };
      } else {
        db.customers.push(payload);
      }
    } else if (action === 'EXPENSE' && payload) {
      if (!db.expenses) db.expenses = [];
      db.expenses.push(payload);
    } else if (action === 'Z_REPORT' && payload) {
      if (!db.zReports) db.zReports = [];
      db.zReports.push(payload);
    } else if (action === 'VALE' && payload) {
      if (!db.vales) db.vales = [];
      const key = getItemKey(payload);
      const idx = db.vales.findIndex((v: any) => getItemKey(v) === key);
      if (idx >= 0) {
        db.vales[idx] = { ...db.vales[idx], ...payload };
      } else {
        db.vales.push(payload);
      }
    } else if (action === 'PROMOTORA' && payload) {
      if (!db.promotoras) db.promotoras = [];
      const key = getItemKey(payload);
      const idx = db.promotoras.findIndex((p: any) => getItemKey(p) === key);
      if (idx >= 0) {
        db.promotoras[idx] = { ...db.promotoras[idx], ...payload };
      } else {
        db.promotoras.push(payload);
      }
    } else if (action === 'RIDER' && payload) {
      if (!db.riders) db.riders = [];
      const key = getItemKey(payload);
      const idx = db.riders.findIndex((r: any) => getItemKey(r) === key);
      if (idx >= 0) {
        db.riders[idx] = { ...db.riders[idx], ...payload };
      } else {
        db.riders.push(payload);
      }
    } else if (action === 'BATCH' && payload?.type && Array.isArray(payload?.items)) {
      const col = payload.type;
      if (!db[col]) db[col] = [];
      db[col] = mergeAdditiveArray(db[col], payload.items);
    }

    serverUpdatedAt = new Date().toISOString();
    persistDiskSnapshot(db, serverUpdatedAt);
    await tryPushToSupabase(db);

    return NextResponse.json({
      status: 'success',
      updated_at: serverUpdatedAt,
      action
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Error processing cloud sync' },
      { status: 500 }
    );
  }
}

