"use client";

import React from "react";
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
  Briefcase,
  FileText,
  Check,
  ArrowUpRight,
  WifiOff,
  Gift,
  Database,
  Layers,
  Sparkles,
  Cpu,
  Calculator,
  ScanBarcode,
  MonitorSmartphone,
  Tag,
} from "lucide-react";
import { KFS_BRAND } from "../../config/brandConfig";
import { KreatekLogo } from "../KreatekLogo";
import { useKFS } from "../../context/KFSContext";
import { PioneerOfferBanner } from "../PioneerOfferBanner";

export const LandingPageView = ({ setView }: any) => {
  const { loadDemoCommerce, handleLogin } = useKFS() as any;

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
      badge: "Control Anti-Fuga",
      title: "Arqueo Ciego de Caja y Cierres X/Z",
      desc: "El cajero declara el efectivo y lotes contados sin ver el monto esperado por el sistema. Detecta sobrantes o faltantes al centavo en cada turno.",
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
      icon: Terminal,
      badge: "Velocidad Senior",
      title: "Comandos Rápidos Ctrl+K y Modo Mostrador",
      desc: "Alterna entre el Modo Mostrador (4 botones gigantes a prueba de errores para horas pico) y el Modo Gerencial con búsqueda instantánea Ctrl+K.",
      actionLabel: null,
      onAction: null,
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
            onClick={() => document.getElementById("arsenal")?.scrollIntoView({ behavior: "smooth" })}
            className="hover:text-violet-600 dark:hover:text-violet-300 transition-colors cursor-pointer bg-transparent border-none"
          >
            12 Módulos
          </button>
          <button
            onClick={() => document.getElementById("comparativa")?.scrollIntoView({ behavior: "smooth" })}
            className="hover:text-violet-600 dark:hover:text-violet-300 transition-colors cursor-pointer bg-transparent border-none"
          >
            Comparativa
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
            onClick={() => setView("b2b-onboarding")}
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
              onClick={() => setView("b2b-onboarding")}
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
            <h3 className="text-xl font-black mb-3 text-violet-950 dark:text-white">Sincro-Shield Fiscal (SENIAT)</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Conéctate a impresoras fiscales (The Factory HKA / Bixolon) o térmicas Bluetooth/USB en red local sin pagar costosos middlewares de terceros.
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
                  Peaje Gamificado <strong>5% → baja a 3% permanente</strong> al afiliar 50 clientes con tu QR oficial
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
              onClick={() => setView("b2b-onboarding")}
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
                  Peaje Gamificado <strong>5% → 3%</strong> en ventas digitales procesadas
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
              onClick={() => setView("b2b-onboarding")}
              className="w-full bg-violet-50 dark:bg-violet-600/20 text-violet-800 dark:text-violet-200 font-black py-4 rounded-xl mt-8 cursor-pointer transition-colors hover:bg-violet-100 dark:hover:bg-violet-600/30 border border-violet-200 dark:border-violet-500/40"
            >
              Activar Solo Digital ($20/mes)
            </button>
          </div>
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

      {/* Contract, Setup and Promotoras Details */}
      <section className="py-20 px-6 sm:px-10 max-w-7xl mx-auto border-t border-violet-100 dark:border-white/10">
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-100 dark:bg-violet-500/20 border border-violet-200 dark:border-violet-500/30 text-xs font-black text-violet-700 dark:text-violet-300 uppercase tracking-widest">
            <span className="w-2 h-2 rounded-full bg-violet-600 dark:bg-violet-400 animate-pulse"></span>
            Estructura Financiera y de Afiliación
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-violet-950 dark:text-white">
            Transparencia Total de Costos e Incentivos
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Eliminamos licencias corporativas impagables y las sustituimos por una tarifa plana justa y una red de incentivos compartidos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          <div className="bg-white dark:bg-slate-900 border border-violet-100 dark:border-white/10 shadow-xl shadow-violet-100/50 dark:shadow-black/40 p-8 rounded-[2rem] relative overflow-hidden">
            <h4 className="font-black text-lg text-violet-950 dark:text-white mb-2">Oferta Todo Incluido</h4>
            <div className="text-4xl font-black text-violet-600 dark:text-amber-400 my-4 font-mono">
              $30 USD <span className="text-xs text-slate-400 font-sans font-normal">/ mes</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              Cubre POS Físico Offline/Online BCV, Kiosko Self-Checkout, Tienda Web Nitro Market, catálogo (+900 productos), Arqueo Ciego, Delivery GPS, proxy fiscal SENIAT y conciliador SMS/OCR.
            </p>
            <div className="border-t border-violet-100 dark:border-white/10 pt-4">
              <span className="text-xs font-bold text-slate-400 block">Distribución de Red (Split):</span>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-bold">
                La Promotora que afilia el comercio recibe el 50% ($15.00 USD/mes) recurrente mientras esté activo.
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-violet-100 dark:border-white/10 shadow-xl shadow-violet-100/50 dark:shadow-black/40 p-8 rounded-[2rem] relative overflow-hidden">
            <h4 className="font-black text-lg text-violet-950 dark:text-white mb-2">Oferta Solo Digital</h4>
            <div className="text-4xl font-black text-violet-600 dark:text-violet-400 my-4 font-mono">
              $20 USD <span className="text-xs text-slate-400 font-sans font-normal">/ mes</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              Para negocios 100% online sin caja física: incluye Tienda Virtual Nitro Market con tasa BCV automática, Cupones, Tarjeta NFC `/card`, Fidelización Axis Points, Vales QR y CRM.
            </p>
            <div className="border-t border-violet-100 dark:border-white/10 pt-4">
              <span className="text-xs font-bold text-slate-400 block">Distribución de Red (Split):</span>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-bold">
                La Promotora recibe el 50% ($10.00 USD/mes) fijo mensual por cada comercio digital activo.
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-violet-100 dark:border-white/10 shadow-xl shadow-violet-100/50 dark:shadow-black/40 p-8 rounded-[2rem] relative overflow-hidden">
            <h4 className="font-black text-lg text-violet-950 dark:text-white mb-2">Peaje Gamificado (Comisiones)</h4>
            <div className="text-4xl font-black text-violet-600 dark:text-emerald-400 my-4 font-mono">
              5% → 3% <span className="text-xs text-slate-400 font-sans font-normal">por venta real</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
              Inicias con 5% sobre ventas procesadas en red y bajas automáticamente al <strong>3% permanente</strong> al afiliar a tus primeros 50 clientes con tu QR oficial de mostrador.
            </p>
            <div className="border-t border-violet-100 dark:border-white/10 pt-4">
              <span className="text-xs font-bold text-slate-400 block">Distribución de Red (Split):</span>
              <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1 font-bold">
                La Promotora recibe el 20% de las regalías de {KFS_BRAND.productAcronym} de por vida sobre cada artículo vendido.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Planes Especiales de Lanzamiento Section */}
      <section
        id="planes-lanzamiento"
        className="py-20 px-6 sm:px-10 max-w-7xl mx-auto border-t border-violet-100 dark:border-white/10 bg-slate-900 text-white rounded-[3rem] shadow-2xl mb-12 relative overflow-hidden"
      >
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-xs font-black text-amber-400 uppercase tracking-widest">
            🔥 Oferta Exclusiva Oficial
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-white">
            Activa tu Comercio o Únete como Promotora
          </h2>
          <p className="text-slate-300 max-w-2xl mx-auto text-sm">
            Selecciona la modalidad perfecta para tu negocio o genera ingresos recurrentes afiliando comercios en tu ciudad con nuestro generador de demos en 60 segundos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <div className="bg-gradient-to-b from-violet-900/90 to-slate-950 border-2 border-amber-500/80 rounded-[2.5rem] p-8 flex flex-col justify-between shadow-2xl relative transform hover:scale-[1.02] transition-all">
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-[10px] uppercase tracking-widest px-4 py-1 rounded-full shadow-md whitespace-nowrap">
              🔥 Oferta Exclusiva de Lanzamiento
            </div>
            <div>
              <span className="text-xs font-black text-amber-300 uppercase tracking-widest block mb-2 mt-2">
                Sin Setup Oculto · Garantía 7 Días
              </span>
              <h3 className="text-2xl font-black text-white">Todo Incluido o Solo Digital</h3>
              <div className="text-4xl font-black text-white my-4 font-mono">
                $30 / $20 <span className="text-xs text-amber-300 font-sans font-bold">USD mensuales</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed mb-6">
                Disfruta <strong>Todo el Ecosistema (POS Físico + Kiosko + Tienda Web + Inventario + Delivery + Fiscal) por $30/mes</strong>, o la modalidad <strong>Solo Digital por $20/mes</strong>.
              </p>
              <ul className="space-y-3 text-xs text-slate-200 border-t border-violet-700/50 pt-6">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-amber-400" /> POS Multimoneda BCV Offline + Vuelto Mixto + Tienda Web
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-amber-400" /> Peaje Gamificado 5% → baja a 3% permanente
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-amber-400" /> Sincro-Shield Impresora Fiscal SENIAT ($30/mes)
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-amber-400" /> Recibos digitales por WhatsApp, Arqueo Ciego y Cierres Z
                </li>
              </ul>
            </div>
            <button
              onClick={() => setView("b2b-onboarding")}
              className="w-full mt-8 py-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-black text-xs transition-all shadow-lg shadow-amber-500/20 border-none cursor-pointer"
            >
              Activar Oferta Exclusiva Ahora
            </button>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-[2.5rem] p-8 flex flex-col justify-between hover:border-violet-500/40 transition-all relative">
            <div>
              <span className="text-xs font-black text-violet-400 uppercase tracking-widest block mb-2">
                Expansión Comercial B2B
              </span>
              <h3 className="text-2xl font-black text-white">Programa Promotora Líder</h3>
              <div className="text-4xl font-black text-violet-400 my-4 font-mono">
                $0 USD <span className="text-xs text-slate-400 font-sans font-normal">/ membresía oficial</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed mb-6">
                Gana el <strong>50% de cada membresía mensual</strong> (<strong>$15 USD/mes</strong> en planes de $30 y <strong>$10 USD/mes</strong> en planes digitales de $20) + <strong>20% de regalías</strong> sobre las ventas de tus comercios.
              </p>
              <ul className="space-y-3 text-xs text-slate-300 border-t border-slate-800 pt-6">
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-violet-400" /> Kit de Ventas con Generador de Demo Personalizado en 60s
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-violet-400" /> Calculadora de Ahorro y Guía Mata-Objeciones integrada
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-violet-400" /> Código QR Personal de Captación con rastreo automático
                </li>
                <li className="flex items-center gap-2">
                  <Check size={14} className="text-violet-400" /> Liquidación directa vía Pago Móvil o Binance Pay
                </li>
              </ul>
            </div>
            <button
              onClick={() => {
                if (typeof window !== "undefined") {
                  localStorage.setItem("kfs_pending_tab", "registerPromo");
                }
                setView("login");
              }}
              className="w-full mt-8 py-4 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-black text-xs transition-colors border-none cursor-pointer shadow-lg shadow-violet-600/30"
            >
              Unirme como Promotora Oficial
            </button>
          </div>
        </div>
      </section>

      {/* Why Kreatek / Value Proposition Section */}
      <section className="py-20 px-6 sm:px-10 max-w-7xl mx-auto border-t border-violet-100 dark:border-white/10 bg-white/50 dark:bg-slate-900/60 backdrop-blur-md rounded-[3rem] shadow-xl shadow-violet-100/30 dark:shadow-black/30 mb-10">
        <div className="text-center mb-16 space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-100 dark:bg-violet-500/20 border border-violet-200 dark:border-violet-500/30 text-xs font-black text-violet-700 dark:text-violet-300 uppercase tracking-widest">
            ¿Por qué Kreatek Flow Systems?
          </div>
          <h2 className="text-3xl md:text-5xl font-black tracking-tight text-violet-950 dark:text-white">
            La Elección Inteligente para Comercios y Promotoras
          </h2>
          <p className="text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Diseñado específicamente para la realidad multimoneda venezolana con velocidad de respuesta instantánea y cero fricción.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-stretch">
          <div className="bg-white/90 dark:bg-slate-900 border border-violet-100 dark:border-white/10 rounded-[2.5rem] p-8 sm:p-10 flex flex-col justify-between hover:border-violet-300 dark:hover:border-violet-500/40 transition-all shadow-lg">
            <div className="space-y-6">
              <span className="text-violet-600 dark:text-amber-400 text-xs font-black uppercase tracking-widest block">
                Para Dueños de Negocio
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-violet-950 dark:text-white">
                Controla tu caja, inventario y tienda online desde donde estés
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {KFS_BRAND.productAcronym} OS unifica tu tienda física y e-commerce bajo un mismo motor contable en centavos exactos. Audita cierres ciegos, utilidad neta y stock en tiempo real desde tu celular.
              </p>

              <div className="space-y-4 border-t border-violet-100 dark:border-white/10 pt-6">
                <h4 className="font-bold text-violet-700 dark:text-violet-300 text-sm uppercase tracking-wider">
                  Ahorro Inmediato Comprobado:
                </h4>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 dark:text-slate-200">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                    <span>
                      <strong>$0 en Hardware:</strong> Usa cualquier teléfono Android, iPhone, tablet o PC como terminal POS.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                    <span>
                      <strong>0% Peaje Delivery:</strong> Despacha con tus propios motorizados o la red Nitro Riders sin perder el 30%.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                    <span>
                      <strong>Ahorro Fiscal:</strong> Sincro-Shield directo a tu impresora fiscal sin intermediarios costosos.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
                    <span>
                      <strong>Cero Pérdidas por Captures:</strong> Validación de referencias SMS/OCR y arqueo ciego por turno.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-8 flex flex-wrap gap-3">
              <button
                onClick={() => setView("b2b-onboarding")}
                className="w-full sm:w-auto bg-violet-600 hover:bg-violet-700 text-white px-8 py-4 rounded-xl font-black text-sm hover:scale-[1.02] active:scale-95 transition-transform shadow-lg shadow-violet-600/30 cursor-pointer border-none"
              >
                Registrar mi Comercio ($30 / $20)
              </button>
              <button
                onClick={() => launchLiveDemo("client")}
                className="w-full sm:w-auto bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 px-6 py-4 rounded-xl font-black text-sm hover:bg-emerald-100 transition-colors cursor-pointer"
              >
                Ver Demo Primero
              </button>
            </div>
          </div>

          <div className="bg-violet-600 dark:bg-violet-900/90 border border-violet-500 dark:border-violet-700 rounded-[2.5rem] p-8 sm:p-10 flex flex-col justify-between hover:border-violet-400 transition-all relative overflow-hidden shadow-xl">
            <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-white/10 rounded-full blur-[80px] -z-10"></div>

            <div className="space-y-6">
              <span className="text-violet-100 text-xs font-black uppercase tracking-widest block">
                Para Promotoras de Expansión
              </span>
              <h3 className="text-2xl sm:text-3xl font-black text-white">
                Construye una cartera de ingresos residuales en dólares
              </h3>
              <p className="text-sm text-violet-100 leading-relaxed">
                Con tu consola de Promotora creas una tienda demo personalizada con el nombre del comercio en 60 segundos, muestras el POS funcionando en vivo y cierras afiliaciones el mismo día.
              </p>

              <div className="space-y-4 border-t border-violet-500/60 pt-6">
                <h4 className="font-bold text-white text-sm uppercase tracking-wider">Tus Beneficios Directos:</h4>
                <ul className="space-y-3 text-xs text-violet-50">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-300 font-bold">✓</span>
                    <span>
                      <strong>50% en Plan Todo Incluido ($15.00 USD/mes):</strong> Ingreso recurrente mensual por cada local activo.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-300 font-bold">✓</span>
                    <span>
                      <strong>50% en Plan Solo Digital ($10.00 USD/mes):</strong> Ingreso mensual por cada tienda online activa.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-300 font-bold">✓</span>
                    <span>
                      <strong>20% de Regalías Transaccionales:</strong> Participación continua sobre el fee de red de cada comercio afiliado.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-300 font-bold">✓</span>
                    <span>
                      <strong>Kit Comercial Incluido:</strong> Generador de demos 60s, guiones de WhatsApp y calculadora de ahorro en vivo.
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-8">
              <button
                onClick={() => {
                  if (typeof window !== "undefined") {
                    localStorage.setItem("kfs_pending_tab", "registerPromo");
                  }
                  setView("login");
                }}
                className="w-full sm:w-auto border-2 border-white text-white hover:bg-white/10 px-8 py-4 rounded-xl font-black text-sm hover:scale-[1.02] active:scale-95 transition-transform cursor-pointer bg-transparent"
              >
                Postularme como Promotora Oficial
              </button>
            </div>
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
              onClick={() => setView("b2b-onboarding")}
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
