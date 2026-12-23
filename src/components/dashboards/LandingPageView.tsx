"use client";

import React, { useState } from "react";
import {
  Camera,
  ShoppingCart,
  TrendingUp,
  Users,
  Shield,
  QrCode,
  Lock,
  CheckCircle,
  CreditCard,
  Clock,
  Store,
  Zap,
  Printer,
  Smartphone,
  DownloadCloud,
  Terminal,
  Truck,
  Check,
  ArrowUpRight,
  WifiOff,
  Gift,
  Layers,
  Sparkles,
  Cpu,
  Calculator,
  ScanBarcode,
  MonitorSmartphone,
  Tag,
  ChevronDown,
  Search,
  FileSpreadsheet,
} from "lucide-react";
import { KFS_BRAND } from "../../config/brandConfig";
import { KreatekLogo } from "../KreatekLogo";
import { useKFS } from "../../context/KFSContext";
import { PioneerOfferBanner } from "../PioneerOfferBanner";

const LANDING_SAMPLE_PRODUCTS = [
  { barcode: "7591006000016", name: "Harina P.A.N. Maíz Blanco (1kg)", brand: "Alimentos Polar", priceUSD: 1.25 },
  { barcode: "7591005000574", name: "Margarina Mavesa Tradicional (500g)", brand: "Alimentos Polar", priceUSD: 1.80 },
  { barcode: "7591007000015", name: "Arroz Mary Tradicional Superior (1kg)", brand: "Alimentos Mary", priceUSD: 1.35 },
  { barcode: "7591016000112", name: "Bebida Achocolatada Toddy (400g)", brand: "Alimentos Polar", priceUSD: 4.50 },
  { barcode: "7591091000083", name: "Mayonesa Mavesa (445g)", brand: "Alimentos Polar", priceUSD: 3.10 },
  { barcode: "7591002000141", name: "Malta Polar Retornable / Lata (355ml)", brand: "Cervecería Polar", priceUSD: 0.95 },
];

const LANDING_FAQS = [
  {
    q: "¿Cuándo aplica exactamente la comisión de red del 5% → 3%?",
    a: "Tus cobros directos en efectivo, punto de venta y mostrador local son 100% tuyos sin descuento. La comisión del 5% aplica únicamente a transacciones digitales procesadas por la red Axis Nitro / canje de Axis Points, y baja al 3% permanente de por vida apenas 50 clientes escanean tu QR de mostrador.",
  },
  {
    q: "¿Qué diferencia hay entre el plan de $30/mes y el de $20/mes?",
    a: "El plan Todo Incluido ($30 USD/mes) trae Caja POS física offline/online, Kiosko de Autoservicio, Cuadre de Caja a Ciegas, Cierres Z, Impresora Fiscal SENIAT, Nómina, Tienda Web, Tarjeta NFC y Delivery GPS. El plan Solo Digital ($20 USD/mes) está pensado para tiendas online o por Instagram/WhatsApp que aún no tienen caja física.",
  },
  {
    q: "¿Debo comprar computadoras nuevas, lectores o equipos especiales?",
    a: "No ($0 en hardware obligatorio). Axis Nitro funciona en cualquier celular Android, iPhone, tablet o computadora actual, y usa la cámara de tu teléfono como lector de códigos de barra o acepta cualquier lector USB/Bluetooth que ya tengas.",
  },
  {
    q: "¿Qué pasa si se va el internet o la luz en el local?",
    a: "Tu Caja POS sigue facturando al 100% sin internet desde el celular o tablet (con batería propia), calcula los precios en Bolívares e IGTF sin errores, guarda cada venta en la memoria cifrada del equipo y sincroniza todo automáticamente al volver la conexión.",
  },
  {
    q: "Tengo cientos de productos en Excel, ¿debo cargarlos uno por uno?",
    a: "No. Ya incluimos +900 productos venezolanos con sus códigos de barra listos para importar en 1 clic, y además puedes subir tu propio archivo Excel / CSV (compatible con formato en español) para cargar cientos de productos en segundos.",
  },
  {
    q: "¿En cuánto tiempo queda activa mi tienda después de pagar?",
    a: "De inmediato. Apenas registras tu comercio y el comprobante del primer mes ($30 o $20 USD por Pago Móvil BCV, Zinli o Binance Pay), entras directo a tu panel para cargar productos, personalizar tu tienda web y abrir tu Caja POS mientras conciliamos la referencia.",
  },
];

