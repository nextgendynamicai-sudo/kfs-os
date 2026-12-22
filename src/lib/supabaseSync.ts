import { supabase, isSupabaseConfigured } from '../context/supabase';
import { enqueueOfflineAction } from './offlineSync';

const DEMO_EXACT_IDS = new Set([
  'demo-comercio-kfs',
  'rider-demo-1',
  'promo-demo-1',
  'vendedor-demo-1',
  'vendedor-demo-2',
]);

const DEMO_ID_PREFIXES = [
  'cust-demo-',
  'prod_demo_',
  'tx-demo-',
  'ord-demo-',
  'z-demo-',
  'vale-demo-',
  'audit-demo-',
  'coup-demo-',
  'exp-demo-',
  'vendedor-demo-',
  'rider-demo-',
  'promo-demo-',
];

export const isDemoRecord = (item: any): boolean => {
  if (!item || typeof item !== 'object') return false;
  if (item.isDemoUser === true) return true;
  const id = typeof item.id === 'string' ? item.id : '';
  const clientId = typeof item.clientId === 'string' ? item.clientId : '';
  const sellerId = typeof item.seller_id === 'string' ? item.seller_id : '';
  if (clientId === 'demo-comercio-kfs' || sellerId === 'demo-comercio-kfs') return true;
  if (id && (DEMO_EXACT_IDS.has(id) || DEMO_ID_PREFIXES.some((p) => id.startsWith(p)))) return true;
  return false;
};

export const stripDemoFromDatabase = (db: any) => {
  if (!db || typeof db !== 'object') return db;
  const keepReal = (arr: any) => (Array.isArray(arr) ? arr.filter((item) => !isDemoRecord(item)) : []);
  return {
    ...db,
    clients: keepReal(db.clients),
    customers: keepReal(db.customers),
    products: keepReal(db.products),
    promotoras: keepReal(db.promotoras),
    riders: keepReal(db.riders),
    vendedores: keepReal(db.vendedores),
    transactions: keepReal(db.transactions),
    orders: keepReal(db.orders),
    expenses: keepReal(db.expenses),
    vales: keepReal(db.vales),
    zReports: keepReal(db.zReports),
    blindAudits: keepReal(db.blindAudits),
    coupons: keepReal(db.coupons),
  };
};

export const pushToCloudSyncHub = async (action: string, payload?: any, db_state?: any) => {
  if (typeof window === 'undefined') return;
  try {
    fetch('/api/kfs/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload, db_state }),
      keepalive: true
    }).catch(() => {});
  } catch (_) {}
};

const cleanBase64 = (obj: any): any => {
  if (!obj) return obj;
  if (typeof obj === 'string' && obj.startsWith('data:image')) {
    return '[BASE64_IMAGE_STRIPPED_FOR_EGRESS_QUOTA]';
  }
  if (Array.isArray(obj)) {
    return obj.map(cleanBase64);
  }
  if (typeof obj === 'object') {
    const newObj: any = {};
    for (const key in obj) {
      newObj[key] = cleanBase64(obj[key]);
    }
    return newObj;
  }
  return obj;
};

const stripPublicClientSecrets = (c: any) => {
  if (!c || typeof c !== 'object') return c;
  const copy = { ...c };
  delete copy.password;
  delete copy.tempPassword;
  return cleanBase64(copy);
};

