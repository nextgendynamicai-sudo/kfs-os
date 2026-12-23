"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useKFS } from "../context/KFSContext";
import { isS25UltraOfflineMode, deactivateS25UltraOfflineMode } from "../lib/deviceMode";
import { setIndexedDBValue } from "../lib/indexedDB";
import { DEMO_INDUSTRY_PRESETS, DemoIndustryKey } from "../config/demoIndustryPresets";
import { KreatekLogo } from "./KreatekLogo";
import {
  Store,
  ShoppingCart,
  Truck,
  Smartphone,
  RotateCcw,
  X,
  Monitor,
  Globe,
  Zap,
} from "lucide-react";

export function DemoSwitcherBar() {
  const pathname = usePathname() || "/";
  const {
    currentUser,
    setCurrentUser,
    setDb,
    showToast,
    view,
    setView,
    loadDemoCommerce,
    resetDemoCommerceData,
    logout,
  } = useKFS() as any;

  const [hasDemoSessionFlag, setHasDemoSessionFlag] = useState(false);
  const [activeIndustry, setActiveIndustry] = useState<DemoIndustryKey>("bodegon");

  const isUserDemo = Boolean(
    isS25UltraOfflineMode() ||
      (currentUser &&
        (currentUser.id === "demo-comercio-kfs" ||
          currentUser.isDemoUser ||
          currentUser.clientId === "demo-comercio-kfs" ||
          currentUser.merchantId === "demo-comercio-kfs" ||
          currentUser.email === "comercio@demo.com" ||
          currentUser.email === "carlos@demo.com" ||
          currentUser.email === "maria@demo.com" ||
          currentUser.email === "rider@demo.com"))
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const savedInd = localStorage.getItem("kfs_demo_industry") as DemoIndustryKey | null;
      if (savedInd && DEMO_INDUSTRY_PRESETS[savedInd]) {
        setActiveIndustry(savedInd);
      }
    } catch {}
    const params = new URLSearchParams(window.location.search);
    if (isUserDemo || params.get("demo") === "true" || pathname === "/s25") {
      try {
        sessionStorage.setItem("kfs_demo_session", "true");
      } catch {}
      setHasDemoSessionFlag(true);
    } else {
      try {
        setHasDemoSessionFlag(sessionStorage.getItem("kfs_demo_session") === "true");
      } catch {}
    }
  }, [isUserDemo, pathname, view]);

  // Only show on public /nitro or /card routes if the user actively entered Demo Mode (or ?demo=true)
  const isOnDemoPublicRoute =
    (pathname.startsWith("/nitro/bodegon-") || pathname.startsWith("/card/bodegon-")) &&
    hasDemoSessionFlag;

  const isOnMainApp = pathname === "/" || pathname === "/s25";
  const shouldShow = (isOnMainApp && isUserDemo && view !== "landing" && view !== "login" && view !== "b2b-onboarding") || isOnDemoPublicRoute;

  if (!shouldShow) return null;

  const navigateDemoView = (target: "client" | "axis_nitro_pos" | "self-checkout-kiosk" | "rider" | "nitro" | "card") => {
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("kfs_demo_session", "true");
      } catch {}
    }

    if (target === "nitro") {
      if (typeof window !== "undefined") {
        window.location.href = "/nitro/bodegon-market-caracas?demo=true";
      }
      return;
    }

    if (target === "card") {
      if (typeof window !== "undefined") {
        window.location.href = "/card/bodegon-market-caracas?demo=true";
      }
      return;
    }

    // If we are currently on /nitro/... or /card/... or /s25, jump seamlessly back to root with target view
    if (pathname !== "/") {
      if (typeof window !== "undefined") {
        window.location.href = `/?demo=true&view=${target}`;
      }
      return;
    }

    if (target === "rider") {
      loadDemoCommerce?.("rider");
      setView?.("rider");
    } else {
      if (!currentUser || currentUser.role !== "dueño" || !currentUser.isDemoUser) {
        loadDemoCommerce?.("dueño");
      }
      setView?.(target);
    }
  };

  const handleSwitchIndustry = (key: DemoIndustryKey) => {
    const preset = DEMO_INDUSTRY_PRESETS[key];
    if (!preset) return;
    setActiveIndustry(key);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("kfs_demo_industry", key);
      } catch {}
      window.dispatchEvent(new CustomEvent("kfs-demo-industry-changed", { detail: key }));
    }
    if (setDb) {
      setDb((prev: any) => {
        const nextClients = (prev.clients || []).map((c: any) =>
          c.id === "demo-comercio-kfs"
            ? {
                ...c,
                company: preset.company,
                storeSettings: { ...(c.storeSettings || {}), bioText: preset.bioText },
              }
            : c
        );
        const otherProducts = (prev.products || []).filter((p: any) => p.clientId !== "demo-comercio-kfs");
        const nextDb = {
          ...prev,
          clients: nextClients,
          products: [...otherProducts, ...preset.products],
        };
        setIndexedDBValue("kfs_os_db_prod", nextDb).catch(() => {});
        return nextDb;
      });
    }
    if (setCurrentUser && currentUser?.id === "demo-comercio-kfs") {
      setCurrentUser({
        ...currentUser,
        company: preset.company,
        storeSettings: { ...(currentUser.storeSettings || {}), bioText: preset.bioText },
      });
    }
    if (showToast) {
      showToast(`${preset.emoji} Ejemplo cambiado a: ${preset.company}`, "success");
    }
  };

  const handleExitDemo = () => {
    deactivateS25UltraOfflineMode();
    if (typeof window !== "undefined") {
      try {
        sessionStorage.removeItem("kfs_demo_session");
      } catch {}
    }
    setHasDemoSessionFlag(false);
    if (logout) logout();
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  };

  const handleActivateRealBusiness = () => {
    deactivateS25UltraOfflineMode();
    if (typeof window !== "undefined") {
      try {
        sessionStorage.removeItem("kfs_demo_session");
      } catch {}
    }
    setHasDemoSessionFlag(false);
    if (logout) logout();
    if (pathname === "/" && setView) {
      setView("b2b-onboarding");
    } else if (typeof window !== "undefined") {
      window.location.href = "/?view=b2b-onboarding";
    }
  };

  const activeKey = pathname.startsWith("/nitro/")
    ? "nitro"
    : pathname.startsWith("/card/")
    ? "card"
    : view === "axis_nitro_pos"
    ? "axis_nitro_pos"
    : view === "self-checkout-kiosk"
    ? "self-checkout-kiosk"
    : view === "rider"
    ? "rider"
    : "client";

  const navItems: Array<{
    key: "client" | "axis_nitro_pos" | "self-checkout-kiosk" | "nitro" | "card" | "rider";
    label: string;
    icon: any;
  }> = [
    { key: "client", label: "Panel Dueño", icon: Store },
    { key: "axis_nitro_pos", label: "Caja POS", icon: ShoppingCart },
    { key: "self-checkout-kiosk", label: "Kiosko", icon: Monitor },
    { key: "nitro", label: "Tienda Web", icon: Globe },
    { key: "card", label: "Tarjeta NFC", icon: Smartphone },
    { key: "rider", label: "Delivery GPS", icon: Truck },
  ];

  return (
    <div
      role="region"
      aria-label="Barra superior de vista previa comercial"
      className="w-full bg-slate-950 text-white border-b border-violet-500/40 px-2.5 sm:px-5 py-1.5 z-[9990] shrink-0 shadow-md"
    >
      <div className="max-w-7xl mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-2">
        {/* Identidad: Así recibirá el sistema */}
        <div className="flex items-center gap-2 shrink-0">
          <KreatekLogo className="h-5 w-auto hidden sm:block" />
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-black uppercase tracking-wider text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Vista Previa Real
          </span>
          <span className="hidden xl:inline text-[11px] text-slate-300 font-medium">
            Idéntico al sistema que recibe tu negocio
          </span>
        </div>

        {/* Selector Horizontal Limpio de las 6 Pantallas del Cliente (Cero Superposición) */}
        <div className="order-3 lg:order-2 w-full lg:w-auto flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeKey === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => navigateDemoView(item.key)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer border ${
                  isActive
                    ? "bg-violet-600 border-violet-400 text-white font-black shadow-sm shadow-violet-600/40"
                    : "bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white"
                }`}
              >
                <Icon size={13} className={isActive ? "text-amber-300" : "text-violet-300"} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Conversión Directa + Reiniciar + Salir */}
        <div className="order-2 lg:order-3 flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleActivateRealBusiness}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-[11px] cursor-pointer border-none shadow-sm whitespace-nowrap transition-transform active:scale-95"
          >
            <Zap size={12} className="fill-slate-950" />
            <span>Activar ($30 / $20)</span>
          </button>

          {isOnMainApp && resetDemoCommerceData && (
            <button
              type="button"
              onClick={() => {
                try { localStorage.setItem("kfs_demo_industry", "bodegon"); } catch {}
                setActiveIndustry("bodegon");
                resetDemoCommerceData();
              }}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-slate-300 hover:text-white cursor-pointer transition-colors"
              title="Reiniciar datos de prueba del Demo"
            >
              <RotateCcw size={13} />
            </button>
          )}

          <button
            type="button"
            onClick={handleExitDemo}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-slate-300 hover:text-rose-300 text-[11px] font-bold cursor-pointer transition-colors"
            title="Salir de la Vista Previa y volver al inicio"
          >
            <X size={13} />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>

      {/* Selector Rápido de Rubro en Vivo (Para que cualquier comerciante vea su propio tipo de negocio) */}
      <div className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1.5 mt-1 border-t border-white/10">
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 shrink-0 mr-1">
          Rubro:
        </span>
        {(Object.values(DEMO_INDUSTRY_PRESETS) as any[]).map((ind) => {
          const selected = activeIndustry === ind.key;
          return (
            <button
              key={ind.key}
              type="button"
              onClick={() => handleSwitchIndustry(ind.key)}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap cursor-pointer transition-all border ${
                selected
                  ? "bg-emerald-500/20 border-emerald-400 text-emerald-200 font-black"
                  : "bg-white/5 hover:bg-white/10 border-white/10 text-slate-300 hover:text-white"
              }`}
            >
              <span>{ind.emoji}</span>
              <span>{ind.shortLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
