"use client";

import { KFS_BRAND } from "../config/brandConfig";
import React, { useState, useEffect, useCallback } from "react";
import { requestPushPermission, triggerLocalPush } from "../lib/pushNotifications";
import { useKFS } from "../context/KFSContext";
import { Sparkles, RefreshCw, AlertTriangle, TrendingUp } from "lucide-react";

interface OracleInsightCardProps {
  role?: string;
  clientId?: string;
  data?: any;
}

export const OracleInsightCard = ({ role = "owner", clientId, data }: OracleInsightCardProps) => {
  const { db, currentUser } = (useKFS() || {}) as any;
  const [insightText, setInsightText] = useState<string>("Iniciando escaneo analítico del Oráculo...");
  const [metrics, setMetrics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [pushEnabled, setPushEnabled] = useState<boolean>(false);

  const activeClientId = clientId || currentUser?.clientId || currentUser?.id;

  const fetchInsight = useCallback(async () => {
    setIsLoading(true);

    try {
      const products = db?.products || [];
      const transactions = db?.transactions || [];

      // Llamada al endpoint analítico real conectado a LLM y modelos deterministas
      const res = await fetch("/api/oracle/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientId: activeClientId,
          role,
          products,
          transactions,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.insight) {
          setInsightText(json.insight);
          setMetrics(json.metrics);
        }
      } else {
        // Fallback matemático local directo sobre db
        computeLocalInsight(products, transactions, activeClientId);
      }
    } catch (err) {
      // Fallback matemático local de contingencia
      const products = db?.products || [];
      const transactions = db?.transactions || [];
      computeLocalInsight(products, transactions, activeClientId);
    } finally {
      setIsLoading(false);
    }
  }, [activeClientId, db?.products, db?.transactions, role]);

  const computeLocalInsight = (products: any[], transactions: any[], cId: string) => {
    const myProds = products.filter((p: any) => !cId || cId === "all" ? true : p.clientId === cId);
    const myTxs = transactions.filter((t: any) => !cId || cId === "all" ? true : t.clientId === cId);

    const lowStock = myProds.find((p: any) => typeof p.stock === "number" && p.stock <= 5);
    const completed = myTxs.filter((t: any) => t.status === "COMPLETED" || !t.status);
    const totalSales = completed.reduce((acc: number, t: any) => acc + (Number(t.amount || t.amountUSD) || 0), 0);
    const avgTicket = completed.length > 0 ? totalSales / completed.length : 0;

    if (lowStock) {
      const margin = (Number(lowStock.price || 0) - Number(lowStock.cost || 0)).toFixed(2);
      setInsightText(
        `🔮 Oráculo ${KFS_BRAND.productAcronym}: Alerta de Ruptura. '${lowStock.name}' tiene solo ${lowStock.stock} unidades en stock (margen unitario: $${margin} USD). Reabastece de inmediato para proteger tu flujo de caja.`
      );
    } else if (completed.length > 0) {
      setInsightText(
        `🔮 Oráculo ${KFS_BRAND.productAcronym}: Operación Saludable. Llevas ${completed.length} ventas con ticket promedio de $${avgTicket.toFixed(2)} USD y facturación de $${totalSales.toFixed(2)} USD.`
      );
    } else {
      setInsightText(
        `🔮 Oráculo ${KFS_BRAND.productAcronym}: Sistema Sincronizado. Catálogo listo con ${myProds.length} productos registrados. Registra transacciones en caja para activar predicciones de rotación en vivo.`
      );
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPushEnabled(Notification.permission === "granted");
    }
    fetchInsight();
  }, [fetchInsight]);

  const handlePushAlert = async () => {
    let granted = pushEnabled;
    if (!granted) {
      granted = await requestPushPermission();
      setPushEnabled(granted);
    }

    if (granted) {
      triggerLocalPush(`Oráculo ${KFS_BRAND.productAcronym}`, insightText);
    }
  };

  return (
    <div className="bg-gradient-to-r from-neutral-950 via-slate-900 to-black p-5 rounded-2xl border-l-4 border-amber-500 shadow-2xl mb-6 mt-6 relative z-30 overflow-hidden">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 flex-1">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center shrink-0 text-xl text-amber-400">
            {isLoading ? <RefreshCw className="animate-spin" size={20} /> : <Sparkles size={20} />}
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                IA Analítica de Negocio
              </span>
              {metrics?.criticalProductStock !== null && metrics?.criticalProductStock !== undefined && (
                <span className="text-[10px] font-bold text-rose-400 flex items-center gap-1">
                  <AlertTriangle size={12} /> Stock Crítico Detectado
                </span>
              )}
            </div>

            <p className="text-slate-100 text-xs sm:text-sm font-medium leading-relaxed font-mono">
              {insightText}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end md:self-center shrink-0">
          <button
            onClick={fetchInsight}
            disabled={isLoading}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700"
            title="Actualizar análisis en tiempo real"
          >
            <RefreshCw size={14} className={isLoading ? "animate-spin text-amber-400" : ""} />
          </button>

          <button
            onClick={handlePushAlert}
            className="bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-xl px-3 py-2 text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <span>{pushEnabled ? "🔔 Push Activo" : "🔔 Notificar"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
