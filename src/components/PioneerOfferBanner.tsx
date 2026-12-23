import React, { useState, useEffect } from "react";
import { supabase } from "../context/supabase";
import { KFS_BRAND } from "../config/brandConfig";

export const PioneerOfferBanner = () => {
  const [remainingNodes, setRemainingNodes] = useState(50);

  useEffect(() => {
    const isDemoUrl =
      typeof window !== "undefined" &&
      (new URLSearchParams(window.location.search).get("demo") === "true" ||
        sessionStorage.getItem("kfs_demo_session") === "true");
    if (isDemoUrl) return;
    const fetchActiveNodes = async () => {
      try {
        const { count, error } = await supabase
          .from("kfs_clients")
          .select("*", { count: "exact", head: true });
        if (!error && typeof count === "number") {
          setRemainingNodes(Math.max(5, 50 - count));
        }
      } catch (_) {}
    };
    fetchActiveNodes();
  }, []);

  return (
    <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-amber-500/50 rounded-3xl p-6 sm:p-8 text-center shadow-2xl my-8">
      <span className="inline-block bg-amber-500/15 border border-amber-400/40 text-amber-300 text-[11px] font-black uppercase tracking-widest px-3.5 py-1 rounded-full mb-3">
        🔥 Oferta Exclusiva de Lanzamiento ({KFS_BRAND.productName})
      </span>
      <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-amber-400 mb-3 tracking-tight">
        ${KFS_BRAND.pricing.fullMonthlyUSD.toFixed(0)} USD/mes Todo Incluido · ${KFS_BRAND.pricing.digitalMonthlyUSD.toFixed(0)} USD/mes Solo Digital
      </h2>
      <p className="text-slate-300 text-sm sm:text-base mb-6 max-w-2xl mx-auto leading-relaxed">
        Activa todo el sistema — Caja POS BCV Offline/Online, Tienda Web propia, Catálogo Venezolano (+900 productos), Delivery Directo y Conexión Fiscal SENIAT — por{" "}
        <strong className="text-white">${KFS_BRAND.pricing.fullMonthlyUSD.toFixed(2)} USD mensuales</strong>, o tu Tienda Online{" "}
        <strong className="text-amber-300">Solo Digital por ${KFS_BRAND.pricing.digitalMonthlyUSD.toFixed(2)} USD mensuales</strong> (sin costos de instalación ocultos y comisión en red digital del{" "}
        <strong className="text-emerald-400">5% que baja a 3% permanente</strong>; tus ventas de mostrador offline son 100% libres).
      </p>
      <div className="inline-block bg-black/80 border-2 border-amber-500/70 rounded-2xl px-5 py-3 shadow-[0_0_25px_rgba(245,158,11,0.2)]">
        <p className="text-amber-300 font-mono text-sm sm:text-lg font-bold">
          CUPOS DISPONIBLES DE LANZAMIENTO:{" "}
          <span className="text-2xl sm:text-3xl text-white ml-1.5 font-black">{remainingNodes}</span>
        </p>
      </div>
    </div>
  );
};