// Enterprise Multi-Layer Relational Sync Engine
export const syncToRelational = async (rawDb: any) => {
  if (!supabase || !isSupabaseConfigured) return;
  const db = stripDemoFromDatabase(rawDb);
  try {
    // 1. Sync Clients (Both tables for universal compatibility)
    if (db.clients && db.clients.length > 0) {
      const standardClients = db.clients.map((c: any) => ({
        id: c.id,
        promotoraId: c.promotoraId || null,
        company: c.company || c.name || "KFS Business",
        name: c.name || c.company || "KFS Business",
        email: c.email || `${c.id}@kfs.com`,
        phone: c.phone || "",
        address: c.address || "N/A",
        rating: c.rating || 5.0,
        reviewCount: c.reviewCount || 0,
        kfsFeePercentage: c.kfsFeePercentage || 0.05,
        fee_tier: c.fee_tier || "5%",
        is_founder: !!c.is_founder,
        kfsFeesOwedUSD: c.kfsFeesOwedUSD || 0,
        isOnboarded: !!c.isOnboarded,
        walletBalanceUSD: c.walletBalanceUSD || 0,
        salesUSD: c.salesUSD || 0,
        pendingPayoutUSD: c.pendingPayoutUSD || 0,
        subscription: c.subscription || null,
        storeSettings: c.storeSettings || {},
        created_at: c.created_at || new Date().toISOString(),
        raw_data: stripPublicClientSecrets(c)
      }));

      await supabase.from('clients').upsert(standardClients, { onConflict: 'id' });

      const kfsClients = db.clients.map((c: any) => ({
        id: c.id,
        business_name: c.company || c.name || "KFS Business",
        wallet_balance_usd: c.walletBalanceUSD || 0,
        raw_data: stripPublicClientSecrets(c),
        created_at: c.created_at || new Date().toISOString()
      }));
      await supabase.from('kfs_clients').upsert(kfsClients, { onConflict: 'id' });
    }
    
    // 2. Sync Customers
    if (db.customers && db.customers.length > 0) {
      const standardCustomers = db.customers.map((c: any) => ({
        id: c.id,
        phone: c.phone || "",
        name: c.name || "Cliente KFS",
        email: c.email || `${c.id}@kfs.com`,
        walletUSD: c.walletUSD || c.walletBalanceUSD || 0,
        k_points_balance: c.kpointsBalance || c.k_points_balance || 0,
        referralCode: c.referralCode || "",
        referredBy: c.referredBy || "",
        avatar: typeof c.avatar === 'string' && c.avatar.startsWith('data:') ? '[BASE64]' : (c.avatar || ""),
        created_at: c.created_at || new Date().toISOString(),
        raw_data: cleanBase64(c)
      }));
      await supabase.from('customers').upsert(standardCustomers, { onConflict: 'id' });

      const kfsCustomers = db.customers.map((c: any) => ({
        id: c.id,
        name: c.name || "Cliente KFS",
        email: c.email || `${c.id}@kfs.com`,
        phone: c.phone || "",
        referred_by: c.referredBy || "",
        kpoints_balance: c.kpointsBalance || c.k_points_balance || 0,
        created_at: c.created_at || new Date().toISOString()
      }));
      await supabase.from('kfs_customers').upsert(kfsCustomers, { onConflict: 'id' });
    }

    // 3. Sync Products
    if (db.products && db.products.length > 0) {
      const standardProducts = db.products.map((p: any) => ({
        id: p.id,
        clientId: p.clientId || p.seller_id || "kfs-express",
        name: p.name || "Producto KFS",
        price: p.priceUSD || p.price || 0,
        cost: p.costUSD || p.cost || 0,
        stock: p.stock ?? 0,
        category: p.category || "General",
        barcode: p.barcode || "",
        image: typeof p.image === 'string' && p.image.startsWith('data:') ? '[BASE64]' : (p.image || ""),
        isDigital: !!p.isDigital,
        isFeatured: !!p.isFeatured,
        created_at: p.created_at || new Date().toISOString(),
        raw_data: cleanBase64(p)
      }));
      await supabase.from('products').upsert(standardProducts, { onConflict: 'id' });

      const kfsProducts = db.products.map((p: any) => ({
        id: p.id,
        seller_id: p.clientId || p.seller_id || "kfs-express",
        name: p.name || "Producto KFS",
        price_usd: p.priceUSD || p.price || 0,
        stock: p.stock ?? 0,
        description: p.description || "",
        image: typeof p.image === 'string' && p.image.startsWith('data:') ? '[BASE64]' : (p.image || ""),
        category: p.category || "General",
        cost_usd: p.costUSD || p.cost || 0,
        created_at: p.created_at || new Date().toISOString()
      }));
      await supabase.from('kfs_products').upsert(kfsProducts, { onConflict: 'id' });
    }

    // 4. Sync Promotoras
    if (db.promotoras && db.promotoras.length > 0) {
      const standardPromos = db.promotoras.map((p: any) => ({
        id: p.id,
        name: p.name || "Promotora KFS",
        email: p.email || `${p.id}@kfs.com`,
        phone: p.phone || "",
        kycStatus: p.kycStatus || "approved",
        kycCedula: p.kycCedula || "",
        kycPhoto: typeof p.avatar === 'string' && p.avatar.startsWith('data:') ? '[BASE64]' : (p.avatar || ""),
        passiveEarningsEUR: p.passiveEarningsEUR || p.earnings || 0,
        pendingPayoutEUR: p.pendingPayoutEUR || 0,
        created_at: p.created_at || new Date().toISOString(),
        raw_data: cleanBase64(p)
      }));
      await supabase.from('promotoras').upsert(standardPromos, { onConflict: 'id' });
    }

    // 5. Sync Riders
    if (db.riders && db.riders.length > 0) {
      const standardRiders = db.riders.map((r: any) => ({
        id: r.id,
        name: r.name || "Rider KFS",
        email: r.email || `${r.id}@kfs.com`,
        phone: r.phone || "",
        vehicleType: r.vehicleType || "Moto",
        status: r.status || "available",
        walletBalanceUSD: r.earningsUSD || r.walletBalanceUSD || 0,
        assignedToBusiness: r.assignedToBusiness || null,
        currentLocation: r.currentLocation || null,
        created_at: r.created_at || new Date().toISOString(),
        raw_data: cleanBase64(r)
      }));
      await supabase.from('riders').upsert(standardRiders, { onConflict: 'id' });
    }

    // 6. Sync Transactions
    if (db.transactions && db.transactions.length > 0) {
      const standardTx = db.transactions.map((t: any) => ({
        id: t.id,
        clientId: t.clientId || t.senderId || "System",
        vendedorId: t.vendedorId || null,
        customerId: t.customerId || null,
        type: t.type || "SALE",
        amount: t.amountUSD || t.amount || 0,
        paymentMethod: t.paymentMethod || t.currency || "USD",
        status: t.status || "COMPLETED",
        timestamp: t.date || t.timestamp || new Date().toISOString(),
        items: cleanBase64(t.items || []),
        raw_data: cleanBase64(t)
      }));
      await supabase.from('transactions').upsert(standardTx, { onConflict: 'id' });
    }
  } catch (error) {
    console.warn("[Supabase Sync] syncToRelational general error:", error);
  }
};

