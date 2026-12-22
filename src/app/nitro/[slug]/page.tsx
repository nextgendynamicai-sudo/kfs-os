// app/nitro/[slug]/page.tsx
// Server Component con Motor Multi-Tenant para máxima velocidad, SEO y resolución cloud

import { supabase } from '../../../context/supabase';
import { initialDB } from '../../../config/initialDB';
import { DEMO_COMMERCE_CLIENT, DEMO_COMMERCE_PRODUCTS } from '../../../config/demoCommerceDB';
import NitroStorefrontClient from '../../../components/nitro/NitroStorefrontClient';

async function withTimeout<T>(promise: Promise<T>, ms: number = 1500): Promise<T | null> {
  try {
    return await Promise.race([
      promise,
      new Promise<null>((resolve) => setTimeout(() => resolve(null), ms))
    ]);
  } catch {
    return null;
  }
}

export default async function NitroStorefront({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cleanSlug = slug.toLowerCase().trim();

  let storeName = "Tienda Oficial Axis Nitro";
  let storeBio = "Catálogo oficial del ecosistema Axis Nitro & KFS OS.";
  let storeLogo = "https://cdn-icons-png.flaticon.com/512/3063/3063822.png";
  let storeBanner = "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200&auto=format&fit=crop&q=80";
  let themeColor = "#7C3AED";
  let clientId = "";
  let clientPhone = "584120000000";
  let paymentMethods: any = null;
  let productsData: any[] = [];
  let found = false;

  // 0. Fallback inmediato de fábrica si es tienda demo oficial o coincide con baseline
  const isDemoSlug =
    cleanSlug === "bodegon-market-caracas" ||
    cleanSlug === "bodegon-gourmet-caracas" ||
    cleanSlug === "demo-comercio-kfs" ||
    cleanSlug === "demo";

  if (isDemoSlug) {
    found = true;
    storeName = DEMO_COMMERCE_CLIENT.company;
    storeBio = DEMO_COMMERCE_CLIENT.storeSettings?.bioText || storeBio;
    themeColor = DEMO_COMMERCE_CLIENT.storeSettings?.themeColor || themeColor;
    storeLogo = DEMO_COMMERCE_CLIENT.storeSettings?.profilePicUrl || storeLogo;
    storeBanner = DEMO_COMMERCE_CLIENT.storeSettings?.coverPhotoUrl || DEMO_COMMERCE_CLIENT.storeSettings?.bannerUrl || storeBanner;
    clientId = DEMO_COMMERCE_CLIENT.id;
    clientPhone = DEMO_COMMERCE_CLIENT.phone || clientPhone;
    paymentMethods = DEMO_COMMERCE_CLIENT.paymentMethods;
    productsData = DEMO_COMMERCE_PRODUCTS.map((p: any) => ({
      id: p.id,
      name: p.name,
      price: p.priceUSD || p.price || 0,
      description: p.description || "",
      image_url: p.image || p.imgUrl || "",
      category: p.category || "General",
      stock: p.stock
    }));
  }

  const defaultClient = !found ? ((initialDB.clients || []).find((c: any) => {
    const s = (c.slug || c.id || c.company || "").toLowerCase();
    return s === cleanSlug || c.id?.toLowerCase() === cleanSlug;
  }) || (cleanSlug === "kfs-express" || cleanSlug === "oficial" || cleanSlug === "axis-nitro" ? initialDB.clients[0] : null)) : null;

  if (defaultClient) {
    found = true;
    storeName = defaultClient.company || storeName;
    storeBio = defaultClient.storeSettings?.bioText || storeBio;
    themeColor = defaultClient.storeSettings?.themeColor || themeColor;
    storeLogo = defaultClient.storeSettings?.profilePicUrl || storeLogo;
    clientId = defaultClient.id || clientId;
    clientPhone = defaultClient.phone || defaultClient.storeSettings?.whatsappNumber || clientPhone;
    paymentMethods = (defaultClient as any).paymentMethods || paymentMethods;
    productsData = (initialDB.products || []).map((p: any) => ({
      id: p.id,
      name: p.name,
      price: p.priceUSD || p.price || 0,
      description: p.description || "",
      image_url: p.image || p.image_url || "",
      category: p.category || "General",
      stock: p.stock
    }));
  }

  // 1. Intentar resolver o enriquecer desde 'axis_nitro_hubs'
  try {
    const hubRes: any = await withTimeout(
      supabase
        .from('axis_nitro_hubs')
        .select('*')
        .eq('slug', cleanSlug)
        .maybeSingle()
    );
    const hubData = hubRes?.data;

    if (hubData) {
      found = true;
      storeName = hubData.store_name || storeName;
      
      const { data: nitroProds } = await supabase
        .from('axis_nitro_products')
        .select('*')
        .eq('hub_id', hubData.id);
      
      if (nitroProds && nitroProds.length > 0) {
        productsData = nitroProds.map((p: any) => ({
          id: p.id,
          name: p.name,
          price: p.price,
          description: p.description || "",
          image_url: p.image_url || ""
        }));
      }

      if (hubData.owner_id) {
        const { data: clientData } = await supabase
          .from('kfs_clients')
          .select('id, raw_data')
          .eq('raw_data->>auth_user_id', hubData.owner_id)
          .maybeSingle();

        if (clientData) {
          const raw = clientData.raw_data || {};
          if (raw.storeSettings) {
            storeBio = raw.storeSettings.bioText || storeBio;
            themeColor = raw.storeSettings.themeColor || themeColor;
            storeLogo = raw.storeSettings.profilePicUrl || storeLogo;
            storeBanner = raw.storeSettings.coverPhotoUrl || raw.storeSettings.bannerUrl || storeBanner;
          }
          clientId = clientData.id;
          clientPhone = (raw.storeSettings && raw.storeSettings.whatsappNumber) || raw.phone || clientPhone;
          paymentMethods = raw.paymentMethods || paymentMethods;

          const { data: kfsProducts } = await supabase
            .from('kfs_products')
            .select('*')
            .eq('seller_id', clientData.id);

          if (kfsProducts && kfsProducts.length > 0) {
            const mappedKfs = kfsProducts.map((kp: any) => ({
              id: kp.id,
              name: kp.name,
              price: kp.price_usd || kp.price,
              description: kp.description || kp.raw_data?.description || "",
              image_url: kp.image || kp.image_url || kp.raw_data?.photoUrl || kp.raw_data?.image_url || ""
            }));

            const existing = new Set(productsData.map((p: any) => p.name.toLowerCase()));
            const unique = mappedKfs.filter((kp: any) => !existing.has(kp.name.toLowerCase()));
            productsData = [...productsData, ...unique];
          }
        }
      }
    }
  } catch (err) {
    // Continuar con resolución de respaldo
  }

  // 2. Intentar resolver desde 'clients' (tabla principal en Supabase)
  if (!found) {
    try {
      const clientsRes: any = await withTimeout(supabase.from('clients').select('*'), 1500);
      const clients = clientsRes?.data;
      if (clients && clients.length > 0) {
        const target = clients.find((c: any) => {
          const raw = c.raw_data || {};
          const s = (c.slug || raw.slug || (c.company || c.name || c.id)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
          return s === cleanSlug || c.id?.toLowerCase() === cleanSlug;
        });

        if (target) {
          found = true;
          storeName = target.company || target.name || storeName;
          const st = target.storeSettings || (target.raw_data && target.raw_data.storeSettings) || {};
          if (st) {
            storeBio = st.bioText || target.store_bio || storeBio;
            themeColor = st.themeColor || target.store_theme_color || themeColor;
            storeLogo = st.profilePicUrl || target.avatar || storeLogo;
            storeBanner = st.coverPhotoUrl || st.bannerUrl || storeBanner;
          }
          clientId = target.id;
          clientPhone = target.phone || (target.raw_data && target.raw_data.phone) || st.whatsappNumber || clientPhone;
          paymentMethods = target.paymentMethods || (target.raw_data && target.raw_data.paymentMethods) || paymentMethods;

          // Cargar productos desde 'products' y 'kfs_products' con timeout
          const prodsRes: any = await withTimeout(
            supabase.from('products').select('*').eq('clientId', target.id),
            1500
          );
          const prods = prodsRes?.data;

          if (prods && prods.length > 0) {
            productsData = prods.map((p: any) => ({
              id: p.id,
              name: p.name,
              price: p.price || p.priceUSD || 0,
              description: p.description || "",
              image_url: p.image || p.image_url || "",
              category: p.category || "General",
              stock: p.stock
            }));
          }

          const kfsProdsRes: any = await withTimeout(
            supabase.from('kfs_products').select('*').eq('seller_id', target.id),
            1500
          );
          const kfsProds = kfsProdsRes?.data;

          if (kfsProds && kfsProds.length > 0) {
            const mappedKfs = kfsProds.map((kp: any) => ({
              id: kp.id,
              name: kp.name,
              price: kp.price_usd || kp.price || 0,
              description: kp.description || "",
              image_url: kp.image || kp.image_url || ""
            }));
            const existing = new Set(productsData.map((p: any) => p.name.toLowerCase()));
            const unique = mappedKfs.filter((kp: any) => !existing.has(kp.name.toLowerCase()));
            productsData = [...productsData, ...unique];
          }
        }
      }
    } catch (err) {
      // Continuar a siguiente capa
    }
  }

  // 3. Intentar resolver desde 'kfs_clients' si aún no se encontró
  if (!found) {
    try {
      const kfsClientsRes: any = await withTimeout(supabase.from('kfs_clients').select('*'), 1500);
      const kfsClients = kfsClientsRes?.data;
      if (kfsClients && kfsClients.length > 0) {
        const target = kfsClients.find((c: any) => {
          const raw = c.raw_data || {};
          const s = (raw.slug || (c.business_name || raw.company || raw.name || c.id)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
          return s === cleanSlug || c.id?.toLowerCase() === cleanSlug;
        });

        if (target) {
          found = true;
          const raw = target.raw_data || {};
          storeName = target.business_name || raw.company || raw.name || storeName;
          if (raw.storeSettings) {
            storeBio = raw.storeSettings.bioText || storeBio;
            themeColor = raw.storeSettings.themeColor || themeColor;
            storeLogo = raw.storeSettings.profilePicUrl || storeLogo;
            storeBanner = raw.storeSettings.coverPhotoUrl || raw.storeSettings.bannerUrl || storeBanner;
          }

          const kfsProdsRes: any = await withTimeout(
            supabase.from('kfs_products').select('*').eq('seller_id', target.id),
            1500
          );
          const kfsProducts = kfsProdsRes?.data;

          if (kfsProducts && kfsProducts.length > 0) {
            productsData = kfsProducts.map((kp: any) => ({
              id: kp.id,
              name: kp.name,
              price: kp.price_usd || kp.price || 0,
              description: kp.description || kp.raw_data?.description || "",
              image_url: kp.image || kp.image_url || kp.raw_data?.photoUrl || kp.raw_data?.image_url || ""
            }));
          }
        }
      }
    } catch (err) {
      // Continuar a capa de estado P2P
    }
  }

  // 4. Intentar resolver desde 'kfs_store_states' (Estado P2P en Vivo)
  if (!found) {
    try {
      const stateRowRes: any = await withTimeout(
        supabase
          .from('kfs_store_states')
          .select('db_state')
          .eq('id', 'kfs-general-db-prod')
          .maybeSingle(),
        1500
      );
      const stateRow = stateRowRes?.data;

      if (stateRow?.db_state) {
        const stateDb = stateRow.db_state;
        const target = (stateDb.clients || []).find((c: any) => {
          const s = (c.slug || (c.company || c.name || c.id)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
          return s === cleanSlug || c.id?.toLowerCase() === cleanSlug;
        });

        if (target) {
          found = true;
          storeName = target.company || target.name || storeName;
          const st = target.storeSettings || {};
          storeBio = st.bioText || storeBio;
          themeColor = st.themeColor || themeColor;
          storeLogo = st.profilePicUrl || target.avatar || storeLogo;
          storeBanner = st.coverPhotoUrl || st.bannerUrl || storeBanner;

          const matchedProducts = (stateDb.products || []).filter((p: any) => (p.clientId === target.id || p.seller_id === target.id));
          if (matchedProducts.length > 0) {
            productsData = matchedProducts.map((p: any) => ({
              id: p.id,
              name: p.name,
              price: p.priceUSD || p.price || 0,
              description: p.description || "",
              image_url: p.image || p.image_url || ""
            }));
          }
        }
      }
    } catch (err) {
      // Continuar a fallback local
    }
  }

  // 5. Fallback a catálogo inicial / tienda oficial (kfs-express)
  if (!found && (cleanSlug === "kfs-express" || cleanSlug === "oficial" || cleanSlug === "axis-nitro")) {
    found = true;
    const client = initialDB.clients[0];
    storeName = client.company;
    storeBio = client.storeSettings?.bioText || storeBio;
    themeColor = client.storeSettings?.themeColor || themeColor;
    storeLogo = client.storeSettings?.profilePicUrl || storeLogo;
    productsData = initialDB.products.map((p: any) => ({
      id: p.id,
      name: p.name,
      price: p.priceUSD,
      description: p.description,
      image_url: p.image
    }));
  }

  if (!found) {
    return (
      <div className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6 text-center font-sans">
        <div className="max-w-md bg-neutral-900 border border-neutral-800 p-8 rounded-[2.5rem] space-y-6 shadow-2xl">
          <div className="w-16 h-16 bg-red-950/30 border border-red-800/40 rounded-full flex items-center justify-center mx-auto text-red-500 text-2xl">
            🏬
          </div>
          <h1 className="text-2xl font-black text-white">Nodo Comercial No Encontrado</h1>
          <p className="text-sm text-neutral-400 leading-relaxed">
            La tienda bajo el enlace <strong className="text-amber-400 font-mono">/nitro/{cleanSlug}</strong> no está registrada en el sistema o está en proceso de activación.
          </p>
          <a 
            href="/" 
            className="inline-block bg-white hover:bg-neutral-200 text-black font-bold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition-all active:scale-95 no-underline"
          >
            Volver al Ecosistema Axis Nitro
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-violet-600 selection:text-white">
      {/* Banner de Portada de la Tienda */}
      <div className="relative h-44 sm:h-60 md:h-64 w-full bg-slate-900 overflow-hidden">
        <img 
          src={storeBanner} 
          alt={storeName} 
          className="w-full h-full object-cover opacity-55 filter brightness-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-transparent" />
      </div>

      {/* Header y Perfil de la Tienda */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 -mt-16 sm:-mt-20 relative z-10">
        <div className="bg-slate-900/95 backdrop-blur-xl border border-violet-500/25 rounded-[2.25rem] p-5 sm:p-7 shadow-2xl flex flex-col md:flex-row items-center md:items-start gap-5 text-center md:text-left">
          {/* Logo */}
          <div 
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl p-1.5 border-2 bg-slate-950 flex items-center justify-center shrink-0 shadow-xl overflow-hidden"
            style={{ borderColor: themeColor }}
          >
            <img 
              src={storeLogo} 
              alt={storeName} 
              className="w-full h-full object-cover rounded-xl"
            />
          </div>

          {/* Info */}
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight">{storeName}</h1>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                ✓ Comercio Verificado
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {storeBio}
            </p>
          </div>

          {/* Acceso a Checkout / Login */}
          <div className="shrink-0 flex flex-col items-center md:items-end gap-1.5">
            <a 
              href="/#login"
              className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-black text-xs uppercase tracking-wider transition-all active:scale-95 no-underline shadow-lg shadow-violet-600/25"
            >
              Acceso Comercio
            </a>
            <span className="text-[10px] text-slate-400 font-mono">
              Vitrina Oficial Axis Nitro · KFS OS
            </span>
          </div>
        </div>
      </header>

      {/* Catálogo de Productos del Tenant */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            🛍️ Catálogo en Línea
          </h2>
          <span className="text-xs text-violet-200 font-mono bg-slate-900 border border-violet-500/30 px-3 py-1 rounded-full">
            {productsData.length} productos disponibles
          </span>
        </div>

        {productsData.length === 0 ? (
          <div className="text-center py-20 bg-neutral-900 border border-neutral-800 rounded-[2.5rem] p-8 space-y-4 max-w-xl mx-auto mt-6 shadow-xl">
            <div className="text-5xl">📦</div>
            <h3 className="text-xl font-bold text-white">Inventario en Actualización</h3>
            <p className="text-sm text-neutral-400 leading-relaxed">
              Esta tienda virtual ya está activada en la red Axis Nitro, pero su catálogo se está renovando.
            </p>
            <div className="pt-2">
              <a 
                href="/#login" 
                className="inline-block bg-amber-500 hover:bg-amber-400 text-black font-black px-6 py-3 rounded-xl text-xs uppercase tracking-wider no-underline transition-transform active:scale-95"
              >
                Ingresar al Panel de Comercio
              </a>
            </div>
          </div>
        ) : (
          <NitroStorefrontClient
            slug={cleanSlug}
            clientId={clientId || cleanSlug}
            storeName={storeName}
            clientPhone={clientPhone}
            initialProducts={productsData}
            initialBcvRate={745.64}
            themeColor={themeColor}
            paymentMethods={paymentMethods}
          />
        )}
      </main>
    </div>
  );
}
