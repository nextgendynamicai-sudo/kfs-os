"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "../../context/supabase";
import { DEMO_INDUSTRY_PRESETS, DemoIndustryKey } from "../../config/demoIndustryPresets";

interface Product {
  id: string;
  name: string;
  price: number;
  description?: string;
  image_url?: string;
  category?: string;
  stock?: number;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface NitroStorefrontClientProps {
  slug: string;
  clientId: string;
  storeName: string;
  clientPhone: string;
  initialProducts: Product[];
  initialBcvRate: number;
  themeColor: string;
  paymentMethods?: any;
}

export default function NitroStorefrontClient({
  slug,
  clientId,
  storeName,
  clientPhone,
  initialProducts,
  initialBcvRate = 745.64,
  themeColor = "#7C3AED",
  paymentMethods,
}: NitroStorefrontClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [activeStoreName, setActiveStoreName] = useState<string>(storeName);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [paymentScreenshot, setPaymentScreenshot] = useState("");
  const [formNotice, setFormNotice] = useState<{ type: "error" | "info"; text: string } | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [bcvRate, setBcvRate] = useState<number>(initialBcvRate);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<any | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Formulario de Checkout
  const [deliveryType, setDeliveryType] = useState<"delivery" | "pickup">("delivery");
  const [formData, setFormData] = useState({
    name: "",
    rif: "",
    phone: "",
    address: "",
    paymentMethod: "pago_movil", // pago_movil, zelle, zinli, binance, efectivo
    paymentReference: "",
    notes: "",
  });

  const copyText = (val: string, key: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(val).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // Sincronización de Rubro Demo en vivo para la vitrina de demostración
  useEffect(() => {
    const isDemoStoreSlug =
      clientId === "demo-comercio-kfs" ||
      slug === "bodegon-market-caracas" ||
      slug === "bodegon-gourmet-caracas" ||
      slug === "demo";
    if (!isDemoStoreSlug || typeof window === "undefined") return;

    const applyIndustry = (indKey: DemoIndustryKey) => {
      const preset = DEMO_INDUSTRY_PRESETS[indKey];
      if (!preset) return;
      setActiveStoreName(preset.company);
      setSelectedCategory("Todos");
      setCart([]);
      setProducts(
        preset.products.map((p: any) => ({
          id: p.id,
          name: p.name,
          price: p.priceUSD || p.price || 0,
          description: p.description || "",
          image_url: p.image || p.imgUrl || "",
          category: p.category || "General",
          stock: p.stock,
        }))
      );
    };

    try {
      const saved = localStorage.getItem("kfs_demo_industry") as DemoIndustryKey | null;
      if (saved && DEMO_INDUSTRY_PRESETS[saved]) {
        applyIndustry(saved);
      }
    } catch {}

    const onIndustryChange = (ev: any) => {
      const nextKey = ev?.detail as DemoIndustryKey;
      if (nextKey && DEMO_INDUSTRY_PRESETS[nextKey]) {
        applyIndustry(nextKey);
      }
    };
    window.addEventListener("kfs-demo-industry-changed", onIndustryChange);
    return () => window.removeEventListener("kfs-demo-industry-changed", onIndustryChange);
  }, [clientId, slug]);

  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string>("");

  // Polling para mantener la tasa BCV actualizada
  useEffect(() => {
    fetch("/api/bcv")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.USD) {
          setBcvRate(Number(data.USD));
        }
      })
      .catch(() => {});
  }, []);

  // Operaciones de Carrito
  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const categories = ["Todos", ...Array.from(new Set(products.map((p) => p.category || "General").filter(Boolean)))];
  const filteredProducts = products.filter((p) => {
    const matchesSearch = !searchTerm.trim() ||
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.description || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = selectedCategory === "Todos" || (p.category || "General") === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Cálculos financieros
  const totalUSD = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const totalVES = totalUSD * bcvRate;
  const totalItemsCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Geolocalización GPS en tiempo real para despacho
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setGpsStatus("Geolocalización no soportada por el navegador.");
      return;
    }

    setIsLocating(true);
    setGpsStatus("Obteniendo coordenadas satelitales...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        setCoords({ lat, lng });
        setIsLocating(false);
        setGpsStatus("✓ Ubicación GPS adjuntada para el repartidor");
      },
      (error) => {
        setIsLocating(false);
        setGpsStatus(`⚠️ No se pudo obtener GPS (${error.message}). Escribe la dirección manual.`);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Envío del Pedido
  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormNotice(null);

    const resolvedAddress =
      deliveryType === "pickup"
        ? "Retiro en Tienda (Pick-up)"
        : formData.address.trim() || (coords ? "Ubicación GPS adjuntada" : "");

    if (!formData.name.trim() || !formData.phone.trim() || !resolvedAddress) {
      setFormNotice({
        type: "error",
        text:
          deliveryType === "pickup"
            ? "Por favor completa tu Nombre y Teléfono."
            : "Por favor completa Nombre, Teléfono y tu Dirección (o adjunta tu ubicación GPS).",
      });
      return;
    }

    if (cart.length === 0) {
      setFormNotice({ type: "error", text: "El carrito está vacío." });
      return;
    }

    if (formData.paymentMethod !== "efectivo" && (!formData.paymentReference || formData.paymentReference.trim().length < 4)) {
      setFormNotice({ type: "error", text: "Ingresa los últimos 4 a 8 dígitos del número de referencia bancaria." });
      return;
    }

    setIsSubmitting(true);

    try {
      const orderId = `ord_${Date.now()}`;
      const totalCents = Math.round(totalUSD * 100);
      const subtotalCents = totalCents;

      const orderPayload = {
        id: orderId,
        productId: cart[0]?.product.id || "multi",
        clientId: clientId || slug,
        amountUSD: Number(totalUSD.toFixed(2)),
        subtotalUSD: Number(totalUSD.toFixed(2)),
        ivaUSD: 0,
        igtfUSD: 0,
        paymentMethod: formData.paymentMethod,
        paymentReference: formData.paymentReference || "",
        customerPhone: formData.phone,
        customerName: formData.name,
        customerRif: formData.rif || "",
        paymentScreenshot: paymentScreenshot || "",
        status: "pending",
        timestamp: new Date().toISOString(),
        raw_data: {
          items: cart.map((item) => ({
            productId: item.product.id,
            name: item.product.name,
            quantity: item.quantity,
            priceUSD: item.product.price,
            subtotalUSD: Number((item.product.price * item.quantity).toFixed(2)),
          })),
          totalUSD: Number(totalUSD.toFixed(2)),
          totalVES: Number(totalVES.toFixed(2)),
          totalCents: totalCents,
          subtotalCents: subtotalCents,
          bcvRate: bcvRate,
          deliveryType: deliveryType,
          shippingAddress: resolvedAddress,
          shippingCoords: deliveryType === "delivery" ? coords : null,
          notes: formData.notes,
          storeName: activeStoreName,
          slug: slug,
          created_via: "nitro_market_checkout",
        },
      };

      const isDemoStore =
        clientId === "demo-comercio-kfs" ||
        slug === "bodegon-market-caracas" ||
        slug === "bodegon-gourmet-caracas" ||
        slug === "demo";

      const saveOrderLocallyForOwnerPanel = () => {
        if (typeof window === "undefined") return;
        try {
          const existingRaw = localStorage.getItem("kfs_pending_web_orders");
          const existingArr = existingRaw ? JSON.parse(existingRaw) : [];
          const normalizedLocalOrder = {
            ...orderPayload,
            shippingAddress: resolvedAddress,
            items: orderPayload.raw_data.items,
          };
          const nextArr = [normalizedLocalOrder, ...(Array.isArray(existingArr) ? existingArr : [])];
          localStorage.setItem("kfs_pending_web_orders", JSON.stringify(nextArr.slice(0, 30)));
        } catch {}
      };

      if (isDemoStore) {
        saveOrderLocallyForOwnerPanel();
      } else {
        // Invocación al procedimiento transaccional atómico RPC con timeout rápido y respaldo offline seguro
        try {
          const rpcPromise = supabase.rpc("create_online_order", {
            p_order_data: orderPayload,
          });
          const timeoutPromise = new Promise<{ data: any; error: any }>((resolve) =>
            setTimeout(() => resolve({ data: null, error: { message: "offline_timeout" } }), 2500)
          );
          const { data: rpcData, error: rpcError } = await Promise.race([rpcPromise, timeoutPromise]);

          if (rpcError) {
            const msg = String(rpcError.message || "");
            const isStockError =
              msg.toLowerCase().includes("stock") ||
              String(rpcError.details || "").toLowerCase().includes("stock");
            if (isStockError) {
              setFormNotice({ type: "error", text: "❌ Stock insuficiente para completar el pedido." });
              setIsSubmitting(false);
              return;
            }
            // Si es fallo de red / offline, resguardar en cola local sin bloquear la venta al comercio
            console.warn("[Orders RPC Offline Fallback]:", msg);
            saveOrderLocallyForOwnerPanel();
          } else {
            console.log("[Orders RPC Success]: Pedido procesado en PostgreSQL:", rpcData);
          }
        } catch (netErr) {
          console.warn("[Orders Network Fallback]:", netErr);
          saveOrderLocallyForOwnerPanel();
        }
      }

      // Preparar mensaje de WhatsApp para el comercio
      const itemsListText = cart
        .map(
          (item) =>
            `• ${item.quantity}x *${item.product.name}* - $${(
              item.product.price * item.quantity
            ).toFixed(2)}`
        )
        .join("\n");

      const paymentMethodNames: { [key: string]: string } = {
        pago_movil: "Pago Móvil BCV",
        zelle: "Zelle",
        zinli: "Zinli",
        binance: "Binance Pay",
        efectivo: deliveryType === "pickup" ? "Efectivo en Tienda" : "Efectivo en Entrega",
      };

      const waMessage = `🛍️ *NUEVO PEDIDO - ${activeStoreName.toUpperCase()}*
━━━━━━━━━━━━━━━━━━━━
📦 *Pedido:* #${orderId.slice(-6).toUpperCase()}
🚚 *Modalidad:* ${deliveryType === "pickup" ? "Retiro en Tienda (Pick-up)" : "Delivery a Domicilio"}
👤 *Cliente:* ${formData.name} ${formData.rif ? `(${formData.rif})` : ""}
📱 *Teléfono:* ${formData.phone}
📍 *Entrega:* ${resolvedAddress}
${deliveryType === "delivery" && coords ? `🧭 *Mapa GPS:* https://www.google.com/maps?q=${coords.lat},${coords.lng}\n` : ""}
🛒 *PRODUCTOS:*
${itemsListText}

💰 *TOTAL A PAGAR:*
💵 USD: *$${totalUSD.toFixed(2)}*
🇻🇪 VES: *Bs. ${totalVES.toFixed(2)}* (Tasa BCV: Bs. ${bcvRate.toFixed(2)})

💳 *Método de Pago:* ${paymentMethodNames[formData.paymentMethod] || formData.paymentMethod}
${formData.paymentReference ? `🔢 *Referencia:* ${formData.paymentReference}\n` : ""}${
        formData.notes ? `📝 *Nota:* ${formData.notes}\n` : ""
      }━━━━━━━━━━━━━━━━━━━━
_Enviado desde la vitrina digital Axis Nitro Market_`;

      const cleanPhone = (clientPhone || "584120000000")
        .replace(/\D/g, "")
        .replace(/^0/, "58");
      const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waMessage)}`;

      // Guardar orden de éxito (el usuario abre WhatsApp con un enlace directo compatible con Safari iOS)
      setOrderSuccess({
        orderId,
        totalUSD,
        totalVES,
        waUrl,
      });

      clearCart();
      setPaymentScreenshot("");
      setIsCheckoutOpen(false);
    } catch (err: any) {
      console.error("[Checkout Error]", err);
      setFormNotice({ type: "error", text: "Hubo un error al procesar el pedido. Verifica tu conexión e intenta nuevamente." });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full pb-28">
      {/* Buscador y Filtros de Categoría */}
      <div className="mb-6 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <input
          type="search"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="🔍 Buscar producto en la tienda..."
          className="w-full sm:max-w-sm px-4 py-2.5 bg-slate-900 border border-violet-500/25 rounded-xl text-white text-sm focus:outline-none focus:border-violet-500 placeholder:text-slate-400"
        />
        {categories.length > 2 && (
          <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                style={selectedCategory === cat ? { backgroundColor: themeColor, color: "#FFFFFF" } : undefined}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "font-black shadow-md shadow-violet-600/30 border border-white/20"
                    : "bg-slate-900 text-slate-300 border border-white/10 hover:border-violet-500/40 hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Botón Flotante del Carrito */}
      {cart.length > 0 && (
        <aside 
          aria-label="Resumen de compra flotante"
          className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-40 flex items-center justify-between sm:justify-start gap-4 bg-gradient-to-r from-violet-600 to-indigo-600 border border-violet-400/40 text-white px-5 py-3.5 rounded-2xl shadow-2xl shadow-violet-900/60 transition-all"
        >
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-3 font-black text-sm tracking-wide cursor-pointer focus:outline-none text-white bg-transparent border-none"
            aria-label={`Ver carrito de compras con ${totalItemsCount} productos por un total de ${totalUSD.toFixed(2)} dólares`}
          >
            <div className="relative">
              <span className="text-xl">🛒</span>
              <span className="absolute -top-2 -right-2 bg-amber-400 text-slate-950 text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-black">
                {totalItemsCount}
              </span>
            </div>
            <div className="text-left">
              <p className="text-[10px] uppercase tracking-wider text-violet-100 leading-none">Mi Carrito</p>
              <p className="text-base font-black font-mono text-white">
                ${totalUSD.toFixed(2)} <span className="text-xs font-semibold text-violet-200">USD</span>
              </p>
            </div>
          </button>
          <button
            onClick={() => setIsCheckoutOpen(true)}
            className="ml-2 bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider shadow transition-colors cursor-pointer border-none"
          >
            Pagar Ahora
          </button>
        </aside>
      )}

      {/* Grid de Productos con Carrito Interactivo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {filteredProducts.map((product) => {
          const itemInCart = cart.find((i) => i.product.id === product.id);
          const vesPrice = product.price * bcvRate;
          const isOutOfStock = typeof product.stock === "number" && product.stock <= 0;
          const hasValidImage = Boolean(product.image_url && !failedImages[product.id]);

          return (
            <div
              key={product.id}
              className="bg-slate-900/95 border border-white/10 rounded-3xl overflow-hidden hover:border-violet-500/60 transition-all duration-300 flex flex-col justify-between group shadow-lg hover:shadow-2xl"
            >
              {/* Imagen del Producto */}
              <div className="h-48 bg-white flex items-center justify-center relative overflow-hidden p-2">
                {hasValidImage ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    loading="lazy"
                    onError={() => setFailedImages((prev) => ({ ...prev, [product.id]: true }))}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-400 text-xs font-bold uppercase tracking-wider gap-1">
                    <span className="text-2xl">🛍️</span>
                    <span>{product.category || "Producto"}</span>
                  </div>
                )}
                {product.category && (
                  <span className="absolute bottom-2 left-2 bg-slate-950/85 backdrop-blur-md text-violet-200 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-white/10">
                    {product.category}
                  </span>
                )}
                {itemInCart && (
                  <div className="absolute top-2.5 right-2.5 bg-emerald-500 text-slate-950 text-xs font-black px-2.5 py-1 rounded-full shadow-lg">
                    {itemInCart.quantity} en carrito
                  </div>
                )}
              </div>

              {/* Información y Acciones */}
              <div className="p-5 flex flex-col justify-between flex-1 space-y-3">
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-white line-clamp-2 group-hover:text-violet-300 transition-colors leading-snug">
                    {product.name}
                  </h3>
                  {product.description && (
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                      {product.description}
                    </p>
                  )}
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold">Precio Oficial</p>
                    <p className="text-lg font-black text-emerald-400 font-mono">
                      ${Number(product.price).toFixed(2)}{" "}
                      <span className="text-[10px] text-slate-400">USD</span>
                    </p>
                    <p className="text-[11px] text-slate-300 font-mono">
                      Bs. {vesPrice.toFixed(2)}
                    </p>
                  </div>

                  {itemInCart ? (
                    <div className="flex items-center bg-slate-800 border border-violet-500/30 rounded-xl p-1 gap-1">
                      <button
                        onClick={() => updateQuantity(product.id, -1)}
                        className="w-7 h-7 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-black text-xs flex items-center justify-center transition-colors cursor-pointer border-none"
                      >
                        -
                      </button>
                      <span className="px-2 font-mono font-bold text-white text-xs">
                        {itemInCart.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(product.id, 1)}
                        className="w-7 h-7 bg-violet-600 hover:bg-violet-500 text-white rounded-lg font-black text-xs flex items-center justify-center transition-colors cursor-pointer border-none"
                      >
                        +
                      </button>
                    </div>
                  ) : isOutOfStock ? (
                    <span className="px-3 py-2 bg-slate-800 text-slate-400 font-bold text-xs rounded-xl border border-white/10">
                      Agotado
                    </span>
                  ) : (
                    <button
                      onClick={() => addToCart(product)}
                      style={{ backgroundColor: themeColor }}
                      className="px-4 py-2.5 text-white font-black text-xs rounded-xl transition-all shadow-md hover:brightness-110 active:scale-95 flex items-center gap-1.5 cursor-pointer border-none"
                    >
                      <span>+</span> Agregar
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Lateral del Carrito */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/75 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border-l border-violet-500/25 h-full p-6 flex flex-col justify-between shadow-2xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🛒</span>
                  <h2 className="text-lg font-black text-white">Carrito de Compras</h2>
                </div>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center text-sm font-bold cursor-pointer border-none"
                >
                  ✕
                </button>
              </div>

              {cart.length === 0 ? (
                <div className="py-16 text-center text-slate-400">
                  <p className="text-4xl mb-3">🛍️</p>
                  <p className="text-sm">Tu carrito está vacío.</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Selecciona productos de la vitrina para agregarlos.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/10 max-h-[60vh] overflow-y-auto mt-4 pr-1">
                  {cart.map((item) => (
                    <div key={item.product.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex-1">
                        <p className="text-sm font-bold text-white line-clamp-1">
                          {item.product.name}
                        </p>
                        <p className="text-xs text-emerald-400 font-mono">
                          ${item.product.price.toFixed(2)} USD c/u
                        </p>
                      </div>

                      <div className="flex items-center bg-slate-950 border border-white/10 rounded-lg p-1 gap-2">
                        <button
                          onClick={() => updateQuantity(item.product.id, -1)}
                          className="w-6 h-6 bg-slate-800 text-white rounded text-xs font-black flex items-center justify-center cursor-pointer border-none"
                        >
                          -
                        </button>
                        <span className="text-xs font-mono font-bold text-white px-1">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, 1)}
                          style={{ backgroundColor: themeColor, color: "#FFFFFF" }}
                          className="w-6 h-6 rounded text-xs font-black flex items-center justify-center cursor-pointer border-none"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeFromCart(item.product.id)}
                        className="text-slate-400 hover:text-rose-400 text-xs p-1 cursor-pointer bg-transparent border-none"
                      >
                        🗑️
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="pt-6 border-t border-white/10 space-y-4">
                <div className="space-y-1.5 bg-slate-950 p-4 rounded-xl border border-violet-500/20">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Subtotal:</span>
                    <span className="font-mono text-white font-bold">${totalUSD.toFixed(2)} USD</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Tasa Oficial BCV:</span>
                    <span className="font-mono text-slate-300">Bs. {bcvRate.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-base font-black text-amber-400 pt-2 border-t border-white/10">
                    <span>Total en Bolívares:</span>
                    <span className="font-mono">Bs. {totalVES.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={clearCart}
                    className="w-1/3 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-colors cursor-pointer border-none"
                  >
                    Vaciar
                  </button>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setIsCheckoutOpen(true);
                    }}
                    style={{ backgroundColor: themeColor, color: "#FFFFFF" }}
                    className="w-2/3 py-3 hover:brightness-110 text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-95 cursor-pointer border-none"
                  >
                    Continuar al Pago
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de Checkout Público Limpio */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-lg bg-slate-900 border border-violet-500/30 rounded-3xl p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <h2 className="text-xl font-black text-white">Finalizar Pedido</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Completar datos para despacho y entrega en {storeName}
                </p>
              </div>
              <button
                onClick={() => setIsCheckoutOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center text-sm font-bold cursor-pointer border-none"
              >
                ✕
              </button>
            </div>

            {/* Resumen de Montos */}
            <div className="my-5 p-4 bg-violet-500/10 border border-violet-500/30 rounded-2xl flex items-center justify-between">
              <div>
                <p className="text-[10px] text-violet-300 uppercase font-black tracking-wider">
                  Total a pagar
                </p>
                <p className="text-2xl font-black text-white font-mono">
                  ${totalUSD.toFixed(2)} <span className="text-xs font-normal text-emerald-400">USD</span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-400 uppercase font-bold">
                  En Bolívares (BCV)
                </p>
                <p className="text-lg font-black text-amber-400 font-mono">
                  Bs. {totalVES.toFixed(2)}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitOrder} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Nombre y Apellido *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ej. María Pérez"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-white/10 rounded-xl text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                    Cédula / RIF
                  </label>
                  <input
                    type="text"
                    value={formData.rif}
                    onChange={(e) => setFormData({ ...formData, rif: e.target.value })}
                    placeholder="V-12345678"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-white/10 rounded-xl text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Teléfono / WhatsApp *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="0412 1234567"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-white/10 rounded-xl text-white text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>

              {/* Modalidad: Delivery vs Retiro en Tienda (Pick-up) */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                  ¿Cómo deseas recibir tu pedido?
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDeliveryType("delivery")}
                    className={`p-2.5 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      deliveryType === "delivery"
                        ? "bg-violet-600 border-violet-400 text-white shadow-md"
                        : "bg-slate-950 border-white/10 text-slate-300 hover:border-violet-500/40"
                    }`}
                  >
                    <span>🛵</span>
                    <span>Delivery</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeliveryType("pickup")}
                    className={`p-2.5 rounded-xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      deliveryType === "pickup"
                        ? "bg-emerald-600 border-emerald-400 text-white shadow-md"
                        : "bg-slate-950 border-white/10 text-slate-300 hover:border-emerald-500/40"
                    }`}
                  >
                    <span>🏪</span>
                    <span>Retiro en Tienda</span>
                  </button>
                </div>
              </div>

              {/* Dirección de Entrega y Chip GPS Limpio (Solo si es Delivery) */}
              {deliveryType === "delivery" ? (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                      Dirección de Entrega {coords ? "(Opcional)" : "*"}
                    </label>
                    <button
                      type="button"
                      onClick={handleGetLocation}
                      disabled={isLocating}
                      className="text-[10px] font-bold text-violet-300 hover:text-white flex items-center gap-1 bg-violet-500/15 px-2.5 py-1 rounded-lg border border-violet-500/30 cursor-pointer"
                    >
                      <span>{isLocating ? "⏳" : "📍"}</span>
                      {isLocating ? "Localizando..." : coords ? "Actualizar GPS" : "Adjuntar mi GPS"}
                    </button>
                  </div>
                  {coords && (
                    <div className="mb-2 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 flex items-center justify-between text-[11px] text-emerald-300 font-bold">
                      <span>📍 Ubicación GPS adjuntada para el motorizado</span>
                      <button
                        type="button"
                        onClick={() => {
                          setCoords(null);
                          setGpsStatus("");
                        }}
                        className="text-slate-300 hover:text-white text-[10px] underline bg-transparent border-none cursor-pointer"
                      >
                        Quitar
                      </button>
                    </div>
                  )}
                  <textarea
                    required={!coords}
                    rows={2}
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Urbanización, edificio/casa o punto de referencia..."
                    className="w-full px-3.5 py-2 bg-slate-950 border border-white/10 rounded-xl text-white text-sm focus:border-violet-500 focus:outline-none"
                  />
                  {gpsStatus && !coords && (
                    <p className="text-[10px] text-amber-300 mt-1">{gpsStatus}</p>
                  )}
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-emerald-950/35 border border-emerald-500/30 text-xs text-emerald-200 font-bold">
                  🏪 Pasarás retirando tu pedido directamente en <strong>{activeStoreName}</strong> sin costo de envío.
                </div>
              )}

              {/* Método de Pago (Dinámico según métodos activos del comercio) */}
              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Método de Pago
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: "pago_movil", label: "Pago Móvil", icon: "📱", show: true },
                    { id: "zelle", label: "Zelle", icon: "💵", show: true },
                    { id: "zinli", label: "Zinli", icon: "🟣", show: Boolean(paymentMethods?.zinli) },
                    { id: "binance", label: "Binance Pay", icon: "🟡", show: Boolean(paymentMethods?.binance) },
                    { id: "efectivo", label: "Efectivo", icon: "🤝", show: true },
                  ]
                    .filter((m) => m.show)
                    .map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, paymentMethod: m.id })}
                        style={formData.paymentMethod === m.id ? { backgroundColor: themeColor, color: "#FFFFFF" } : undefined}
                        className={`p-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          formData.paymentMethod === m.id
                            ? "border-violet-400 shadow-md shadow-violet-600/30"
                            : "bg-slate-950 text-slate-300 border-white/10 hover:border-violet-500/40"
                        }`}
                      >
                        <span className="text-sm">{m.icon}</span>
                        <span>{m.label}</span>
                      </button>
                    ))}
                </div>
              </div>

              {formNotice && (
                <div className={`p-3 rounded-xl text-xs font-bold border ${
                  formNotice.type === "error"
                    ? "bg-red-950/50 border-red-500/40 text-red-200"
                    : "bg-violet-950/50 border-violet-500/30 text-violet-200"
                }`}>
                  {formNotice.text}
                </div>
              )}

              {formData.paymentMethod !== "efectivo" && (
                <div className="space-y-3">
                  {/* Datos Bancarios del Comercio con Copiado 1-Toque */}
                  <div className="p-3.5 bg-slate-950 border border-violet-500/30 rounded-xl text-xs space-y-2 font-mono text-slate-200">
                    <p className="text-[11px] font-sans font-black uppercase tracking-wider text-violet-300">
                      Datos del Comercio para Transferir
                    </p>
                    {formData.paymentMethod === "pago_movil" && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span>Banco: <strong>{paymentMethods?.pagoMovilBank || paymentMethods?.pagoMovil?.bank || "Consultar por WhatsApp"}</strong></span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span>Teléfono: <strong>{paymentMethods?.pagoMovilPhone || paymentMethods?.pagoMovil?.phone || clientPhone || "Consultar"}</strong></span>
                          {(paymentMethods?.pagoMovilPhone || paymentMethods?.pagoMovil?.phone || clientPhone) && (
                            <button
                              type="button"
                              onClick={() => copyText(String(paymentMethods?.pagoMovilPhone || paymentMethods?.pagoMovil?.phone || clientPhone).replace(/\D/g, ""), "pm_tel")}
                              className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-200 text-[10px] font-sans font-bold border border-violet-500/30 cursor-pointer"
                            >
                              {copiedKey === "pm_tel" ? "✓ Copiado" : "Copiar"}
                            </button>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span>RIF / C.I.: <strong>{paymentMethods?.pagoMovilId || paymentMethods?.pagoMovil?.idCard || "Consultar"}</strong></span>
                          {(paymentMethods?.pagoMovilId || paymentMethods?.pagoMovil?.idCard) && (
                            <button
                              type="button"
                              onClick={() => copyText(String(paymentMethods?.pagoMovilId || paymentMethods?.pagoMovil?.idCard), "pm_id")}
                              className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-200 text-[10px] font-sans font-bold border border-violet-500/30 cursor-pointer"
                            >
                              {copiedKey === "pm_id" ? "✓ Copiado" : "Copiar"}
                            </button>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/10 text-amber-300">
                          <span>Monto exacto: <strong>Bs. {totalVES.toFixed(2)}</strong></span>
                          <button
                            type="button"
                            onClick={() => copyText(totalVES.toFixed(2), "pm_bs")}
                            className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-200 text-[10px] font-sans font-bold border border-amber-500/30 cursor-pointer"
                          >
                            {copiedKey === "pm_bs" ? "✓ Copiado" : "Copiar Monto"}
                          </button>
                        </div>
                      </>
                    )}
                    {formData.paymentMethod === "zelle" && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate">
                            Zelle:{" "}
                            <strong>
                              {typeof paymentMethods?.zelle === "object"
                                ? `${paymentMethods.zelle.email || "Consultar por WhatsApp"}${
                                    paymentMethods.zelle.holder ? ` (${paymentMethods.zelle.holder})` : ""
                                  }`
                                : paymentMethods?.zelle || "Consultar por WhatsApp"}
                            </strong>
                          </span>
                          {(typeof paymentMethods?.zelle === "object" ? paymentMethods?.zelle?.email : paymentMethods?.zelle) && (
                            <button
                              type="button"
                              onClick={() => copyText(String(typeof paymentMethods?.zelle === "object" ? paymentMethods.zelle.email : paymentMethods.zelle), "zelle")}
                              className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-200 text-[10px] font-sans font-bold border border-violet-500/30 cursor-pointer shrink-0"
                            >
                              {copiedKey === "zelle" ? "✓ Copiado" : "Copiar"}
                            </button>
                          )}
                        </div>
                        <p className="text-emerald-400 pt-1">Monto exacto: <strong>${totalUSD.toFixed(2)} USD</strong></p>
                      </>
                    )}
                    {formData.paymentMethod === "zinli" && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span>Zinli: <strong>{String(paymentMethods?.zinli || "Consultar por WhatsApp")}</strong></span>
                          {paymentMethods?.zinli && (
                            <button
                              type="button"
                              onClick={() => copyText(String(paymentMethods.zinli), "zinli")}
                              className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-200 text-[10px] font-sans font-bold border border-violet-500/30 cursor-pointer"
                            >
                              {copiedKey === "zinli" ? "✓ Copiado" : "Copiar"}
                            </button>
                          )}
                        </div>
                        <p className="text-emerald-400 pt-1">Monto exacto: <strong>${totalUSD.toFixed(2)} USD</strong></p>
                      </>
                    )}
                    {formData.paymentMethod === "binance" && (
                      <>
                        <div className="flex items-center justify-between gap-2">
                          <span>Binance Pay: <strong>{String(paymentMethods?.binance || "Consultar por WhatsApp")}</strong></span>
                          {paymentMethods?.binance && (
                            <button
                              type="button"
                              onClick={() => copyText(String(paymentMethods.binance), "binance")}
                              className="px-2 py-0.5 rounded bg-violet-500/20 text-violet-200 text-[10px] font-sans font-bold border border-violet-500/30 cursor-pointer"
                            >
                              {copiedKey === "binance" ? "✓ Copiado" : "Copiar"}
                            </button>
                          )}
                        </div>
                        <p className="text-emerald-400 pt-1">Monto exacto: <strong>${totalUSD.toFixed(2)} USD</strong></p>
                      </>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                      Número de Referencia *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.paymentReference}
                      onChange={(e) => setFormData({ ...formData, paymentReference: e.target.value })}
                      placeholder="Últimos 4 a 8 dígitos de la transacción"
                      className="w-full px-3.5 py-2 bg-slate-950 border border-white/10 rounded-xl text-white text-sm focus:border-violet-500 focus:outline-none font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                      Comprobante / Captura (Opcional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (ev) => setPaymentScreenshot(String(ev.target?.result || ""));
                        reader.readAsDataURL(file);
                      }}
                      className="w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-violet-500/20 file:text-violet-300 cursor-pointer"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-1">
                  Instrucciones o Notas Especiales
                </label>
                <input
                  type="text"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Ej. Tocar timbre, llamar al llegar..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-white/10 rounded-xl text-white text-sm focus:border-violet-500 focus:outline-none"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsCheckoutOpen(false)}
                  className="w-1/3 py-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer border-none"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  style={{ backgroundColor: themeColor, color: "#FFFFFF" }}
                  className="w-2/3 py-3 hover:brightness-110 text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer border-none"
                >
                  {isSubmitting ? (
                    <>
                      <span className="animate-spin text-sm">🔄</span>
                      <span>Registrando...</span>
                    </>
                  ) : (
                    <>
                      <span>💬 Confirmar y Enviar por WhatsApp</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Éxito del Pedido */}
      {orderSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 text-center shadow-2xl">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 border border-emerald-500/40">
              ✓
            </div>
            <h3 className="text-xl font-black text-white">¡Pedido Registrado con Éxito!</h3>
            <p className="text-xs text-slate-400 mt-1">
              Tu pedido ha sido creado en el sistema bajo el identificador:
            </p>
            <p className="text-sm font-mono font-bold text-violet-300 bg-slate-950 py-1.5 px-3 rounded-lg border border-violet-500/30 inline-block my-3">
              #{orderSuccess.orderId.slice(-8).toUpperCase()}
            </p>

            <div className="p-4 bg-slate-950 rounded-2xl border border-white/10 text-left text-xs space-y-1.5 mb-5">
              <div className="flex justify-between text-slate-400">
                <span>Total USD:</span>
                <span className="font-mono text-white font-bold">${orderSuccess.totalUSD.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Total en Bolívares:</span>
                <span className="font-mono text-amber-400 font-bold">Bs. {orderSuccess.totalVES.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Estado:</span>
                <span className="font-bold text-emerald-400 uppercase text-[10px]">Pendiente de Entrega</span>
              </div>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Si la ventana de WhatsApp no se abrió automáticamente, haz clic en el botón siguiente para contactar directamente a la tienda:
            </p>

            <div className="flex flex-col gap-2">
              <a
                href={orderSuccess.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black uppercase tracking-wider rounded-xl transition-all shadow-lg active:scale-95 no-underline flex items-center justify-center gap-2"
              >
                <span>💬 Abrir WhatsApp con el Comercio</span>
              </a>
              <button
                onClick={() => setOrderSuccess(null)}
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-colors cursor-pointer border-none"
              >
                Cerrar y Seguir Explorando
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