export const syncSingleTransaction = async (t: any) => {
  if (isDemoRecord(t)) return;
  pushToCloudSyncHub("TRANSACTION", t);
  if (!supabase || !isSupabaseConfigured) {
    enqueueOfflineAction("TRANSACTION", t).catch(() => {});
    return;
  }
  try {
    const payload = {
      id: t.id,
      clientId: t.clientId || t.senderId || "System",
      vendedorId: t.vendedorId || null,
      customerId: t.customerId || null,
      type: t.type || "SALE",
      amount: t.amountUSD || t.amount || 0,
      paymentMethod: t.paymentMethod || t.currency || "USD",
      status: t.status || "COMPLETED",
      timestamp: t.date || t.timestamp || new Date().toISOString(),
      items: cleanBase64(t.items || []),
      raw_data: cleanBase64(t)
    };
    const { error } = await supabase.from('transactions').upsert(payload, { onConflict: 'id' });
    if (error) {
      console.warn("[Supabase Sync] syncSingleTransaction error:", error);
      enqueueOfflineAction("TRANSACTION", t).catch(() => {});
    }

    // Also sync to kfs_transactions for dual-schema compatibility
    await supabase.from('kfs_transactions').upsert({
      id: t.id,
      type: t.type || "SALE",
      amount_usd: t.amountUSD || t.amount || 0,
      currency: t.paymentMethod || t.currency || "USD",
      status: t.status || "COMPLETED",
      sender_id: t.clientId || t.senderId || "System",
      receiver_id: t.customerId || null,
      metadata: cleanBase64(t),
      created_at: t.date || t.timestamp || new Date().toISOString()
    }, { onConflict: 'id' });
  } catch (err) {
    console.warn("[Supabase Sync] syncSingleTransaction notice:", err);
    enqueueOfflineAction("TRANSACTION", t).catch(() => {});
  }
};

