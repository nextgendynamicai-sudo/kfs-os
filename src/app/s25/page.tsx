"use client";

import React, { useEffect } from "react";

export default function S25UltraOfflinePage() {
  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("kfs_demo_session", "true");
      } catch {}
      window.location.replace("/?demo=true&view=client");
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 font-sans">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs font-bold text-violet-200">
          Abriendo Vista Previa Comercial Axis Nitro...
        </span>
      </div>
    </div>
  );
}