export const LandingPageView = ({ setView }: any) => {
  const { loadDemoCommerce, handleLogin, rates, queryGlobalBarcode } = useKFS() as any;
  const liveBcvRate = Number(rates?.USD) > 0 ? Number(rates.USD) : 948.46;

  // Mini-probador interactivo en portada
  const [testerTab, setTesterTab] = useState<"vuelto" | "barcode">("vuelto");
  const [billTotalUSD, setBillTotalUSD] = useState("13.40");
  const [cashReceivedUSD, setCashReceivedUSD] = useState("20");
  const [changeCashUSD, setChangeCashUSD] = useState("5");
  const [barcodeInput, setBarcodeInput] = useState("");
  const [barcodeResult, setBarcodeResult] = useState<any>(LANDING_SAMPLE_PRODUCTS[0]);
  const [isSearchingCode, setIsSearchingCode] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const launchOnboarding = (plan: "full" | "digital" = "full") => {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("kfs_selected_plan", plan);
      } catch {}
    }
    setView("b2b-onboarding");
  };

  const handleBarcodeSearch = async (queryText?: string) => {
    const q = (queryText ?? barcodeInput).trim();
    if (!q) return;
    const localMatch = LANDING_SAMPLE_PRODUCTS.find(
      (p) => p.barcode === q || p.name.toLowerCase().includes(q.toLowerCase())
    );
    if (localMatch) {
      setBarcodeResult(localMatch);
      return;
    }
    if (/^\d{8,14}$/.test(q)) {
      setIsSearchingCode(true);
      try {
        if (typeof queryGlobalBarcode === "function") {
          const found = await queryGlobalBarcode(q);
          if (found) {
            setBarcodeResult({
              barcode: q,
              name: found.name,
              brand: found.brand || "Catálogo Maestro VE",
              priceUSD: Number(found.priceUSD) || 1.5,
            });
            setIsSearchingCode(false);
            return;
          }
        }
        const res = await fetch(`/api/barcode/${encodeURIComponent(q)}`);
        const data = await res.json();
        if (data?.found && data?.product) {
          setBarcodeResult({
            barcode: data.product.barcode || q,
            name: data.product.name,
            brand: data.product.brand || "Catálogo Maestro VE",
            priceUSD: Number(data.product.priceUSD) || 1.5,
          });
        } else {
          setBarcodeResult({ notFound: true, query: q });
        }
      } catch {
        setBarcodeResult({ notFound: true, query: q });
      } finally {
        setIsSearchingCode(false);
      }
    } else {
      setBarcodeResult({ notFound: true, query: q });
    }
  };

  const parsedTotalCents = Math.max(0, Math.round((parseFloat(billTotalUSD) || 0) * 100));
  const parsedReceivedCents = Math.max(0, Math.round((parseFloat(cashReceivedUSD) || 0) * 100));
  const totalChangeCents = Math.max(0, parsedReceivedCents - parsedTotalCents);
  const cashChangeGivenCents = Math.min(totalChangeCents, Math.max(0, Math.round((parseFloat(changeCashUSD) || 0) * 100)));
  const remainingChangeBs = ((totalChangeCents - cashChangeGivenCents) / 100) * liveBcvRate;

  const launchLiveDemo = (targetView: string = "client") => {
    if (loadDemoCommerce) {
      loadDemoCommerce("dueño");
    } else if (handleLogin) {
      handleLogin("dueño", "000");
    }
    setView(targetView);
  };

  const builtArsenalModules = [
    {
      icon: MonitorSmartphone,
      badge: "Cero Colas",
      title: "Kiosko de Autoservicio (Self-Checkout)",
      desc: "Convierte cualquier tablet de mostrador en un kiosko táctil donde tus clientes arman su pedido, escanean y pagan solos en Bs. BCV o divisas.",
      actionLabel: "Probar Kiosko en Demo →",
      onAction: () => launchLiveDemo("self-checkout-kiosk"),
    },
    {
      icon: ScanBarcode,
      badge: "$0 en Hardware",
      title: "Escáner por Cámara + 900 Productos VE",
      desc: "Lee códigos de barra EAN-13 con la cámara del celular o lector USB y precarga al instante más de 900 productos reales del mercado venezolano.",
      actionLabel: "Probar Caja POS →",
      onAction: () => launchLiveDemo("axis_nitro_pos"),
    },
    {
      icon: Calculator,
      badge: "Dolor #1 Resuelto",
      title: "Calculadora de Vuelto Mixto USD + Bs. BCV",
      desc: "Calcula en 1 segundo cuánto entregar en billetes USD y cuánto enviar por Pago Móvil en Bolívares exactos a tasa oficial BCV sin errores humanos.",
      actionLabel: "Ver en Consola →",
      onAction: () => launchLiveDemo("client"),
    },
    {
      icon: Shield,
      badge: "Control Anti-Faltantes",
      title: "Cuadre de Caja a Ciegas y Cierres Diarios Z",
      desc: "El cajero cuenta y escribe su efectivo sin ver cuánto espera el sistema, detectando faltantes al centavo y enviándote el resumen diario por WhatsApp.",
      actionLabel: "Auditar Cierre Demo →",
      onAction: () => launchLiveDemo("client"),
    },
    {
      icon: Lock,
      badge: "Multi-Cajero",
      title: "Cambio Rápido por PIN (4 Dígitos) y Multi-Caja",
      desc: "Rota cajeros en 2 segundos con PIN individual sin cerrar sesión, auditando quién facturó cada ticket desde múltiples dispositivos sincronizados.",
      actionLabel: null,
      onAction: null,
    },
    {
      icon: CreditCard,
      badge: "Contacto vCard",
      title: "Tarjeta Digital NFC / QR (/card/tu-negocio)",
      desc: "Perfil corporativo interactivo con descarga de contacto .VCF en 1 toque, WhatsApp directo, coordenadas GPS y datos oficiales de Pago Móvil.",
      href: "/card/bodegon-market-caracas",
      actionLabel: "Ver Tarjeta NFC Real ↗",
    },
    {
      icon: Camera,
      badge: "Anti-Captures Falsos",
      title: "Lector OCR de Captures y Conciliación SMS",
      desc: "Verifica referencias, montos y bancos desde comprobantes de Pago Móvil, Zinli o Binance y concilia pagos entrantes de forma segura.",
      actionLabel: null,
      onAction: null,
    },
    {
      icon: Tag,
      badge: "Más Ticket Promedio",
      title: "Creador de Combos, Cupones Promo y Vales QR",
      desc: "Arma combos promocionales con descuento automático de inventario, códigos de cupón para tu tienda web y vales digitales canjeables con QR.",
      actionLabel: null,
      onAction: null,
    },
    {
      icon: TrendingUp,
      badge: "Gerencia Real",
      title: "Nómina, Adelantos, Gastos y Utilidad Neta (P&L)",
      desc: "Registra gastos operativos, proveedores, comisiones y vales de empleados para conocer tu ganancia neta real después de costos cada día.",
      actionLabel: null,
      onAction: null,
    },
    {
      icon: QrCode,
      badge: "Listo para Mostrador",
      title: "Standee QR Imprimible + Bolsa de Empleo",
      desc: "Imprime en 1 clic el hablador QR oficial para tu mostrador y recibe postulaciones de cajeros o repartidores con currículum integrado.",
      actionLabel: null,
      onAction: null,
    },
    {
      icon: WifiOff,
      badge: "Blindaje Total",
      title: "App Android (.APK), PWA y Respaldo Offline JSON",
      desc: "Sigue cobrando aunque se caiga el internet. Guarda tus ventas localmente, exporta respaldos portátiles cifrados y sincroniza al volver la red.",
      href: "/download-apk",
      actionLabel: "Descargar App / PWA ↗",
    },
    {
      icon: FileSpreadsheet,
      badge: "Migración en 1 Clic",
      title: "Importador Masivo desde Excel / CSV",
      desc: "Sube tu lista de precios actual desde Excel en español o importa en un toque los +900 productos venezolanos con sus fotos y códigos de barra.",
      actionLabel: "Probar en Panel Demo →",
      onAction: () => launchLiveDemo("client"),
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fcfaff] via-[#f2e6ff] to-[#e4d0ff] dark:from-slate-950 dark:via-slate-950 dark:to-violet-950/60 text-violet-950 dark:text-slate-100 font-sans overflow-x-hidden selection:bg-violet-600 selection:text-white transition-colors">
      {/* Navbar */}
      <nav className="fixed w-full z-50 bg-white/92 dark:bg-slate-950/92 backdrop-blur-xl border-b border-violet-100 dark:border-white/10 py-3 px-3.5 sm:px-8 lg:px-10 flex justify-between items-center transition-all duration-300 shadow-sm">
        <div
          className="flex items-center gap-2 sm:gap-3 cursor-pointer shrink-0"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <div className="p-1 sm:p-1.5 rounded-xl bg-white/80 dark:bg-slate-900 border border-violet-100 dark:border-white/10 shadow-xs flex items-center justify-center">
            <KreatekLogo className="h-7 sm:h-8 w-auto drop-shadow-sm filter" />
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-sm sm:text-lg font-black tracking-tight text-violet-950 dark:text-white">
              AXIS NITRO
            </span>
            <span className="hidden sm:inline-block text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-500/30 shadow-xs">
              OS 8.0
            </span>
          </div>
        </div>

        {/* Desktop Quick Navigation */}
        <div className="hidden lg:flex items-center gap-5 text-xs font-black text-slate-600 dark:text-slate-300">
          <button
            onClick={() => document.getElementById("probador-vivo")?.scrollIntoView({ behavior: "smooth" })}
            className="hover:text-violet-600 dark:hover:text-violet-300 transition-colors cursor-pointer bg-transparent border-none"
          >
            Probador BCV
          </button>
          <button
            onClick={() => document.getElementById("arsenal")?.scrollIntoView({ behavior: "smooth" })}
            className="hover:text-violet-600 dark:hover:text-violet-300 transition-colors cursor-pointer bg-transparent border-none"
          >
            12 Módulos
          </button>
          <button
            onClick={() => document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })}
            className="hover:text-violet-600 dark:hover:text-violet-300 transition-colors cursor-pointer bg-transparent border-none"
          >
            Precios ($30/$20)
          </button>
          <button
            onClick={() => document.getElementById("faq")?.scrollIntoView({ behavior: "smooth" })}
            className="hover:text-violet-600 dark:hover:text-violet-300 transition-colors cursor-pointer bg-transparent border-none"
          >
            Preguntas
          </button>
          <a
            href="/beneficios"
            className="hover:text-violet-600 dark:hover:text-violet-300 transition-colors no-underline text-slate-600 dark:text-slate-300"
          >
            Tour Beneficios
          </a>
          <a
            href="/download-apk"
            className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline no-underline"
          >
            <DownloadCloud size={14} /> App APK / PWA
          </a>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <button
            onClick={() => launchLiveDemo("client")}
            className="hidden sm:inline-flex items-center gap-1 text-xs font-black text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/15 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 border border-emerald-200 dark:border-emerald-500/30 px-3 py-2 rounded-xl transition-all cursor-pointer"
          >
            ⚡ Demo Vivo
          </button>
          <button
            onClick={() => launchOnboarding("full")}
            className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-black text-violet-700 dark:text-amber-300 hover:text-violet-900 bg-violet-50 dark:bg-amber-500/15 hover:bg-violet-100 border border-violet-200/70 dark:border-amber-500/30 px-2.5 sm:px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-sm"
          >
            🔥 <span className="hidden md:inline">Oferta</span> $30/$20
          </button>
          <button
            onClick={() => setView("login")}
            className="bg-violet-600 hover:bg-violet-700 text-white px-3.5 sm:px-5 py-2 rounded-xl font-black text-xs sm:text-sm hover:scale-105 active:scale-95 transition-all shadow-md shadow-violet-600/30 cursor-pointer border-none flex items-center gap-1.5"
          >
            <span>Acceder</span>
          </button>
        </div>
      </nav>

      {/* Hero Section (Calibrated for 360px First-Fold & High-Conversion Trust) */}
      <section className="relative pt-24 sm:pt-32 pb-14 sm:pb-20 px-4 sm:px-10 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-8 md:gap-12 md:min-h-[88vh]">
        <div className="absolute top-20 left-10 w-72 h-72 bg-violet-400/20 rounded-full blur-[100px] -z-10 animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-violet-400/20 rounded-full blur-[120px] -z-10"></div>

        <div className="flex-1 space-y-5 sm:space-y-6 z-10 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-100/95 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/40 text-[11px] sm:text-xs font-black text-amber-900 dark:text-amber-300 uppercase tracking-wider backdrop-blur-md shadow-sm">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
            🔥 Oferta Exclusiva: $30/mes Todo · $20/mes Solo Digital
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black leading-[1.07] tracking-tight text-violet-950 dark:text-white">
            El Sistema que{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-fuchsia-600 dark:from-violet-400 dark:to-amber-400">
              Multiplica y Blinda
            </span>{" "}
            tu Comercio en Venezuela
          </h1>

          <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed font-medium">
            Deja atrás cuadernos, calculadoras y sistemas viejos. Unifica{" "}
            <strong className="text-violet-950 dark:text-white">Caja POS BCV 100% Offline/Online</strong>,{" "}
            <strong className="text-violet-950 dark:text-white">Vuelto Mixto en 1s</strong>,{" "}
            <strong className="text-violet-950 dark:text-white">Tienda Web propia</strong>,{" "}
            <strong className="text-violet-950 dark:text-white">Kiosko Autoservicio</strong>,{" "}
            <strong className="text-violet-950 dark:text-white">Arqueo Ciego Anti-Robo</strong> y{" "}
            <strong className="text-violet-950 dark:text-white">Delivery 0% comisión</strong> desde tu celular, tablet o PC.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              onClick={() => launchLiveDemo("client")}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 sm:px-7 py-3.5 sm:py-4 rounded-xl font-black text-sm sm:text-base transition-all cursor-pointer flex items-center justify-center gap-2 shadow-xl shadow-emerald-600/30 border-none hover:scale-[1.03] active:scale-95"
              title="Entrar ahora mismo al Demo interactivo sin registrarse"
            >
              <Sparkles size={18} className="text-amber-300 animate-pulse" /> ⚡ Probar Demo en Vivo (1 Clic)
            </button>
            <button
              onClick={() => launchOnboarding("full")}
              className="bg-violet-600 hover:bg-violet-700 text-white px-6 sm:px-7 py-3.5 sm:py-4 rounded-xl font-black text-sm sm:text-base hover:scale-[1.03] active:scale-95 transition-all shadow-xl shadow-violet-600/30 cursor-pointer flex items-center justify-center gap-2 border-none"
            >
              <Zap size={18} /> Activar Mi Negocio ($30 / $20)
            </button>
          </div>

          {/* Interactive Live Proof Strip — Zero Friction Social Proof */}
          <div className="pt-2 space-y-2.5">
            <p className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Explora ejemplos reales funcionando ahora mismo (sin crear cuenta):
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => launchLiveDemo("axis_nitro_pos")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900 border border-violet-200/80 dark:border-white/10 text-xs font-bold text-violet-900 dark:text-slate-200 hover:border-violet-500 transition-all cursor-pointer shadow-xs"
              >
                🖥️ Caja POS BCV
              </button>
              <a
                href="/nitro/bodegon-market-caracas"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900 border border-violet-200/80 dark:border-white/10 text-xs font-bold text-violet-900 dark:text-slate-200 hover:border-violet-500 transition-all no-underline shadow-xs"
              >
                🛍️ Tienda Web Demo ↗
              </a>
              <a
                href="/card/bodegon-market-caracas"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900 border border-violet-200/80 dark:border-white/10 text-xs font-bold text-violet-900 dark:text-slate-200 hover:border-violet-500 transition-all no-underline shadow-xs"
              >
                💳 Tarjeta Digital NFC ↗
              </a>
              <a
                href="/download-apk"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-900 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold text-emerald-800 dark:text-emerald-300 hover:border-emerald-500 transition-all no-underline shadow-xs"
              >
                📲 App Android / PWA ↗
              </a>
            </div>
          </div>

          {/* Risk-Reversal Badges */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs font-bold text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1">
              <CheckCircle size={14} className="text-emerald-600 dark:text-emerald-400" /> Garantía 7 días
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle size={14} className="text-emerald-600 dark:text-emerald-400" /> Funciona sin internet
            </span>
            <span className="inline-flex items-center gap-1">
              <CheckCircle size={14} className="text-emerald-600 dark:text-emerald-400" /> +900 códigos VE listos
            </span>
          </div>
        </div>

        <div className="flex-1 w-full relative z-10 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-[2rem] p-3 sm:p-4 shadow-2xl shadow-violet-200/50 dark:shadow-black/50 border border-violet-100 dark:border-white/10 transition-transform duration-700 ease-out">
            <img
              src="/hero_cards.png"
              alt="Dashboard Preview"
              className="w-full h-auto rounded-xl object-cover"
            />
          </div>

          {/* Floating Executive KPI Bar */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="bg-white/95 dark:bg-slate-900/95 border border-violet-100 dark:border-white/10 rounded-2xl p-3 text-center shadow-md">
              <p className="text-lg sm:text-2xl font-black text-violet-700 dark:text-amber-400 font-mono">$0</p>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400">Gasto en Hardware</p>
            </div>
            <div className="bg-white/95 dark:bg-slate-900/95 border border-violet-100 dark:border-white/10 rounded-2xl p-3 text-center shadow-md">
              <p className="text-lg sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 font-mono">0%</p>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400">Comisión Delivery</p>
            </div>
            <div className="bg-white/95 dark:bg-slate-900/95 border border-violet-100 dark:border-white/10 rounded-2xl p-3 text-center shadow-md">
              <p className="text-lg sm:text-2xl font-black text-violet-950 dark:text-white font-mono">60 seg</p>
              <p className="text-[10px] sm:text-xs font-bold text-slate-500 dark:text-slate-400">Tienda Activa</p>
            </div>
          </div>
        </div>
      </section>

      {/* Mini-Probador Interactivo en Vivo (Valor Instantáneo en 5 Segundos) */}
      <section id="probador-vivo" className="py-10 sm:py-14 px-4 sm:px-10 max-w-6xl mx-auto">
        <div className="bg-slate-950 text-white rounded-[2.5rem] p-6 sm:p-9 border border-violet-500/40 shadow-2xl relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-black uppercase tracking-wider mb-2">
                ⚡ Pruébalo Aquí Mismo · Tasa BCV Hoy: Bs. {liveBcvRate.toFixed(2)}
              </span>
              <h2 className="text-xl sm:text-3xl font-black tracking-tight text-white">
                Mira qué tan rápido resuelve tu cobro diario
              </h2>
            </div>

            <div className="flex bg-slate-900 p-1 rounded-2xl border border-white/10 shrink-0">
              <button
                type="button"
                onClick={() => setTesterTab("vuelto")}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border-none flex items-center gap-1.5 ${
                  testerTab === "vuelto"
                    ? "bg-amber-500 text-slate-950 shadow-md"
                    : "bg-transparent text-slate-300 hover:text-white"
                }`}
              >
                <Calculator size={14} /> Vuelto Mixto USD + Bs.
              </button>
              <button
                type="button"
                onClick={() => setTesterTab("barcode")}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer border-none flex items-center gap-1.5 ${
                  testerTab === "barcode"
                    ? "bg-violet-600 text-white shadow-md"
                    : "bg-transparent text-slate-300 hover:text-white"
                }`}
              >
                <ScanBarcode size={14} /> +900 Códigos VE
              </button>
            </div>
          </div>

          {testerTab === "vuelto" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-center">
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4">
                  <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Total de la Cuenta ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={billTotalUSD}
                    onChange={(e) => setBillTotalUSD(e.target.value)}
                    className="w-full bg-slate-950 border border-violet-500/40 rounded-xl px-3 py-2.5 text-lg font-black font-mono text-white focus:outline-none focus:border-amber-400"
                  />
                  <span className="text-[11px] text-slate-400 font-mono mt-1.5 block">
                    = Bs. {((parsedTotalCents / 100) * liveBcvRate).toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4">
                  <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Cliente Paga Billete ($)</label>
                  <input
                    type="number"
                    step="1"
                    value={cashReceivedUSD}
                    onChange={(e) => setCashReceivedUSD(e.target.value)}
                    className="w-full bg-slate-950 border border-emerald-500/40 rounded-xl px-3 py-2.5 text-lg font-black font-mono text-emerald-400 focus:outline-none focus:border-emerald-400"
                  />
                  <div className="flex gap-1.5 mt-2">
                    {["10", "20", "50", "100"].map((b) => (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setCashReceivedUSD(b)}
                        className="flex-1 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-[11px] font-mono font-bold text-slate-200 border border-white/10 cursor-pointer"
                      >
                        ${b}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="bg-slate-900/90 border border-white/10 rounded-2xl p-4">
                  <label className="text-[11px] font-bold text-slate-400 uppercase block mb-1">Entregas en Efectivo ($)</label>
                  <input
                    type="number"
                    step="1"
                    value={changeCashUSD}
                    onChange={(e) => setChangeCashUSD(e.target.value)}
                    className="w-full bg-slate-950 border border-amber-500/40 rounded-xl px-3 py-2.5 text-lg font-black font-mono text-amber-300 focus:outline-none focus:border-amber-400"
                  />
                  <span className="text-[11px] text-slate-400 mt-1.5 block">
                    Vuelto total: ${(totalChangeCents / 100).toFixed(2)} USD
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5 bg-gradient-to-br from-violet-900/60 to-emerald-950/60 border border-emerald-400/40 rounded-3xl p-5 flex flex-col justify-between gap-3">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-emerald-300 block">
                    ✓ Resto Exacto a Enviar por Pago Móvil (BCV)
                  </span>
                  <p className="text-3xl sm:text-4xl font-black font-mono text-white mt-1">
                    Bs. {remainingChangeBs.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-slate-300 mt-1">
                    Entregas <strong>${(cashChangeGivenCents / 100).toFixed(2)} USD en billete</strong> +{" "}
                    <strong>${((totalChangeCents - cashChangeGivenCents) / 100).toFixed(2)} USD en Pago Móvil</strong> sin errores de centavos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => launchLiveDemo("axis_nitro_pos")}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer border-none transition-all"
                >
                  Abrir Caja POS Completa en Vivo →
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6 items-center">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Search size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                    <input
                      type="text"
                      value={barcodeInput}
                      onChange={(e) => setBarcodeInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleBarcodeSearch()}
                      placeholder="Escribe Harina PAN, Mavesa o un código EAN (ej. 7591006000016)..."
                      className="w-full bg-slate-900 border border-white/15 rounded-xl pl-10 pr-3 py-3 text-xs sm:text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-violet-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleBarcodeSearch()}
                    disabled={isSearchingCode}
                    className="px-4 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-black text-xs cursor-pointer border-none shrink-0"
                  >
                    {isSearchingCode ? "Buscando..." : "Buscar"}
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {LANDING_SAMPLE_PRODUCTS.map((item) => (
                    <button
                      key={item.barcode}
                      type="button"
                      onClick={() => {
                        setBarcodeInput(item.barcode);
                        setBarcodeResult(item);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-violet-500/25 border border-white/10 text-[11px] font-bold text-slate-200 cursor-pointer transition-colors"
                    >
                      {item.name.split("(")[0].trim()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 bg-slate-900/90 border border-violet-400/40 rounded-3xl p-5">
                {barcodeResult?.notFound ? (
                  <p className="text-xs text-amber-300 font-bold">
                    No encontramos &ldquo;{barcodeResult.query}&rdquo; en la muestra rápida. En tu panel puedes crearlo en 5 segundos o importar tu Excel completo.
                  </p>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-violet-300 bg-violet-500/15 px-2.5 py-0.5 rounded-full border border-violet-500/30">
                        EAN: {barcodeResult.barcode}
                      </span>
                      <span className="text-[11px] font-bold text-emerald-400">✓ Precargado en Sistema</span>
                    </div>
                    <h4 className="text-base sm:text-lg font-black text-white">{barcodeResult.name}</h4>
                    <p className="text-xs text-slate-400">{barcodeResult.brand}</p>
                    <div className="flex items-baseline justify-between pt-2 border-t border-white/10">
                      <span className="text-xl font-black font-mono text-emerald-400">${barcodeResult.priceUSD.toFixed(2)} USD</span>
                      <span className="text-sm font-black font-mono text-amber-300">
                        Bs. {(barcodeResult.priceUSD * liveBcvRate).toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Pain vs Gain Competitive Matrix */}
      <section id="comparativa" className="py-16 sm:py-20 px-4 sm:px-10 max-w-7xl mx-auto">
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-violet-100 dark:border-white/10 rounded-[2.5rem] p-6 sm:p-10 shadow-xl shadow-violet-100/40 dark:shadow-black/40">
          <div className="text-center max-w-3xl mx-auto mb-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-black uppercase tracking-wider">
              Diagnóstico Operativo Real
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-violet-950 dark:text-white">
              ¿Por qué los comercios están migrando a{" "}
              <span className="text-violet-600 dark:text-amber-400">Axis Nitro OS</span>?
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
              Compara lo que cuesta operar con sistemas tradicionales fragmentados frente a tener todo integrado en una sola plataforma moderna.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Old Way */}
            <div className="rounded-3xl p-6 sm:p-7 bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-500/25 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-300 bg-rose-100 dark:bg-rose-500/20 px-3 py-1 rounded-full">
                  Operación Tradicional Fragmentada
                </span>
                <span className="text-xs font-black text-rose-600 dark:text-rose-400 font-mono">$150–$600+ / mes</span>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 dark:text-rose-400 font-black shrink-0">✕</span>
                  <span>Recalcular precios BCV e IGTF 3% a mano cada mañana y equivocarse dando vuelto mixto.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 dark:text-rose-400 font-black shrink-0">✕</span>
                  <span>Perder <strong>25% a 30% de tu margen</strong> en apps de delivery externas que se quedan con tus clientes.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 dark:text-rose-400 font-black shrink-0">✕</span>
                  <span>Estafas con captures editados de Pago Móvil y descuadres de efectivo al cambiar de turno.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-600 dark:text-rose-400 font-black shrink-0">✕</span>
                  <span>Licencias viejas atadas a una sola PC Windows: si se va la luz o el internet, dejas de facturar.</span>
                </li>
              </ul>
            </div>

            {/* Axis Nitro Way */}
            <div className="rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-violet-50 to-emerald-50/60 dark:from-violet-950/50 dark:to-emerald-950/30 border-2 border-emerald-500/60 space-y-4 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-black uppercase tracking-wider text-emerald-900 dark:text-emerald-200 bg-emerald-200/80 dark:bg-emerald-500/25 px-3 py-1 rounded-full">
                  ✓ Ecosistema Axis Nitro OS 8.0
                </span>
                <span className="text-sm font-black text-emerald-700 dark:text-emerald-300 font-mono">$30 o $20 / mes</span>
              </div>
              <ul className="space-y-3 text-xs sm:text-sm text-slate-800 dark:text-slate-100 font-medium">
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={17} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Tasa BCV + IGTF + Vuelto Mixto Automático:</strong> cobra en USD, Bs., Punto, Zinli o Binance al centavo exacto.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={17} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Tienda Web Propia + Delivery Directo 0% Comisión:</strong> tus pedidos llegan directo a tu caja y WhatsApp.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={17} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Arqueo Ciego + PIN de Cajero + Conciliación SMS/OCR:</strong> blindaje total contra fugas y comprobantes falsos.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle size={17} className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>100% Offline-First en Celular, Tablet o PC:</strong> instala la App APK o PWA y vende sin interrupciones.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars Section (#benefits) */}
      <section id="benefits" className="py-16 sm:py-20 px-4 sm:px-10 max-w-7xl mx-auto">
        <div className="text-center mb-14 space-y-4">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-violet-950 dark:text-white">
            6 Pilares Centrales, <span className="text-violet-600 dark:text-violet-400">sin licencias extra</span>.
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Reemplazamos el hardware costoso y las suscripciones separadas por un centro operativo unificado de grado bancario.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-slate-900 shadow-xl shadow-violet-100/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 p-7 sm:p-8 rounded-[2rem] hover:shadow-2xl hover:-translate-y-1.5 transition-all group">
            <div className="w-14 h-14 bg-violet-50 dark:bg-violet-500/15 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <ShoppingCart className="text-violet-600 dark:text-violet-400" size={28} />
            </div>
            <h3 className="text-xl font-black mb-3 text-violet-950 dark:text-white">Nitro Market (E-Commerce Vivo)</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Tu inventario físico se sincroniza automáticamente con tu vitrina online (`/nitro/tu-negocio`) con carrito multi-producto, GPS de entrega y checkout a tasa BCV.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 shadow-xl shadow-violet-100/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 p-7 sm:p-8 rounded-[2rem] hover:shadow-2xl hover:-translate-y-1.5 transition-all group">
            <div className="w-14 h-14 bg-violet-50 dark:bg-violet-500/15 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Printer className="text-violet-600 dark:text-violet-400" size={28} />
            </div>
            <h3 className="text-xl font-black mb-3 text-violet-950 dark:text-white">Conexión Directa a Impresora Fiscal</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Conéctate a impresoras fiscales SENIAT (The Factory HKA / Bixolon) o térmicas Bluetooth/USB en red local sin pagar programas intermediarios costosos.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 shadow-xl shadow-violet-100/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 p-7 sm:p-8 rounded-[2rem] hover:shadow-2xl hover:-translate-y-1.5 transition-all group">
            <div className="w-14 h-14 bg-violet-50 dark:bg-violet-500/15 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Smartphone className="text-violet-600 dark:text-violet-400" size={28} />
            </div>
            <h3 className="text-xl font-black mb-3 text-violet-950 dark:text-white">Auto-Conciliación SMS & OCR</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Frena las estafas de captures editados: valida referencias bancarias por lectura SMS del banco y escaneo óptico OCR de comprobantes en segundos.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 shadow-xl shadow-violet-100/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 p-7 sm:p-8 rounded-[2rem] hover:shadow-2xl hover:-translate-y-1.5 transition-all group">
            <div className="w-14 h-14 bg-violet-50 dark:bg-violet-500/15 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Lock className="text-violet-600 dark:text-violet-400" size={28} />
            </div>
            <h3 className="text-xl font-black mb-3 text-violet-950 dark:text-white">Bóveda Multimoneda Cifrada</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Centraliza tus cuentas de Pago Móvil, Punto Bancario, Efectivo USD, Zinli, Wally, AirTM y Binance Pay con trazabilidad exacta por lote y referencia.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 shadow-xl shadow-violet-100/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 p-7 sm:p-8 rounded-[2rem] hover:shadow-2xl hover:-translate-y-1.5 transition-all group">
            <div className="w-14 h-14 bg-violet-50 dark:bg-violet-500/15 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Truck className="text-violet-600 dark:text-violet-400" size={28} />
            </div>
            <h3 className="text-xl font-black mb-3 text-violet-950 dark:text-white">Flota Rider GPS Directa</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Despacha con tarifa dinámica calculada por distancia GPS real, navegación 1-clic a Google Maps / Waze y confirmación de entrega blindada por PIN.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 shadow-xl shadow-violet-100/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 p-7 sm:p-8 rounded-[2rem] hover:shadow-2xl hover:-translate-y-1.5 transition-all group">
            <div className="w-14 h-14 bg-violet-50 dark:bg-violet-500/15 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Users className="text-violet-600 dark:text-violet-400" size={28} />
            </div>
            <h3 className="text-xl font-black mb-3 text-violet-950 dark:text-white">CRM & Fidelización Axis Points</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Identifica clientes por teléfono o cédula en 3 segundos, premia sus compras con cashback en puntos y haz que regresen siempre a tu local.
            </p>
          </div>
        </div>
      </section>

      {/* NEW: Complete 12-Module Arsenal Section (Everything Built Inside the OS) */}
      <section
        id="arsenal"
        className="py-16 sm:py-20 px-4 sm:px-10 max-w-7xl mx-auto border-t border-violet-200/70 dark:border-white/10"
      >
        <div className="text-center mb-14 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-300 dark:border-emerald-500/30 text-xs font-black text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
            <Sparkles size={14} /> 100% Construido y Activo Hoy · $0 Costo Adicional
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-violet-950 dark:text-white">
            Todo el Arsenal Operativo Incluido en Tu Plan
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-3xl mx-auto text-sm sm:text-base">
            Otros sistemas te cobran módulos aparte por kiosko, escáner, nómina, cupones o tarjeta digital. En{" "}
            <strong className="text-violet-950 dark:text-white">Axis Nitro OS</strong> estas 12 herramientas de ingeniería comercial ya vienen listas desde el primer día.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {builtArsenalModules.map((mod, idx) => {
            const IconComp = mod.icon;
            return (
              <div
                key={idx}
                className="bg-white/95 dark:bg-slate-900/95 border border-violet-100 dark:border-white/10 rounded-3xl p-6 shadow-lg shadow-violet-100/30 dark:shadow-black/30 flex flex-col justify-between hover:border-violet-400 dark:hover:border-violet-500/50 hover:-translate-y-1 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-11 h-11 rounded-2xl bg-violet-50 dark:bg-violet-500/15 border border-violet-100 dark:border-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-300">
                      <IconComp size={22} />
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100/90 dark:bg-amber-500/15 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                      {mod.badge}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-black text-violet-950 dark:text-white mb-2 leading-snug">
                    {mod.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {mod.desc}
                  </p>
                </div>

                {(mod.onAction || mod.href) && (
                  <div className="mt-5 pt-3 border-t border-slate-100 dark:border-white/10">
                    {mod.href ? (
                      <a
                        href={mod.href}
                        className="inline-flex items-center gap-1 text-xs font-black text-violet-700 dark:text-amber-300 hover:underline no-underline"
                      >
                        {mod.actionLabel}
                      </a>
                    ) : (
                      <button
                        onClick={mod.onAction || undefined}
                        className="inline-flex items-center gap-1 text-xs font-black text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer bg-transparent border-none p-0"
                      >
                        {mod.actionLabel}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <a
            href="/beneficios"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-white/15 text-violet-900 dark:text-white font-black text-xs sm:text-sm shadow-md hover:shadow-lg transition-all no-underline"
          >
            Ver Presentación Interactiva de Beneficios <ArrowUpRight size={16} />
          </a>
          <a
            href="/download-apk"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm shadow-lg shadow-emerald-600/25 transition-all no-underline"
          >
            <DownloadCloud size={16} /> Centro de Descarga App Android (.APK) y PWA
          </a>
        </div>
      </section>

      {/* Pioneer Banner & Exclusive Offer Section */}
      <section id="pricing" className="py-16 sm:py-20 px-4 sm:px-10 max-w-7xl mx-auto">
        <PioneerOfferBanner />

        <div className="text-center mt-14 mb-14">
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-violet-950 dark:text-white tracking-tighter mb-4">
            Oferta Exclusiva Mensual
          </h2>
          <p className="text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-medium">
            Sin costos ocultos de instalación ni contratos forzosos: todo el ecosistema comercial por $30/mes o modalidad 100% digital por $20/mes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto px-2 sm:px-4">
          {/* Plan 1: Oferta Exclusiva Todo Incluido ($30/mes) */}
          <div className="bg-gradient-to-br from-white to-violet-50 dark:from-slate-900 dark:to-violet-950/50 shadow-2xl shadow-violet-200/50 dark:shadow-black/50 border-2 border-amber-500 rounded-[2.5rem] p-7 sm:p-8 flex flex-col justify-between hover:-translate-y-2 transition-all relative">
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
              <span className="bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 text-xs font-black uppercase tracking-wider px-4 py-1.5 rounded-full shadow-lg whitespace-nowrap">
                🔥 Más Elegido · Todo Incluido
              </span>
            </div>
            <div>
              <h3 className="text-2xl font-black text-violet-950 dark:text-white mt-2">Plan Todo el Ecosistema</h3>
              <p className="text-sm text-slate-500 dark:text-slate-300 mt-2">
                Ideal para bodegones, farmacias, restaurantes, panaderías, minimarkets, tiendas físicas y franquicias.
              </p>

              <div className="my-7 space-y-1.5">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-5xl font-black text-violet-950 dark:text-amber-400 font-mono">$30</span>
                  <span className="text-sm font-bold text-violet-700 dark:text-amber-200">USD / mes (Todo Incluido)</span>
                </div>
                <span className="text-xs font-black text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 px-2.5 py-1 rounded-lg inline-block">
                  ✓ Sin costos de setup extra · Garantía total de 7 días
                </span>
                <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 block pt-1">
                  Comisión en red digital <strong>5% → baja a 3% permanente</strong> al afiliar 50 clientes con tu QR (mostrador offline 0% comisión)
                </span>
              </div>

              <ul className="space-y-3 pt-4 border-t border-violet-100 dark:border-white/10 text-sm text-slate-700 dark:text-slate-200 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" /> POS Físico Multimoneda BCV + Vuelto Mixto 100% Offline/Online
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" /> Kiosko Self-Checkout + Escáner por Cámara (+900 items VE)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" /> Tienda Web Propia ({KFS_BRAND.modules.marketplace}) + Tarjeta NFC (`/card`)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" /> Arqueo Ciego Anti-Fraude, PIN Cajeros, Nómina y Utilidad P&L
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-emerald-600 dark:text-emerald-400 shrink-0" /> Delivery GPS ({KFS_BRAND.modules.logistics}), Conciliación SMS/OCR y Fiscal SENIAT
                </li>
                <li className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Clock size={16} className="text-amber-500 shrink-0" />
                  <span>
                    Suite Marketing IA{" "}
                    <span className="text-[10px] font-black uppercase bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full ml-1">
                      Próximamente
                    </span>
                  </span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => launchOnboarding("full")}
              className="w-full bg-violet-600 hover:bg-violet-700 text-white shadow-lg shadow-violet-600/30 font-black py-4 rounded-xl mt-8 cursor-pointer hover:scale-[1.02] active:scale-95 transition-all border-none"
            >
              Activar Todo Incluido ($30/mes)
            </button>
          </div>

          {/* Plan 2: Oferta Exclusiva Solo Digital ($20/mes) */}
          <div className="bg-white dark:bg-slate-900 shadow-xl shadow-violet-100/50 dark:shadow-black/40 border border-violet-200 dark:border-white/10 rounded-[2.5rem] p-7 sm:p-8 flex flex-col justify-between hover:shadow-2xl hover:-translate-y-2 transition-all relative">
            <div>
              <span className="bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-[10px] font-black tracking-widest px-3 py-1.5 rounded-full uppercase block w-max mb-4">
                🌐 Modalidad Solo Digital
              </span>
              <h3 className="text-2xl font-black text-violet-950 dark:text-white">Plan Comercio Solo Digital</h3>
              <p className="text-sm text-slate-500 dark:text-slate-300 mt-2">
                Especial para tiendas online, emprendimientos por Instagram/WhatsApp, catálogos y negocios sin caja física.
              </p>

              <div className="my-7 space-y-1.5">
                <div className="flex items-baseline gap-2 flex-wrap">
                  <span className="text-5xl font-black text-violet-950 dark:text-white font-mono">$20</span>
                  <span className="text-sm font-bold text-slate-500 dark:text-slate-300">USD / mes (Solo Digital)</span>
                </div>
                <span className="text-xs font-black text-violet-800 dark:text-violet-300 bg-violet-100 dark:bg-violet-500/15 border border-violet-200 dark:border-violet-500/30 px-2.5 py-1 rounded-lg inline-block">
                  ✓ Activación en 60 segundos · Sin hardware físico
                </span>
                <span className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 block pt-1">
                  Comisión en red digital <strong>5% → baja a 3% permanente</strong> al afiliar 50 clientes
                </span>
              </div>

              <ul className="space-y-3 pt-4 border-t border-slate-100 dark:border-white/10 text-sm text-slate-600 dark:text-slate-300 font-medium">
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-violet-600 dark:text-violet-400 shrink-0" /> Vitrina Virtual 24/7 ({KFS_BRAND.modules.marketplace}) con Tasa BCV Automática
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-violet-600 dark:text-violet-400 shrink-0" /> Carrito Multi-Producto + Pedidos Directos a tu WhatsApp
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-violet-600 dark:text-violet-400 shrink-0" /> Cupones de Descuento, Fidelización Axis Points & Vales QR
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-violet-600 dark:text-violet-400 shrink-0" /> Tarjeta Digital Corporativa NFC/QR (`/card/tu-marca`) con vCard
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle size={16} className="text-violet-600 dark:text-violet-400 shrink-0" /> Escala al Plan Todo Incluido ($30) cuando abras local físico
                </li>
                <li className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                  <Clock size={16} className="text-amber-500 shrink-0" />
                  <span>
                    Suite Marketing IA{" "}
                    <span className="text-[10px] font-black uppercase bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full ml-1">
                      Próximamente
                    </span>
                  </span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => launchOnboarding("digital")}
              className="w-full bg-violet-50 dark:bg-violet-600/20 text-violet-800 dark:text-violet-200 font-black py-4 rounded-xl mt-8 cursor-pointer transition-colors hover:bg-violet-100 dark:hover:bg-violet-600/30 border border-violet-200 dark:border-violet-500/40"
            >
              Activar Solo Digital ($20/mes)
            </button>
          </div>
        </div>
      </section>

      {/* Preguntas Frecuentes Directas en Portada (Cero Dudas Antes de Comprar) */}
      <section id="faq" className="py-14 sm:py-18 px-4 sm:px-10 max-w-4xl mx-auto">
        <div className="text-center mb-10 space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-xs font-black uppercase tracking-wider">
            Respuestas Claras y Sin Letra Pequeña
          </span>
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-violet-950 dark:text-white">
            Preguntas Frecuentes
          </h2>
        </div>

        <div className="space-y-3">
          {LANDING_FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white/95 dark:bg-slate-900 border border-violet-100 dark:border-white/10 rounded-2xl overflow-hidden shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 bg-transparent border-none cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-black text-violet-950 dark:text-white">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={`text-violet-600 dark:text-violet-400 shrink-0 transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-white/5 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* AI Deep Dive Section (Transparently Tagged as Próximamente Roadmap Fase 2) */}
      <section className="py-20 px-6 sm:px-10 max-w-7xl mx-auto border-t border-violet-100 dark:border-white/10 bg-white/50 dark:bg-slate-900/60 backdrop-blur-md rounded-[3rem]">
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/30 text-xs font-black text-amber-800 dark:text-amber-300 uppercase tracking-widest">
            <Clock size={14} className="text-amber-600 dark:text-amber-400" />
            Próximamente · Roadmap Fase 2
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-violet-950 dark:text-white">
            Suite de Automatización Comercial Futura
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Estas herramientas se encuentran en desarrollo dentro de nuestra hoja de ruta Fase 2 y se habilitarán progresivamente para los comercios fundadores afiliados.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white/95 dark:bg-slate-900 border border-amber-200/80 dark:border-amber-500/25 shadow-xl shadow-violet-100/40 dark:shadow-black/30 p-8 rounded-[2rem] relative">
            <span className="absolute top-5 right-5 bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
              ⏳ Próximamente
            </span>
            <div className="w-12 h-12 bg-amber-50 dark:bg-amber-500/15 rounded-xl flex items-center justify-center mb-6">
              <Zap className="text-amber-600 dark:text-amber-400" size={24} />
            </div>
            <h4 className="font-black text-xl text-violet-950 dark:text-white mb-3">Campañas de Recompra (Cada 4 Días)</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Recordatorios programados de ofertas y puntos acumulados vía WhatsApp Business para reactivar clientes inactivos de tu comercio.
            </p>
          </div>

          <div className="bg-white/95 dark:bg-slate-900 border border-amber-200/80 dark:border-amber-500/25 shadow-xl shadow-violet-100/40 dark:shadow-black/30 p-8 rounded-[2rem] relative">
            <span className="absolute top-5 right-5 bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
              ⏳ Próximamente
            </span>
            <div className="w-12 h-12 bg-amber-50 dark:bg-amber-500/15 rounded-xl flex items-center justify-center mb-6">
              <ShoppingCart className="text-amber-600 dark:text-amber-400" size={24} />
            </div>
            <h4 className="font-black text-xl text-violet-950 dark:text-white mb-3">
              Asistente de Catálogo {KFS_BRAND.modules.marketplace}
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Mejora asistida de títulos, descripciones comerciales y presentación de productos para aumentar la conversión en tu tienda virtual.
            </p>
          </div>

          <div className="bg-white/95 dark:bg-slate-900 border border-amber-200/80 dark:border-amber-500/25 shadow-xl shadow-violet-100/40 dark:shadow-black/30 p-8 rounded-[2rem] relative">
            <span className="absolute top-5 right-5 bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
              ⏳ Próximamente
            </span>
            <div className="w-12 h-12 bg-amber-50 dark:bg-amber-500/15 rounded-xl flex items-center justify-center mb-6">
              <Users className="text-amber-600 dark:text-amber-400" size={24} />
            </div>
            <h4 className="font-black text-xl text-violet-950 dark:text-white mb-3">Radar Local de Demanda</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Detección de tendencias de búsqueda y productos más solicitados en tu zona comercial para optimizar compras de inventario.
            </p>
          </div>
        </div>
      </section>

      {/* Axis Nitro Hubs & Points Section */}
      <section className="py-20 px-6 sm:px-10 max-w-7xl mx-auto border-t border-violet-100 dark:border-white/10">
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-100 dark:bg-violet-500/20 border border-violet-200 dark:border-violet-500/30 text-xs font-black text-violet-700 dark:text-violet-300 uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-violet-600 dark:bg-violet-400 animate-pulse"></span>
            Programa de Fidelización y Red Transaccional
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-violet-950 dark:text-white">
            Axis Nitro System: Puntos de Fidelidad Universales
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Afilia tu comercio a la red transaccional de Kreatek y permite a tus clientes acumular y canjear{" "}
            <strong className="text-violet-950 dark:text-white">Axis Points (AP)</strong> en tiempo real con conversión directa a descuentos.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Visual Showcase */}
          <div className="bg-slate-950 text-white p-8 rounded-[2.5rem] border border-violet-900/50 shadow-2xl relative overflow-hidden space-y-6">
            <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex items-center justify-between border-b border-violet-900/30 pb-4">
              <div className="flex items-center gap-2">
                <Gift className="text-violet-400" size={20} />
                <span className="text-sm font-black uppercase tracking-wider text-slate-200">
                  Simulación Axis Nitro Core
                </span>
              </div>
              <span className="text-[10px] text-violet-300 font-mono font-bold bg-violet-900/40 px-2.5 py-0.5 rounded border border-violet-700/50">
                1000 AP = $1.00 USD
              </span>
            </div>

            <div className="space-y-4">
              <div className="bg-slate-900/80 border border-violet-900/20 p-4 rounded-xl flex justify-between items-center">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Balance de Cliente</p>
                  <p className="text-lg font-black text-white">15,000 Axis Points</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Valor Canjeable</p>
                  <p className="text-xl font-black text-emerald-400">$15.00 USD</p>
                </div>
              </div>

              <div className="bg-slate-900/80 border border-violet-900/20 p-4 rounded-xl space-y-3">
                <div className="flex justify-between text-xs font-bold font-mono">
                  <span className="text-violet-300">Descuento Aplicado:</span>
                  <span className="text-emerald-400 font-mono">-$5.00 USD (5,000 AP)</span>
                </div>
                <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
                  <div className="bg-violet-500 h-full w-1/3"></div>
                </div>
              </div>
            </div>

            <div className="bg-violet-950/30 border border-violet-800/50 rounded-2xl p-4 text-xs space-y-2">
              <p className="font-bold text-violet-300 flex items-center gap-1">
                <Sparkles size={12} /> Co-Pago Híbrido Inteligente (Puntos + Fiat)
              </p>
              <p className="text-slate-300 leading-relaxed text-xs">
                Permite a los usuarios pagar parte de su factura usando su balance de puntos y el resto en efectivo o Pago Móvil, resolviendo el cobro financiero de forma transparente.
              </p>
            </div>
          </div>

          {/* Description list */}
          <div className="space-y-8">
            <div className="space-y-3">
              <h3 className="text-2xl font-black text-violet-950 dark:text-white">
                ¿Qué son los Axis Points y cómo multiplican tu recompra?
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Es una red de lealtad interconectada con circulación activa: los clientes acumulan puntos al comprar en cualquier establecimiento aliado y regresan a canjearlos antes de que expiren, elevando tu frecuencia de visitas semanales.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <div className="w-10 h-10 bg-violet-50 dark:bg-violet-500/15 rounded-xl flex items-center justify-center">
                  <Layers className="text-violet-600 dark:text-violet-400" size={20} />
                </div>
                <h4 className="font-bold text-violet-950 dark:text-white text-base">Axis Nitro Hubs</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Tu propio enlace `/nitro/tu-comercio` conectado en vivo con el inventario y el monedero de puntos del comprador.
                </p>
              </div>

              <div className="space-y-2">
                <div className="w-10 h-10 bg-violet-50 dark:bg-violet-500/15 rounded-xl flex items-center justify-center">
                  <Cpu className="text-violet-600 dark:text-violet-400" size={20} />
                </div>
                <h4 className="font-bold text-violet-950 dark:text-white text-base">Cero Plásticos ni Apps Extra</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Solo con el número de teléfono o cédula en caja el cliente acumula y canjea puntos al instante sin fricción.
                </p>
              </div>

              <div className="space-y-2">
                <div className="w-10 h-10 bg-violet-50 dark:bg-violet-500/15 rounded-xl flex items-center justify-center">
                  <Sparkles className="text-violet-600 dark:text-violet-400" size={20} />
                </div>
                <h4 className="font-bold text-violet-950 dark:text-white text-base">Velocidad de Retorno</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Incentiva visitas recurrentes automáticas sin regalar margen innecesario en descuentos planos.
                </p>
              </div>

              <div className="space-y-2">
                <div className="w-10 h-10 bg-violet-50 dark:bg-violet-500/15 rounded-xl flex items-center justify-center">
                  <CheckCircle className="text-violet-600 dark:text-violet-400" size={20} />
                </div>
                <h4 className="font-bold text-violet-950 dark:text-white text-base">Conciliado en Cierre Z</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Cada punto emitido o quemado queda auditado en la transacción POS y en el reporte diario de cierre Z.
                </p>
              </div>
            </div>

            <div>
              <a
                href="/rewards"
                className="inline-flex items-center gap-1.5 text-xs font-black text-violet-700 dark:text-amber-300 hover:underline no-underline"
              >
                Explorar Portal Público Axis Rewards (/rewards) <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Programa de Promotoras Oficiales (Compacto y Sin Repetir Bloques de Precios) */}
      <section
        id="promotoras"
        className="py-16 px-6 sm:px-10 max-w-6xl mx-auto bg-gradient-to-br from-slate-900 via-violet-950 to-slate-950 text-white rounded-[3rem] shadow-2xl mb-12 relative overflow-hidden border border-violet-500/30"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-500/30 text-xs font-black text-amber-300 uppercase tracking-wider">
              💼 Programa Promotora Oficial · Membresía $0 USD
            </span>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              ¿Quieres generar ingresos recurrentes afiliando comercios en tu ciudad?
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed">
              Gana el <strong>50% mensual recurrente</strong> de cada comercio activo (<strong>$15.00 USD/mes</strong> en planes de $30 y <strong>$10.00 USD/mes</strong> en planes digitales de $20) + <strong>20% de participación</strong> sobre la comisión de red. Incluye generador de demos personalizados en 60 segundos y liquidación directa por Pago Móvil o Binance Pay.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col gap-3">
            <button
              onClick={() => {
                if (typeof window !== "undefined") {
                  localStorage.setItem("kfs_pending_tab", "registerPromo");
                }
                setView("login");
              }}
              className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-sm transition-all border-none cursor-pointer shadow-xl"
            >
              Unirme como Promotora Oficial →
            </button>
            <button
              onClick={() => launchOnboarding("full")}
              className="w-full py-3.5 px-6 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs transition-all border border-white/15 cursor-pointer"
            >
              Soy Dueño: Activar Mi Comercio ($30 / $20)
            </button>
          </div>
        </div>
      </section>

      {/* The Process / 4-Step Activation */}
      <section id="process" className="py-20 px-6 sm:px-10 max-w-7xl mx-auto border-t border-violet-100 dark:border-white/10">
        <div className="text-center mb-16 space-y-4">
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-violet-950 dark:text-white">
            Activación Rápida en 4 Pasos
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Pon en marcha tu caja física multimoneda y tu canal e-commerce hoy mismo sin técnicos externos.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
          <div className="bg-white dark:bg-slate-900 shadow-xl shadow-violet-100/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 p-6 rounded-[2rem] relative hover:-translate-y-1 transition-transform">
            <span className="text-6xl font-black text-violet-100 dark:text-violet-500/15 absolute right-6 top-6">01</span>
            <h4 className="font-black text-lg text-violet-950 dark:text-white mb-2 relative z-10">Elige tu Plan ($30/$20)</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 relative z-10">
              Registra el nombre y RIF/Cédula de tu comercio en menos de 60 segundos con garantía de 7 días.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 shadow-xl shadow-violet-100/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 p-6 rounded-[2rem] relative hover:-translate-y-1 transition-transform">
            <span className="text-6xl font-black text-violet-100 dark:text-violet-500/15 absolute right-6 top-6">02</span>
            <h4 className="font-black text-lg text-violet-950 dark:text-white mb-2 relative z-10">Configura tus Cobros</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 relative z-10">
              Activa tu Pago Móvil, Zinli, Binance Pay, Zelle y horarios comerciales en tu bóveda cifrada.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 shadow-xl shadow-violet-100/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 p-6 rounded-[2rem] relative hover:-translate-y-1 transition-transform">
            <span className="text-6xl font-black text-violet-100 dark:text-violet-500/15 absolute right-6 top-6">03</span>
            <h4 className="font-black text-lg text-violet-950 dark:text-white mb-2 relative z-10">Carga o Escanea Stock</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 relative z-10">
              Importa del catálogo venezolano (+900 productos con código de barras) o sube tus artículos con foto.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 shadow-xl shadow-violet-100/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 p-6 rounded-[2rem] relative hover:-translate-y-1 transition-transform">
            <span className="text-6xl font-black text-violet-100 dark:text-violet-500/15 absolute right-6 top-6">04</span>
            <h4 className="font-black text-lg text-violet-950 dark:text-white mb-2 relative z-10">Factura y Vende 24/7</h4>
            <p className="text-sm text-slate-600 dark:text-slate-300 relative z-10">
              Cobra en mostrador, imprime tu Standee QR, comparte tu `/nitro/tienda` y recibe pedidos al instante.
            </p>
          </div>
        </div>
      </section>

      {/* Explicit Deliverables Checklist */}
      <section className="py-16 sm:py-20 px-6 sm:px-10 max-w-5xl mx-auto border-t border-violet-200/60 dark:border-white/10">
        <h3 className="text-2xl md:text-3xl font-black text-center text-violet-950 dark:text-white mb-10">
          ¿Qué incluye tu Suscripción Mensual de Kreatek?
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-start gap-3 bg-white/95 dark:bg-slate-900 p-5 rounded-2xl border border-violet-100 dark:border-white/10 shadow-md">
            <CheckCircle className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" size={18} />
            <div>
              <p className="font-bold text-sm text-violet-950 dark:text-white">Hospedaje Cloud, SSL y Tienda `/nitro` + `/card`</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Vitrina web pública y tarjeta digital NFC activas 24/7 con certificado HTTPS seguro.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-white/95 dark:bg-slate-900 p-5 rounded-2xl border border-violet-100 dark:border-white/10 shadow-md">
            <CheckCircle className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" size={18} />
            <div>
              <p className="font-bold text-sm text-violet-950 dark:text-white">Persistencia Cloud + Cola Offline Indestructible</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Sincronización atómica PostgreSQL + almacenamiento local IndexedDB y respaldo JSON portátil.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-white/95 dark:bg-slate-900 p-5 rounded-2xl border border-violet-100 dark:border-white/10 shadow-md">
            <CheckCircle className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" size={18} />
            <div>
              <p className="font-bold text-sm text-violet-950 dark:text-white">Tasa BCV en Vivo + Cumplimiento Fiscal SENIAT</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Actualización automática BCV, cálculo exacto de IVA 16% / IGTF 3% y puente fiscal local.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 bg-white/95 dark:bg-slate-900 p-5 rounded-2xl border border-violet-100 dark:border-white/10 shadow-md">
            <CheckCircle className="text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" size={18} />
            <div>
              <p className="font-bold text-sm text-violet-950 dark:text-white">App Android (.APK) + Instalación PWA Ilimitada</p>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Instálala en los teléfonos y tablets de tu equipo sin pagar licencias adicionales por dispositivo.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final Conversion CTA + Complete Navigation Footer */}
      <footer className="pt-20 pb-28 sm:pb-16 px-6 sm:px-10 border-t border-violet-200/70 dark:border-white/10 bg-white/70 dark:bg-slate-950/90 backdrop-blur-xl relative">
        <div className="max-w-5xl mx-auto text-center space-y-6 pb-16 border-b border-violet-100 dark:border-white/10">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/30 text-xs font-black text-amber-900 dark:text-amber-300 uppercase tracking-wider">
            🔥 Pruébalo Hoy Sin Riesgo · Garantía de 7 Días
          </span>
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-violet-950 dark:text-white tracking-tight leading-tight">
            Moderniza tu Comercio en{" "}
            <span className="text-violet-600 dark:text-amber-400">Menos de 5 Minutos</span>
          </h2>
          <p className="text-base sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto font-medium">
            Explora el Demo interactivo completo ahora mismo o activa tu cuenta oficial con la Oferta Exclusiva de $30/mes (Todo Incluido) o $20/mes (Solo Digital).
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3.5 pt-2">
            <button
              onClick={() => launchLiveDemo("client")}
              className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-4 rounded-2xl font-black text-base sm:text-lg hover:scale-105 active:scale-95 transition-all shadow-xl shadow-emerald-600/30 border-none cursor-pointer flex items-center justify-center gap-2"
            >
              <Sparkles size={20} className="text-amber-300" /> ⚡ Abrir Demo Interactivo en Vivo
            </button>
            <button
              onClick={() => launchOnboarding("full")}
              className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-4 rounded-2xl font-black text-base sm:text-lg hover:scale-105 active:scale-95 transition-all shadow-xl shadow-violet-600/30 border-none cursor-pointer flex items-center justify-center gap-2"
            >
              <Zap size={20} /> Activar Mi Comercio ($30 / $20)
            </button>
            <button
              onClick={() => setView("login")}
              className="bg-white dark:bg-slate-900 border border-violet-200 dark:border-white/15 text-violet-950 dark:text-white px-7 py-4 rounded-2xl font-black text-base hover:bg-violet-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
            >
              Iniciar Sesión
            </button>
          </div>
        </div>

        {/* Structured Sitemap & Direct Portal Links */}
        <div className="max-w-7xl mx-auto pt-10 flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-xl bg-white dark:bg-slate-900 border border-violet-100 dark:border-white/10 shadow-xs">
              <KreatekLogo className="h-6 w-auto" />
            </div>
            <div className="text-left">
              <p className="font-black text-violet-950 dark:text-white">AXIS NITRO OS · {KFS_BRAND.holding}</p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Infraestructura Comercial Multimoneda Offline-First para Venezuela
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 font-bold">
            <a href="/beneficios" className="hover:text-violet-600 dark:hover:text-amber-300 no-underline text-slate-700 dark:text-slate-300">
              Tour de Beneficios
            </a>
            <a href="/download-apk" className="hover:text-violet-600 dark:hover:text-amber-300 no-underline text-slate-700 dark:text-slate-300">
              Descargar App Android / PWA
            </a>
            <a href="/rewards" className="hover:text-violet-600 dark:hover:text-amber-300 no-underline text-slate-700 dark:text-slate-300">
              Axis Rewards
            </a>
            <a href="/nitro/bodegon-market-caracas" className="hover:text-violet-600 dark:hover:text-amber-300 no-underline text-slate-700 dark:text-slate-300">
              Tienda Demo (/nitro)
            </a>
            <a href="/card/bodegon-market-caracas" className="hover:text-violet-600 dark:hover:text-amber-300 no-underline text-slate-700 dark:text-slate-300">
              Tarjeta NFC Demo (/card)
            </a>
            <a href="/?demo=true&view=client" className="hover:text-violet-600 dark:hover:text-amber-300 no-underline text-slate-700 dark:text-slate-300">
              Vista Previa Comercial (Demo)
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};