export const appendUserToStoreState = async (
  type: 'clients' | 'customers' | 'promotoras' | 'riders' | 'vendedores',
  item: any
) => {
  if (!supabase || !isSupabaseConfigured || !item || isDemoRecord(item)) return;
  const syncId = "kfs-general-db-prod";
  try {
    const { data, error } = await supabase
      .from('kfs_store_states')
      .select('db_state')
      .eq('id', syncId)
      .maybeSingle();

    if (error && error.code !== 'PGRST116') {
      console.warn(`[Supabase Sync] appendUserToStoreState read error:`, error);
      return;
    }

    const currentState = data?.db_state || {};
    const currentList = currentState[type] || [];
    const itemToSave = cleanBase64(item);

    const idx = currentList.findIndex((x: any) => {
      if (x.id && item.id && x.id === item.id) return true;
      if (item.email && x.email && x.email.toLowerCase() === item.email.toLowerCase()) return true;
      if (item.phone && x.phone && x.phone === item.phone) return true;
      return false;
    });

    let updatedList;
    if (idx >= 0) {
      updatedList = currentList.map((x: any, i: number) => (i === idx ? { ...x, ...itemToSave } : x));
    } else {
      updatedList = [...currentList, itemToSave];
    }

    const updatedState = {
      ...currentState,
      [type]: updatedList
    };

    await supabase.from('kfs_store_states').upsert({
      id: syncId,
      db_state: updatedState,
      updated_at: new Date().toISOString()
    }, { onConflict: 'id' });
  } catch (err) {
    console.warn(`[Supabase Sync] appendUserToStoreState exception for ${type}:`, err);
  }
};

export const syncSingleClient = async (c: any) => {
  if (isDemoRecord(c)) return;
  pushToCloudSyncHub("CLIENT", c);
  if (!supabase || !isSupabaseConfigured) return;
  try {
    const payload = {
      id: c.id,
      promotoraId: c.promotoraId || null,
      company: c.company || c.name || "KFS Business",
      name: c.name || c.company || "KFS Business",
      email: c.email || `${c.id}@kfs.com`,
      phone: c.phone || "",
      address: c.address || "N/A",
      rating: c.rating || 5.0,
      reviewCount: c.reviewCount || 0,
      kfsFeePercentage: c.kfsFeePercentage || 0.05,
      fee_tier: c.fee_tier || "5%",
      is_founder: !!c.is_founder,
      kfsFeesOwedUSD: c.kfsFeesOwedUSD || 0,
      isOnboarded: !!c.isOnboarded,
      walletBalanceUSD: c.walletBalanceUSD || 0,
      salesUSD: c.salesUSD || 0,
      pendingPayoutUSD: c.pendingPayoutUSD || 0,
      subscription: c.subscription || null,
      storeSettings: c.storeSettings || {},
      created_at: c.created_at || new Date().toISOString(),
      raw_data: stripPublicClientSecrets(c)
    };
    await supabase.from('clients').upsert(payload, { onConflict: 'id' });

    // Also sync to kfs_clients for multi-system compatibility
    await supabase.from('kfs_clients').upsert({
      id: c.id,
      business_name: c.company || c.name || "KFS Business",
      wallet_balance_usd: c.walletBalanceUSD || 0,
      raw_data: stripPublicClientSecrets(c),
      created_at: c.created_at || new Date().toISOString()
    }, { onConflict: 'id' });

    // Instantly append to kfs_store_states for instant cross-device visibility
    await appendUserToStoreState('clients', c);
  } catch (err) {
    console.warn("[Supabase Sync] syncSingleClient notice:", err);
  }
};

export const syncSingleCustomer = async (c: any) => {
  if (isDemoRecord(c)) return;
  pushToCloudSyncHub("CUSTOMER", c);
  if (!supabase || !isSupabaseConfigured) return;
  try {
    const payload = {
      id: c.id,
      phone: c.phone || "",
      name: c.name || "Cliente KFS",
      email: c.email || `${c.id}@kfs.com`,
      walletUSD: c.walletUSD || c.walletBalanceUSD || 0,
      k_points_balance: c.kpointsBalance || c.k_points_balance || 0,
      referralCode: c.referralCode || "",
      referredBy: c.referredBy || "",
      avatar: typeof c.avatar === 'string' && c.avatar.startsWith('data:') ? '[BASE64]' : (c.avatar || ""),
      created_at: c.created_at || new Date().toISOString(),
      raw_data: cleanBase64(c)
    };
    await supabase.from('customers').upsert(payload, { onConflict: 'id' });

    // Also sync to kfs_customers for dual-schema compatibility
    await supabase.from('kfs_customers').upsert({
      id: c.id,
      name: c.name || "Cliente KFS",
      email: c.email || `${c.id}@kfs.com`,
      phone: c.phone || "",
      referred_by: c.referredBy || "",
      kpoints_balance: c.kpointsBalance || c.k_points_balance || 0,
      created_at: c.created_at || new Date().toISOString()
    }, { onConflict: 'id' });

    // Instantly append to kfs_store_states for instant cross-device visibility
    await appendUserToStoreState('customers', c);
  } catch (err) {
    console.warn("[Supabase Sync] syncSingleCustomer notice:", err);
  }
};

