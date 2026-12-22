import { KFS_BRAND } from "../config/brandConfig";
import React, { useState, useEffect } from "react";
import { DollarSign, Zap, Gift, CircleDollarSign } from "lucide-react";
import { HolographicFlipCard } from "./rewards/HolographicFlipCard";

interface UniversalWalletWidgetProps {
  currentUser: any;
  formatUSD: (val: number) => string;
  children?: React.ReactNode;
}

import { useKFS } from "../context/KFSContext";

export function UniversalWalletWidget({ currentUser, formatUSD, children }: UniversalWalletWidgetProps) {
  const { rates } = (useKFS() || {}) as any;
  const bcvUsd = rates?.USD || 745.64;
  const [timeLeftStr, setTimeLeftStr] = useState<string>("");
  const [isExpired, setIsExpired] = useState<boolean>(false);

  const realBalance = currentUser?.walletBalanceUSD ?? currentUser?.real_balance ?? 0;
  const kPointCashBalance = currentUser?.k_point_cash_balance ?? 0;
  const kPointsBalance = currentUser?.k_points_balance ?? currentUser?.kfsPoints ?? 0;
  const kPointBonusBalance = currentUser?.k_point_bonus_balance ?? 0;
  
  const expiry = currentUser?.k_points_expiry;
  const bonusExpiry = currentUser?.k_point_bonus_expiry;

  useEffect(() => {
    if (!expiry || kPointsBalance <= 0) {
      setTimeLeftStr("");
      setIsExpired(false);
      return;
    }

    const timer = setInterval(() => {
      const now = Date.now();
      const expiryTime = new Date(expiry).getTime();
      const diff = expiryTime - now;

      if (diff <= 0) {
        setTimeLeftStr("Expirado");
        setIsExpired(true);
        clearInterval(timer);
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeftStr(`${hours}h ${minutes}m ${seconds}s`);
        setIsExpired(false);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [expiry, kPointsBalance]);

  const isB2C = currentUser?.role === "customer" || currentUser?.role === "b2c" || !currentUser?.role;

  return (
    <div className="bg-white border border-[#3B82F6]/25 rounded-[2.5rem] p-6 md:p-8 shadow-[0_15px_50px_rgba(10,17,40,0.4)] text-violet-950 relative overflow-hidden space-y-6 animate-fade-in">
      {/* Background Decorative Rings */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-[#3B82F6]/5 rounded-full blur-[80px] -z-10 pointer-events-none"></div>
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-violet-500/5 rounded-full blur-[100px] -z-10 pointer-events-none"></div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-[#3B82F6] flex items-center gap-1.5 mb-2">
            <Zap size={10} className="text-[#3B82F6] animate-pulse" /> {KFS_BRAND.productAcronym} Universal Wallet
          </span>
          <h2 className="text-2xl font-black tracking-tight text-slate-900">Mi Billetera</h2>
          <p className="text-xs text-slate-500 mt-1">Gestión centralizada de activos Fiat y Cripto.</p>
        </div>

        <div className="flex items-center gap-2">
          {isB2C ? (
            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full flex items-center gap-1.5">
              🛡️ Circuito Cerrado SUDEBAN (B2C)
            </span>
          ) : (
            <span className="text-[10px] font-black uppercase tracking-widest text-violet-700 bg-violet-50 border border-violet-200 px-3 py-1.5 rounded-full flex items-center gap-1.5">
              💼 Canal Comercial B2B (Liquidación Activa)
            </span>
          )}
        </div>
      </div>

      {/* 3D Interactive VIP Holographic Card for Consumers */}
      {isB2C && (
        <div className="max-w-md mx-auto my-3">
          <HolographicFlipCard
            customerName={currentUser?.name || currentUser?.company || "CLIENTE VIP"}
            memberId={currentUser?.phone || "AXIS-7749-9210"}
            kPointsBalance={kPointsBalance}
            cashbackTier="VIP NITRO PASS"
          />
        </div>
      )}

      {/* Balances Display - Clean 2x2 Responsive Grid (fits max-w-3xl / max-w-4xl without clipping) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        
        {/* Saldo Disponible (USD & Bs. BCV) */}
        <div className="bg-violet-50 border border-violet-100 rounded-2xl p-4 sm:p-5 flex flex-col justify-between hover:border-emerald-500/20 transition-all overflow-hidden">
          <div className="flex justify-between items-start gap-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1 leading-tight min-w-0">
              <DollarSign size={10} className="text-emerald-500 shrink-0" /> <span>Saldo Disponible (USD)</span>
            </p>
            <div className="w-7 h-7 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 text-xs font-bold shrink-0">
              $
            </div>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black tracking-tight text-violet-950">{formatUSD(realBalance)}</p>
            <p className="text-xs font-bold text-emerald-600 mt-1">
              ≈ Bs. {(realBalance * bcvUsd).toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-[9px] font-normal text-slate-400">(Tasa BCV)</span>
            </p>
          </div>
        </div>

        {/* Axis Cash (Dinero Pro) */}
        <div className="bg-violet-50 border border-violet-100 rounded-2xl p-4 sm:p-5 flex flex-col justify-between hover:border-[#3B82F6]/20 transition-all relative overflow-hidden">
          <div className="flex justify-between items-start gap-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1 leading-tight min-w-0">
              <CircleDollarSign size={10} className="text-[#3B82F6] shrink-0" /> <span>Saldo Axis Cash</span>
            </p>
            <div className="w-7 h-7 rounded-full bg-[#3B82F6]/10 flex items-center justify-center text-[#3B82F6] text-xs font-bold shrink-0">
              AC
            </div>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black tracking-tight text-violet-950">{kPointCashBalance.toLocaleString()}</p>
            <p className="text-[9px] text-slate-500 mt-1">Saldo para compras y transferencias P2P.</p>
          </div>
        </div>

        {/* Axis Points */}
        <div className="bg-violet-50 border border-violet-100 rounded-2xl p-4 sm:p-5 flex flex-col justify-between hover:border-[#8B5CF6]/20 transition-all overflow-hidden">
          <div className="flex justify-between items-start gap-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1 leading-tight min-w-0">
              <Gift size={10} className="text-[#8B5CF6] shrink-0" /> <span>Puntos Acumulados</span>
            </p>
            <div className="w-7 h-7 rounded-full bg-[#8B5CF6]/10 flex items-center justify-center text-[#8B5CF6] text-[11px] font-bold shrink-0">
              AP
            </div>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black tracking-tight text-[#8B5CF6]">
              {kPointsBalance.toLocaleString()} <span className="text-xs text-[#8B5CF6]/80">Pts</span>
            </p>
            <p className="text-[9px] text-slate-500 mt-1">
              {kPointsBalance > 0 && !isExpired && timeLeftStr ? `Vence en: ${timeLeftStr}` : "Ganados por tus compras."}
            </p>
          </div>
        </div>

        {/* Axis Bonus */}
        <div className="bg-violet-50 border border-violet-100 rounded-2xl p-4 sm:p-5 flex flex-col justify-between hover:border-[#F59E0B]/20 transition-all overflow-hidden">
          <div className="flex justify-between items-start gap-2">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1 leading-tight min-w-0">
              <Zap size={10} className="text-[#F59E0B] shrink-0" /> <span>Puntos de Regalo</span>
            </p>
            <div className="w-7 h-7 rounded-full bg-[#F59E0B]/10 flex items-center justify-center text-[#F59E0B] text-[11px] font-bold shrink-0">
              AB
            </div>
          </div>
          <div className="mt-4">
            <p className="text-3xl font-black tracking-tight text-[#F59E0B]">
              {kPointBonusBalance.toLocaleString()} <span className="text-xs text-[#F59E0B]/80">AB</span>
            </p>
            <p className="text-[9px] text-slate-500 mt-1">
              Expira en 7 días. Intransferible.
            </p>
          </div>
        </div>
      </div>

      {/* Children (Actions like TopUp, Transfer, etc) */}
      {children && (
        <div className="pt-4 border-t border-slate-100">
          {children}
        </div>
      )}
    </div>
  );
}