export const syncSingleProduct = async (p: any) => {
  if (isDemoRecord(p)) return;
  pushToCloudSyncHub("PRODUCT", p);
  if (!supabase || !isSupabaseConfigured) return;
  try {
    const payload = {
      id: p.id,
      clientId: p.clientId || p.seller_id || "kfs-express",
      name: p.name || "Producto KFS",
      price: p.priceUSD || p.price || 0,
      cost: p.costUSD || p.cost || 0,
      stock: p.stock ?? 0,
      category: p.category || "General",
      barcode: p.barcode || "",
      image: typeof p.image === 'string' && p.image.startsWith('data:') ? '[BASE64]' : (p.image || ""),
      isDigital: !!p.isDigital,
      isFeatured: !!p.isFeatured,
      created_at: p.created_at || new Date().toISOString(),
      raw_data: cleanBase64(p)
    };
    await supabase.from('products').upsert(payload, { onConflict: 'id' });

    // Also sync to kfs_products
    await supabase.from('kfs_products').upsert({
      id: p.id,
      seller_id: p.clientId || p.seller_id || "kfs-express",
      name: p.name || "Producto KFS",
      price_usd: p.priceUSD || p.price || 0,
      stock: p.stock ?? 0,
      description: p.description || "",
      image: typeof p.image === 'string' && p.image.startsWith('data:') ? '[BASE64]' : (p.image || ""),
      category: p.category || "General",
      cost_usd: p.costUSD || p.cost || 0,
      created_at: p.created_at || new Date().toISOString()
    }, { onConflict: 'id' });
  } catch (err) {
    console.warn("[Supabase Sync] syncSingleProduct notice:", err);
  }
};

export const syncSinglePromotora = async (p: any) => {
  if (isDemoRecord(p)) return;
  pushToCloudSyncHub("PROMOTORA", p);
  if (!supabase || !isSupabaseConfigured) return;
  try {
    const payload = {
      id: p.id,
      name: p.name || "Promotora KFS",
      email: p.email || `${p.id}@kfs.com`,
      phone: p.phone || "",
      kycStatus: p.kycStatus || "approved",
      kycCedula: p.kycCedula || "",
      kycPhoto: typeof p.avatar === 'string' && p.avatar.startsWith('data:') ? '[BASE64]' : (p.avatar || ""),
      passiveEarningsEUR: p.passiveEarningsEUR || p.earnings || 0,
      pendingPayoutEUR: p.pendingPayoutEUR || 0,
      created_at: p.created_at || new Date().toISOString(),
      raw_data: cleanBase64(p)
    };
    await supabase.from('promotoras').upsert(payload, { onConflict: 'id' });

    // Also sync to kfs_promotoras for dual-schema compatibility
    await supabase.from('kfs_promotoras').upsert({
      id: p.id,
      name: p.name || "Promotora KFS",
      email: p.email || `${p.id}@kfs.com`,
      earnings: p.passiveEarningsEUR || p.earnings || 0,
      referrals_count: p.referralsCount || 0,
      created_at: p.created_at || new Date().toISOString()
    }, { onConflict: 'id' });

    // Instantly append to kfs_store_states for instant cross-device visibility
    await appendUserToStoreState('promotoras', p);
  } catch (err) {
    console.warn("[Supabase Sync] syncSinglePromotora notice:", err);
  }
};

export const syncSingleRider = async (r: any) => {
  if (isDemoRecord(r)) return;
  pushToCloudSyncHub("RIDER", r);
  if (!supabase || !isSupabaseConfigured) return;
  try {
    const payload = {
      id: r.id,
      name: r.name || "Rider KFS",
      email: r.email || `${r.id}@kfs.com`,
      phone: r.phone || "",
      vehicleType: r.vehicleType || "Moto",
      status: r.status || "available",
      walletBalanceUSD: r.earningsUSD || r.walletBalanceUSD || 0,
      assignedToBusiness: r.assignedToBusiness || null,
      currentLocation: r.currentLocation || null,
      created_at: r.created_at || new Date().toISOString(),
      raw_data: cleanBase64(r)
    };
    await supabase.from('riders').upsert(payload, { onConflict: 'id' });

    // Also sync to kfs_riders for dual-schema compatibility
    await supabase.from('kfs_riders').upsert({
      id: r.id,
      name: r.name || "Rider KFS",
      email: r.email || `${r.id}@kfs.com`,
      phone: r.phone || "",
      vehicle_type: r.vehicleType || "Moto",
      deliveries: r.deliveries || 0,
      earnings: r.earningsUSD || r.walletBalanceUSD || 0,
      created_at: r.created_at || new Date().toISOString()
    }, { onConflict: 'id' });

    // Instantly append to kfs_store_states for instant cross-device visibility
    await appendUserToStoreState('riders', r);
  } catch (err) {
    console.warn("[Supabase Sync] syncSingleRider notice:", err);
  }
};

export const syncSingleExpense = async (e: any) => {
  if (isDemoRecord(e)) return;
  pushToCloudSyncHub("EXPENSE", e);
};

export const syncSingleVale = async (v: any) => {
  if (isDemoRecord(v)) return;
  pushToCloudSyncHub("VALE", v);
};

export const syncSingleZReport = async (z: any) => {
  if (isDemoRecord(z)) return;
  pushToCloudSyncHub("Z_REPORT", z);
  if (!supabase || !isSupabaseConfigured || !z) return;
  try {
    const payload = {
      id: z.id,
      vendedor_id: z.vendedorId || null,
      client_id: z.clientId || "kfs-express",
      total_usd: z.totalUSD || 0,
      tx_count: z.txCount || 0,
      breakdown: cleanBase64(z.breakdown || {}),
      timestamp: z.timestamp || new Date().toISOString(),
      raw_data: cleanBase64(z)
    };
    await supabase.from('z_reports').upsert(payload, { onConflict: 'id' });
  } catch (err) {
    console.warn("[Supabase Sync] syncSingleZReport persist notice:", err);
  }
};

export const forceDirectCloudSync = async (database: any) => {
  if (!database) return;
  const sanitized = stripDemoFromDatabase(database);
  const fullSnapshot = {
    ...sanitized,
    transactions: sanitized.transactions || [],
    auditLogs: sanitized.auditLogs || [],
    zReports: sanitized.zReports || [],
    ghostLogs: sanitized.ghostLogs || [],
    orders: sanitized.orders || [],
    expenses: sanitized.expenses || []
  };

  const hasAnyRealRecords =
    (fullSnapshot.clients?.length || 0) > 0 ||
    (fullSnapshot.transactions?.length || 0) > 0 ||
    (fullSnapshot.customers?.length || 0) > 0 ||
    (fullSnapshot.products?.length || 0) > 0 ||
    (fullSnapshot.riders?.length || 0) > 0 ||
    (fullSnapshot.promotoras?.length || 0) > 0;
  if (!hasAnyRealRecords) return;

  // Always push full state snapshot to the universal Cloud Sync Hub (Regla 1: 0% truncation)
  pushToCloudSyncHub("FULL_SYNC", undefined, fullSnapshot);

  if (!supabase || !isSupabaseConfigured) return;
  const syncId = "kfs-general-db-prod";
  try {
    await supabase.from('kfs_store_states').upsert({
      id: syncId,
      db_state: cleanBase64(fullSnapshot),
      updated_at: new Date().toISOString()
    }, { onConflict: 'id' });

    // Also trigger relational sync in background
    syncToRelational(sanitized);
  } catch (err) {
    console.warn("[Supabase Sync] forceDirectCloudSync error:", err);
  }
};

export const fetchUserRelationalState = async (user: any) => {
  if (!supabase || !isSupabaseConfigured || !user || !user.id) return null;
  
  const partialDb: any = {
    products: [],
    transactions: [],
    vales: [],
    posTerminals: [],
    expenses: []
  };

  try {
    const isOwner = user.role === 'dueño';
    const isVendedor = user.role === 'vendedor';
    const clientId = isOwner ? user.id : (isVendedor ? user.clientId : null);

    if (clientId) {
       // Fetch Products
       const { data: prods } = await supabase.from('products').select('*').eq('clientId', clientId);
       if (prods) partialDb.products = prods.map((p: any) => p.raw_data ? {...p.raw_data, ...p} : p);
       
       // Fetch Transactions
       const { data: txs } = await supabase.from('transactions').select('*').eq('clientId', clientId);
       if (txs) partialDb.transactions = txs.map((t: any) => t.raw_data ? {...t.raw_data, ...t} : t);
    }
    
    return partialDb;
  } catch (err) {
    console.warn('[Supabase Sync] fetchUserRelationalState error', err);
    return null;
  }
};
