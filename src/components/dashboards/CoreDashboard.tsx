"use client";

import { KFS_BRAND } from "../../config/brandConfig";
import { Toast } from "../Toast";
import { CvViewerModal } from "../CvViewerModal";
import { SMSConciliatorSimulator } from "../SMSConciliatorSimulator";
import { KFSFinancialSplitCalculator } from "../KFSFinancialSplitCalculator";
import { FiscalPrinterSetupWidget } from "../FiscalPrinterSetupWidget";
import { KFSIoTEdgeConsole } from "../KFSIoTEdgeConsole";
import { KreatekLogo } from "../KreatekLogo";
import { Navbar } from "../Navbar";
import { RegisterClientForm } from "../RegisterClientForm";
import { RegisterPromotoraForm } from "../RegisterPromotoraForm";
import { RegisterCustomerForm } from "../RegisterCustomerForm";
import { RegisterRiderForm } from "../RegisterRiderForm";
import { RecruitmentWidget } from "../RecruitmentWidget";
import { ScannerView } from "../ScannerView";
import { SystemBackupRestoreModal } from "../SystemBackupRestoreModal";
import { CURRENT_WIPE_VERSION, initialDB } from "../../config/initialDB";
import { setIndexedDBValue } from "../../lib/indexedDB";

import React, { useState, useEffect, useRef, useMemo } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Camera, Upload, ShoppingCart, TrendingUp, Users, DollarSign,
  LogOut, Shield, Package, Activity, Search, QrCode, Lock,
  ChevronRight, CheckCircle, CreditCard, Bell, X, Info,
  Store, Star, ChevronLeft, Clock, UserCheck, Palette, RefreshCw, Send,
  Zap, BookOpen, Printer, Smartphone, Settings, DownloadCloud, Terminal, Truck,
  Briefcase, FileText, Award, Check, ArrowUpRight, ArrowRight, WifiOff, Gift, MapPin, UserPlus, LogIn, Eye, Database, Trash2, Sparkles, Tag, Building2
} from "lucide-react";
import { useKFS } from "../../context/KFSContext";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { CheckoutModal } from "../CheckoutModal";
import { TopUpModal } from "../TopUpModal";
import { PayoutModal } from "../PayoutModal";
import { ReceiptModal } from "../ReceiptModal";
import { UniversalWalletWidget } from "../UniversalWalletWidget";
import { ProfileAvatarEditor } from "../ProfileAvatarEditor";

import { FlowExpressCatalog } from "../FlowExpressCatalog";
import { B2BSelfOnboarding } from "../B2BSelfOnboarding";
import { ReferralLinksWidget } from "../ReferralLinksWidget";
import { KPointsIssuerWidget } from "../KPointsIssuerWidget";
import { useP2PTransfer } from "../../hooks/useP2PTransfer";
import { compressImage, readAsBase64, playPremiumChime, playSyncChime, playCashDrawerSound, playScannerBeep, getStoreCoords, getCustomerCoords } from "../../lib/utils";
import { AnimatedCounter } from "../AnimatedCounter";
import { AppEnforcer } from "../AppEnforcer";
import { PioneerOfferBanner } from "../PioneerOfferBanner";
import { OracleControlSlider } from "../OracleControlSlider";
import { OracleInsightCard } from "../OracleInsightCard";
import { PushCommandCenter } from "../PushCommandCenter";
import { supabase } from "../../context/supabase";
import { motion, AnimatePresence } from "framer-motion";
import dynamic from 'next/dynamic';

const LiveMap = dynamic(() => import("../LiveMap"), { ssr: false });
const DatabaseManagerWidget = dynamic(() => import("../DatabaseManagerWidget").then(m => m.DatabaseManagerWidget), { ssr: false });
const AxisNitroPOS = dynamic(() => import("../AxisNitroPOS").then(m => m.AxisNitroPOS), { ssr: false });
const SalesLandingWidget = dynamic(() => import("../SalesLandingWidget").then(m => m.SalesLandingWidget), { ssr: false });
const StorefrontCustomizer = dynamic(() => import("../StorefrontCustomizer").then(m => m.StorefrontCustomizer), { ssr: false });
const OnboardingWizard = dynamic(() => import("../OnboardingWizard").then(m => m.OnboardingWizard), { ssr: false });
const ArchitectRewardsManager = dynamic(() => import("../rewards/ArchitectRewardsManager").then(m => m.ArchitectRewardsManager), { ssr: false });
const MultiTenantManager = dynamic(() => import("../MultiTenantManager").then(m => m.MultiTenantManager), { ssr: false });
const LiveDemoPitchManager = dynamic(() => import("../LiveDemoPitchManager").then(m => m.LiveDemoPitchManager), { ssr: false });

// Theme and Global Constants
const KREATEK_COLORS = {
  navy: "violet-900",
  bronze: "violet-600",
  white: "#F8F9FA"
};

// ==========================================
// UTILITIES
// ==========================================


// ==========================================
// BUSINESS ECOSYSTEM SUBCOMPONENTS
// ==========================================



// ==========================================
// SUBCOMPONENTS (DEFINED OUTSIDE PARENT TO PREVENT UNMOUNT RESETS)
// ==========================================

// Toast Component

export const CoreDashboard = ({ db, setDb, approvePromotora, rejectPromotora, settlePromotoraEarnings, showToast, formatUSD, formatEUR, currentUser, logout, approveSubscription, setView }: any) => {
  const { impersonateClient, registerClient, registerPromotora, assignPromotoraToClient, addGlobalProduct, sendNotification, replyTicket, closeTicket, blockClient, releaseClient, deleteClient, deleteCustomer, deletePromotora, deleteVendedor, deleteRider, approveUnlock, rejectUnlock, approveCandidateRegistration, rejectCandidateRegistration, toggleCandidateBacking, approveRider, rejectRider, assignRiderToBusiness, removeRiderFromBusiness, validateTopUp, rates, updateBcvRates, transferKFSPoints, updateStoreSettings, createCoupon, deleteCoupon, toggleCouponActive, dispatchOrder, isSupabaseConfigured } = useKFS() as any;
  const [searchPromotora, setSearchPromotora] = useState("");
  const [searchClient, setSearchClient] = useState("");
  const [searchVendedor, setSearchVendedor] = useState("");
  const [viewingCandidateCv, setViewingCandidateCv] = useState<any | null>(null);
  const [viewingKycPhoto, setViewingKycPhoto] = useState<string | null>(null);
  const [viewingProofMedia, setViewingProofMedia] = useState<{ src: string; title: string } | null>(null);
  const [selectedRidersForDispatch, setSelectedRidersForDispatch] = useState<Record<string, string>>({});

  const openMediaViewer = (mediaSrc: string, title: string = "Capture de Pantalla") => {
    if (!mediaSrc) return;

    if (mediaSrc.startsWith("data:application/pdf") || mediaSrc.toLowerCase().endsWith(".pdf")) {
      try {
        if (mediaSrc.startsWith("data:")) {
          const parts = mediaSrc.split(",");
          const byteString = atob(parts[1]);
          const mimeString = parts[0].split(":")[1].split(";")[0];
          const ab = new ArrayBuffer(byteString.length);
          const ia = new Uint8Array(ab);
          for (let i = 0; i < byteString.length; i++) {
            ia[i] = byteString.charCodeAt(i);
          }
          const blob = new Blob([ab], { type: mimeString });
          const blobUrl = URL.createObjectURL(blob);
          window.open(blobUrl, "_blank");
          return;
        }
      } catch (e) {
        console.error("Error creating Blob for PDF viewer", e);
      }
      window.open(mediaSrc, "_blank");
      return;
    }

    setViewingProofMedia({ src: mediaSrc, title });
  };

  const [activeTab, setActiveTab] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const qTab = params.get("tab");
      if (qTab) return qTab;
      const parts = window.location.pathname.replace(/^\/+|\/+$/g, "").split("/");
      if ((parts[0] === "arquitecto" || parts[0] === "core") && parts[1]) {
        if (parts[1] === "db" || parts[1] === "database") return "db_manager";
        return parts[1];
      }
    }
    return "panel";
  }); // panel | red | soporte | auditoria | db_manager | vista_dios | multi_tenant
  const [exploreSubTab, setExploreSubTab] = useState<"descubrir" | "actividades">("descubrir");
  const [showCoreNotifDrawer, setShowCoreNotifDrawer] = useState(false);
  const [showLiveDemoPitch, setShowLiveDemoPitch] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  const [newMemberPass, setNewMemberPass] = useState("");
  const [newMemberPermissions, setNewMemberPermissions] = useState<string[]>([]);
  const [notifTarget, setNotifTarget] = useState("all");
  const [notifTitle, setNotifTitle] = useState("");
  const [notifMsg, setNotifMsg] = useState("");
  const [notifDestType, setNotifDestType] = useState("none");
  const [notifDestVal, setNotifDestVal] = useState("");

  useEffect(() => {
    if (currentUser.isTeamMember && currentUser.permissions?.length > 0) {
      if (!currentUser.permissions.includes(activeTab)) {
        setActiveTab(currentUser.permissions[0]);
      }
    }
  }, [currentUser, activeTab]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [activeTab]);
  const pendingTopUps = db.topups?.filter((t: any) => t.status === 'pending') || [];
  const pendingCandidates = db.candidates?.filter((c: any) => c.status === 'pending') || [];
  const pendingRiders = db.riders?.filter((r: any) => r.status === 'pending') || [];

  const handleWipeDatabase = async () => {
    const confirmation = prompt("🚨 ATENCIÓN REGLA 1 (INMUNE): Esta acción reinicializará la base de datos al estado base oficial. Para autorizar esta operación, escribe exactamente 'RESET-CONFIRMAR':");
    if (confirmation !== "RESET-CONFIRMAR") {
      showToast("Operación cancelada. La integridad de datos de producción está protegida.", "info");
      return;
    }

    const cleared = {
      promotoras: [],
      clients: [initialDB.clients[0]], // Garantizar que la cuenta oficial de soporte y tienda core persisten siempre
      vendedores: [],
      products: [...initialDB.products], // Preservar catálogo digital base
      transactions: [],
      orders: [],
      expenses: [],
      crm: [],
      vales: [],
      posTerminals: [],
      zReports: [],
      buyers: [],
      customers: [],
      kreatekCore: {
        totalTransactions: 0,
        earningsEUR: 0,
        netEarningsEUR: 0,
        adBudgetEUR: 0,
        wipeVersion: CURRENT_WIPE_VERSION,
        team: initialDB.kreatekCore.team || []
      },
      ghostLogs: [],
      notifications: [...initialDB.notifications],
      auditLogs: [],
      supportTickets: [],
      candidates: [],
      unlockedContacts: [],
      riders: [],
      topups: [],
      coupons: []
    };
    setDb(cleared);
    try {
      localStorage.setItem("kfs_os_db_prod", JSON.stringify(cleared));
      await setIndexedDBValue("kfs_os_db_prod", cleared);
    } catch (_) {}

    if (isSupabaseConfigured) {
      try {
        const { supabase } = await import("../../context/supabase");
        const syncId = "kfs-general-db-prod";
        const { error } = await supabase.from("kfs_store_states").upsert({
          id: syncId,
          db_state: cleared,
          updated_at: new Date().toISOString()
        });
        if (error) throw error;
        showToast("Estado reinicializado con baseline oficial en Supabase y local.", "success");
      } catch (err) {
        showToast("Error al sincronizar con Supabase", "error");
      }
    } else {
      showToast("Base de datos local reinicializada con baseline oficial.", "success");
    }
  };

  // ── Customizing state for Arquitecto ──────────────────────────────────────
  const [customizingClient, setCustomizingClient] = useState<any>(null);

  const [coreConfirmModal, setCoreConfirmModal] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  // Feature 1: Clear all demo records
  const handleClearDemos = () => {
    setCoreConfirmModal({
      title: '¿Eliminar registros de demo?',
      message: 'Se eliminarán únicamente las cuentas de demostración temporales (con ID demo). Los comercios y datos reales permanecerán intactos.',
      confirmLabel: 'Eliminar Demos',
      onConfirm: () => {
        setDb((prev: any) => ({
          ...prev,
          clients:    prev.clients.filter((c: any)    => !String(c.id).includes('demo')),
          promotoras: prev.promotoras.filter((p: any) => !String(p.id).includes('demo')),
          vendedores: prev.vendedores.filter((v: any) => !String(v.id).includes('demo')),
          customers:  prev.customers.filter((c: any)  => !String(c.id).includes('demo')),
        }));
        showToast('✅ Demos eliminados correctamente.', 'success');
      }
    });
  };

  // Feature 5: Inject KFS Points to any user
  const handleInjectPoints = (collection: string, userId: string, userName: string) => {
    setInjectPointsModal({ collection, userId, userName, amount: '500' });
  };

  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [injectPointsModal, setInjectPointsModal] = useState<{ collection: string; userId: string; userName: string; amount: string } | null>(null);

  const clearClientDebt = (clientId: string) => {
    setCoreConfirmModal({
      title: '¿Condenar/Eliminar deuda de cobranza?',
      message: 'El saldo pendiente de comisiones de este comercio quedará en $0.00 USD.',
      confirmLabel: 'Eliminar Deuda',
      onConfirm: () => {
        setDb((prev: any) => ({
          ...prev,
          clients: prev.clients.map((c: any) => c.id === clientId ? { ...c, kfsFeesOwedUSD: 0 } : c)
        }));
        showToast("Deuda eliminada del registro.", "success");
      }
    });
  };

  // Assign Promotora State
  const [targetClientId, setTargetClientId] = useState("");
  const [targetPromotoraId, setTargetPromotoraId] = useState("");

  // Assign Rider to Business State
  const [assignRiderModal, setAssignRiderModal] = useState<{ riderId: string; riderName: string } | null>(null);
  const [assignRiderBusinessId, setAssignRiderBusinessId] = useState("");

  // Global Product State
  const [globalProdName, setGlobalProdName] = useState("");
  const [globalProdPrice, setGlobalProdPrice] = useState("");
  const [globalProdCategory, setGlobalProdCategory] = useState("");

  useEffect(() => {
    const handleGlobalSale = (e: any) => {
      showToast(`⚡ {KFS_BRAND.productAcronym} Network: Venta reportada de ${e.detail.name} por ${formatUSD(e.detail.priceUSD)}`, "success");
    };
    const handlePaymentAlert = (e: any) => {
      showToast(`🔔 ALERTA DE PAGO: ${e.detail.company} reportó transferencia por ${formatUSD(e.detail.amount)}`, "success");
    };
    window.addEventListener("kfs-purchase", handleGlobalSale);
    window.addEventListener("kfs-payment-alert", handlePaymentAlert);
    return () => {
      window.removeEventListener("kfs-purchase", handleGlobalSale);
      window.removeEventListener("kfs-payment-alert", handlePaymentAlert);
    };
  }, [showToast, formatUSD]);

  const totalDueños = useMemo(() => db.clients?.length || 0, [db.clients]);
  const totalPromotoras = useMemo(() => db.promotoras?.length || 0, [db.promotoras]);
  const totalSetups = useMemo(() => db.promotoras?.reduce((acc: number, p: any) => acc + (p.setups || 0), 0) || 0, [db.promotoras]);
  
  const globalSalesUSD = useMemo(() => 
    db.clients?.reduce((acc: number, c: any) => acc + (c.salesUSD || 0), 0) || 0,
  [db.clients]);
  
  const globalDebtUSD = useMemo(() => 
    db.clients?.reduce((acc: number, c: any) => acc + (c.kfsFeesOwedUSD || 0), 0) || 0,
  [db.clients]);
  
  const totalKPoints = useMemo(() => 
    db.customers?.reduce((acc: number, c: any) => acc + (c.kPoints || 0), 0) || 0,
  [db.customers]);
  
  const usdFloat = useMemo(() => 
    db.customers?.reduce((acc: number, c: any) => acc + (c.walletUSD || 0), 0) || 0,
  [db.customers]);

  const chartData = useMemo(() => db.transactions?.map((t: any, index: number) => ({
    name: `TX-${index + 1}`,
    kreatekFee: t.kreatekFeeEUR || 0
  })).slice(-15) || [], [db.transactions]);

  return (
    <div className="min-h-screen bg-slate-950 pb-28 font-sans text-white relative overflow-hidden">
      {/* Soft background glow circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div className="bg-slate-900/60 backdrop-blur-xl border-b border-violet-500/20 pt-6 pb-8 px-6 text-white relative z-10 shadow-2xl">
        <div className="flex justify-between items-center mb-6 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <span className="bg-violet-900/50 border border-violet-500/30 p-2.5 rounded-2xl text-violet-300 shadow-lg"><Shield size={20} /></span>
            <h1 className="font-black text-xl tracking-tight bg-gradient-to-r from-violet-200 via-white to-indigo-200 bg-clip-text text-transparent">{KFS_BRAND.productAcronym} OS (Arquitecto)</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowLiveDemoPitch(true)}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 hover:from-emerald-300 hover:to-teal-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-emerald-400/20 cursor-pointer transition-all hover:scale-105 border border-emerald-300"
              title="Modo Demostración en Vivo & Activación de Negocio"
            >
              <Sparkles size={16} className="fill-slate-950 text-slate-950 animate-pulse" />
              <span className="hidden sm:inline">Demostración en Vivo</span>
              <span className="sm:hidden">Demo</span>
            </button>
            <button
              onClick={() => setShowBackupModal(true)}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-emerald-950/40 cursor-pointer transition-all hover:scale-105 border border-emerald-400/30"
              title="Bóveda de Respaldo Inmune y Restauración Segura (Regla 1)"
            >
              <Database size={16} className="text-emerald-300" />
              <span className="hidden sm:inline">Bóveda & Respaldo</span>
              <span className="sm:hidden">Respaldo</span>
            </button>
            <button
              onClick={() => { window.location.href = "/rewards"; }}
              className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-amber-400/20 cursor-pointer transition-all hover:scale-105 border border-amber-300"
              title="Abrir la App PWA de Recompensas Axis Nitro Points"
            >
              <Zap size={16} className="fill-slate-950 text-slate-950 animate-bounce" />
              <span className="hidden sm:inline">Ver App de Recompensas PWA</span>
              <span className="sm:hidden">App PWA</span>
            </button>
            <button onClick={logout} className="p-2.5 bg-white/10 hover:bg-red-500/20 border border-white/10 rounded-2xl text-slate-300 hover:text-red-400 transition-all cursor-pointer">
              <LogOut size={18} />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-violet-950/60 border border-violet-500/30 rounded-full flex items-center justify-center text-violet-300 font-black text-2xl flex-shrink-0 relative z-20 shadow-xl overflow-hidden">
              <ProfileAvatarEditor currentUser={currentUser} />
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-black tracking-tight truncate text-white">Control Matriz {KFS_BRAND.productAcronym}</h2>
              <p className="text-violet-300 font-mono text-xs mt-1 bg-violet-900/50 inline-block px-3 py-1 rounded-xl border border-violet-500/30 shadow-inner">Vista de Dios • Arquitectura de Red</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4 md:p-8 max-w-7xl mx-auto relative z-20 flex flex-col gap-8 animate-fade-in">
        {activeTab === "panel" && (
          <div className="space-y-8 flex flex-col">
            
            {/* EXPLORE NAVIGATION GRID (LIKE APP SCREENSHOT) */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-2xl tracking-tight text-white">Explorar</h3>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setShowCoreNotifDrawer(true)}
                    className="relative p-2.5 rounded-xl bg-slate-900/80 border border-violet-500/30 text-amber-400 hover:text-white transition-all cursor-pointer"
                    title="Ver centro de notificaciones"
                  >
                    <Bell size={20} className={(db.notifications || []).length > 0 ? "animate-pulse" : ""} />
                    {(db.notifications || []).length > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-amber-500 text-[9px] font-black text-slate-950 shadow-md">
                        {(db.notifications || []).length}
                      </span>
                    )}
                  </button>
                </div>
              </div>
              
              <div className="flex gap-6 border-b border-white/10 mb-6 pb-2">
                <button
                  onClick={() => setExploreSubTab('descubrir')}
                  className={`font-bold text-[10px] tracking-widest uppercase cursor-pointer pb-2 -mb-[9px] transition-all border-none bg-transparent ${
                    exploreSubTab === 'descubrir'
                      ? 'text-pink-500 border-b-2 border-pink-500 font-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Descubrir
                </button>
                <button
                  onClick={() => setExploreSubTab('actividades')}
                  className={`font-bold text-[10px] tracking-widest uppercase cursor-pointer pb-2 -mb-[9px] transition-all border-none bg-transparent ${
                    exploreSubTab === 'actividades'
                      ? 'text-pink-500 border-b-2 border-pink-500 font-black'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Actividades
                </button>
              </div>

              {exploreSubTab === 'descubrir' && (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 auto-rows-[140px]">
                  {/* Card 0: Wide Banner - Demostración en Vivo & Activación */}
                  <button 
                    onClick={() => setShowLiveDemoPitch(true)} 
                    className="col-span-2 md:col-span-3 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-600 rounded-[2rem] p-5 text-left relative overflow-hidden shadow-xl border-none hover:scale-[1.01] transition-transform cursor-pointer group"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Sparkles size={26} className="text-white animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-950 bg-white/90 px-2.5 py-0.5 rounded-full shadow-sm">
                          Motor de Venta & Cierre
                        </span>
                      </div>
                      <span className="text-white/80 text-xs font-black group-hover:translate-x-1 transition-transform flex items-center gap-1">
                        Abrir Demo <ArrowRight size={14} />
                      </span>
                    </div>
                    <div>
                      <h4 className="text-white font-black text-xl">Demostración en Vivo & Activación</h4>
                      <p className="text-white/90 text-xs font-semibold mt-0.5">Configura una tienda frente al prospecto y activa su cuenta oficial con su modelo de cobro en 1 clic.</p>
                    </div>
                  </button>
                  {/* Card 1: Wide */}
                  <button onClick={() => setActiveTab('sales_landing')} className="col-span-2 bg-gradient-to-br from-rose-400 to-orange-400 rounded-[2rem] p-5 text-left relative overflow-hidden shadow-lg border-none hover:scale-[1.02] transition-transform cursor-pointer">
                    <Sparkles size={32} className="text-white mb-2" strokeWidth={1.5} />
                    <div className="absolute bottom-5 left-5">
                      <h4 className="text-white font-black text-lg">Presentación</h4>
                      <p className="text-white/70 text-[10px] uppercase tracking-widest font-bold">Landing Comercial</p>
                    </div>
                  </button>

                  {/* Card 2: Square */}
                  <button onClick={() => setActiveTab('red')} className="bg-gradient-to-br from-fuchsia-500 to-purple-600 rounded-[2rem] p-5 text-left relative overflow-hidden shadow-lg border-none hover:scale-[1.02] transition-transform cursor-pointer">
                    <Store size={32} className="text-white mb-2" strokeWidth={1.5} />
                    <div className="absolute bottom-5 left-5">
                      <h4 className="text-white font-black text-lg">Red {KFS_BRAND.productAcronym}</h4>
                      <p className="text-white/70 text-[10px] uppercase tracking-widest font-bold">Comercios</p>
                    </div>
                  </button>

                  {/* Card 3: Tall (row-span-2) */}
                  <button onClick={() => setActiveTab('soporte')} className="row-span-2 bg-gradient-to-br from-violet-500 to-indigo-600 rounded-[2rem] p-5 text-left relative overflow-hidden shadow-lg border-none hover:scale-[1.02] transition-transform cursor-pointer">
                    <Bell size={32} className="text-white mb-2" strokeWidth={1.5} />
                    <div className="absolute bottom-5 left-5">
                      <h4 className="text-white font-black text-lg">Soporte</h4>
                      <p className="text-white/70 text-[10px] uppercase tracking-widest font-bold">Tickets & Ayuda</p>
                    </div>
                  </button>

                  {/* Card 4: Tall (row-span-2) */}
                  <button onClick={() => setActiveTab('vista_dios')} className="row-span-2 bg-gradient-to-br from-indigo-400 to-blue-500 rounded-[2rem] p-5 text-left relative overflow-hidden shadow-lg border-none hover:scale-[1.02] transition-transform cursor-pointer">
                    <Eye size={32} className="text-white mb-2" strokeWidth={1.5} />
                    <div className="absolute bottom-5 left-5">
                      <h4 className="text-white font-black text-lg">Vista Dios</h4>
                      <p className="text-white/70 text-[10px] uppercase tracking-widest font-bold">Control Total</p>
                    </div>
                  </button>

                  {/* Card 5: Square */}
                  <button onClick={() => setActiveTab('kyc')} className="bg-gradient-to-br from-blue-400 to-cyan-500 rounded-[2rem] p-5 text-left relative overflow-hidden shadow-lg border-none hover:scale-[1.02] transition-transform cursor-pointer">
                    <FileText size={32} className="text-white mb-2" strokeWidth={1.5} />
                    <div className="absolute bottom-5 left-5">
                      <h4 className="text-white font-black text-lg">Bóveda KYC</h4>
                      <p className="text-white/70 text-[10px] uppercase tracking-widest font-bold">Documentos</p>
                    </div>
                  </button>
                  
                  {/* Card 6: Square */}
                  <button onClick={() => setActiveTab('tienda_oficial')} className="bg-gradient-to-br from-emerald-400 to-teal-500 rounded-[2rem] p-5 text-left relative overflow-hidden shadow-lg border-none hover:scale-[1.02] transition-transform cursor-pointer">
                    <Tag size={32} className="text-white mb-2" strokeWidth={1.5} />
                    <div className="absolute bottom-5 left-5">
                      <h4 className="text-white font-black text-lg">Tienda Oficial</h4>
                      <p className="text-white/70 text-[10px] uppercase tracking-widest font-bold">Marketplace</p>
                    </div>
                  </button>

                  {/* Card 7: Wide */}
                  <button onClick={() => setActiveTab('descargas_apk')} className="col-span-2 bg-gradient-to-br from-slate-700 to-slate-900 rounded-[2rem] p-5 text-left relative overflow-hidden shadow-lg border-none hover:scale-[1.02] transition-transform cursor-pointer">
                    <Smartphone size={32} className="text-white mb-2" strokeWidth={1.5} />
                    <div className="absolute bottom-5 left-5">
                      <h4 className="text-white font-black text-lg">Descarga APK</h4>
                      <p className="text-white/70 text-[10px] uppercase tracking-widest font-bold">Instaladores</p>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* PDF Presentation Banner */}
            <div className="bg-gradient-to-r from-violet-900 to-indigo-900 rounded-[2rem] p-6 text-white shadow-xl shadow-indigo-950/20 border border-indigo-500/30 flex flex-col md:flex-row justify-between items-center gap-4 animate-fade-in">
              <div>
                <h3 className="font-black text-lg text-white">Presentación Ejecutiva KAN CGOS</h3>
                <p className="text-indigo-200 text-xs mt-1">Descarga el PDF maestro de la presentación comercial listo para editar o compartir.</p>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => setView("landing")} 
                  className="bg-violet-500 hover:bg-violet-600 text-white px-6 py-3 rounded-xl font-black text-xs hover:scale-105 transition-all cursor-pointer shadow-lg shadow-violet-500/20 flex items-center gap-2 border-none"
                >
                  <Star size={16} /> Ver Landing de Ventas
                </button>
                <a 
                  href="/presentacion_kan_cgos.pdf" 
                  download="presentacion_kan_cgos.pdf" 
                  className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-xl font-black text-xs hover:scale-105 transition-all cursor-pointer shadow-lg shadow-emerald-500/20 flex items-center gap-2 no-underline"
                >
                  <FileText size={16} /> Descargar PDF
                </a>
              </div>
            </div>

            <ReferralLinksWidget userId={currentUser.id} showToast={showToast} />

            {exploreSubTab === 'actividades' && (
              /* Centro de Mando Telemétrico en Vivo (Control Directo del Ecosistema) */
              <div className="bg-slate-900 border border-violet-500/30 rounded-[2.5rem] p-6 sm:p-8 shadow-2xl text-white relative overflow-hidden animate-fade-in">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 pb-6 border-b border-white/10">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                    <h3 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
                      <Activity className="text-emerald-400" size={22} />
                      Centro de Mando Telemétrico KAN CGOS
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 font-bold mt-1">Sincronización en tiempo real con Supabase • Tasa Oficial BCV: <strong className="text-emerald-400 font-mono">Bs. {rates?.USD ? rates.USD.toFixed(2) : "745.64"} / USD</strong></p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button 
                    onClick={() => {
                      showToast("Sincronizando todo el ecosistema con Supabase...", "success");
                      window.location.reload();
                    }}
                    className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-black text-xs transition-all shadow-lg shadow-violet-600/30 border-none cursor-pointer flex items-center gap-1.5"
                  >
                    <RefreshCw size={14} className="animate-spin" /> Sincronizar Nube
                  </button>
                  <button 
                    onClick={() => setActiveTab("multi_tenant")}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center gap-1.5 ${
                      (activeTab as any) === "multi_tenant"
                        ? "bg-indigo-600 text-white border-indigo-500 font-black shadow-lg shadow-indigo-600/30"
                        : "bg-slate-800 hover:bg-slate-700 text-white border-slate-700"
                    }`}
                  >
                    <Building2 size={14} className="text-indigo-400" /> Hub Multi-Tenant
                  </button>
                  <button 
                    onClick={() => setActiveTab("rewards")}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer flex items-center gap-1.5 ${
                      (activeTab as any) === "rewards"
                        ? "bg-amber-500 text-slate-950 border-amber-400 font-black shadow-lg shadow-amber-500/20"
                        : "bg-slate-800 hover:bg-slate-700 text-white border-slate-700"
                    }`}
                  >
                    <Zap size={14} className="fill-amber-400 text-amber-400" /> Recompensas Nitro
                  </button>
                  <button 
                    onClick={() => setActiveTab("db_manager")}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all border border-slate-700 cursor-pointer flex items-center gap-1.5"
                  >
                    <Database size={14} /> Gestor de BD
                  </button>
                </div>
              </div>

              {/* Grid 3 Columns: Solicitudes Pendientes, Actividad Reciente y Accesos Directos */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Panel 1: Solicitudes de Promotoras Pendientes */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                        <Users size={14} className="text-violet-400" /> Promotoras por Aprobar
                      </h4>
                      <span className="text-[10px] font-black bg-violet-500/20 text-violet-300 px-2 py-0.5 rounded-full border border-violet-500/30">
                        {(db.promotoras || []).filter((p: any) => p.status === 'pending').length} pendientes
                      </span>
                    </div>

                    {(db.promotoras || []).filter((p: any) => p.status === 'pending').length > 0 ? (
                      <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                        {(db.promotoras || []).filter((p: any) => p.status === 'pending').map((promo: any) => (
                          <div key={promo.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex justify-between items-center">
                            <div>
                              <p className="text-xs font-bold text-white">{promo.name}</p>
                              <p className="text-[10px] text-slate-400 font-mono">{promo.email}</p>
                            </div>
                            <button 
                              onClick={() => approvePromotora(promo.id)}
                              className="bg-emerald-500 hover:bg-emerald-600 text-white px-2.5 py-1 rounded-lg text-[10px] font-black border-none cursor-pointer transition-colors"
                            >
                              ✓ Aprobar
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-6 text-center text-slate-500 text-xs font-bold bg-slate-900/50 rounded-xl border border-slate-800/50">
                        ✓ Todas las promotoras han sido aprobadas
                      </div>
                    )}
                  </div>
                </div>

                {/* Panel 2: Feed de Últimas Ventas en Tiempo Real */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
                        <TrendingUp size={14} className="text-emerald-400" /> Facturación Reciente
                      </h4>
                      <span className="text-[10px] font-mono text-emerald-400 font-bold">
                        {(db.transactions || []).length} Ventas
                      </span>
                    </div>

                    {(db.transactions || []).length > 0 ? (
                      <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                        {(db.transactions || []).slice(-3).reverse().map((tx: any, idx: number) => (
                          <div key={tx.id || idx} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex justify-between items-center">
                            <div>
                              <p className="text-xs font-bold text-white">{tx.productName || tx.description || "Venta en Caja"}</p>
                              <p className="text-[10px] text-slate-400 font-mono">{new Date(tx.timestamp || Date.now()).toLocaleTimeString()}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-black text-emerald-400">{formatUSD(tx.amountUSD || tx.amount || 0)}</p>
                              <p className="text-[10px] text-slate-400 font-mono">≈ Bs. {((tx.amountUSD || tx.amount || 0) * (rates?.USD || 745.64)).toFixed(2)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-6 text-center text-slate-500 text-xs font-bold bg-slate-900/50 rounded-xl border border-slate-800/50">
                        Esperando primeras transacciones en vivo...
                      </div>
                    )}
                  </div>
                </div>

                {/* Panel 3: Acceso Inmediato a Controles Clave */}
                <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-1.5 mb-3">
                      <Zap size={14} className="text-amber-400" /> Accesos Inmediatos
                    </h4>
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => setActiveModal("registerPromo")}
                        className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition-colors border-none cursor-pointer"
                      >
                        <Shield className="text-violet-400 mb-1" size={16} />
                        <p className="text-xs font-bold text-white block">Crear Promotora</p>
                        <p className="text-[9px] text-slate-400">Manual</p>
                      </button>

                      <button 
                        onClick={() => setActiveModal("register")}
                        className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition-colors border-none cursor-pointer"
                      >
                        <Store className="text-emerald-400 mb-1" size={16} />
                        <p className="text-xs font-bold text-white block">Crear Comercio</p>
                        <p className="text-[9px] text-slate-400">Nuevo Nodo</p>
                      </button>

                      <button 
                        onClick={() => setActiveModal("notificaciones")}
                        className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition-colors border-none cursor-pointer"
                      >
                        <Send className="text-cyan-400 mb-1" size={16} />
                        <p className="text-xs font-bold text-white block">Push Global</p>
                        <p className="text-[9px] text-slate-400">Notificar Red</p>
                      </button>

                      <button 
                        onClick={() => setView("marketplace")}
                        className="p-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-left transition-colors border-none cursor-pointer"
                      >
                        <ShoppingCart className="text-pink-400 mb-1" size={16} />
                        <p className="text-xs font-bold text-white block">Nitro Market</p>
                        <p className="text-[9px] text-slate-400">Ver Catálogo</p>
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

            <KPointsIssuerWidget db={db} transferKFSPoints={transferKFSPoints} />
            <OracleControlSlider db={db} setDb={setDb} showToast={showToast} onOpenCreateMerchantModal={() => setActiveModal("register")} />
            {/* Global Metrics Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 text-violet-950 p-6 rounded-[2rem] relative overflow-hidden flex flex-col">
                <div className="relative z-10">
                  <span className="text-violet-600 text-[10px] font-black uppercase tracking-widest mb-1 block">Nodos Globales</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <h2 className="text-4xl font-black text-violet-950">{totalDueños}</h2>
                    <span className="text-xs text-slate-500 font-bold">comercios</span>
                  </div>
                </div>
                <Activity size={80} className="absolute -right-5 -bottom-5 text-violet-100" />
              </div>
              <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 text-violet-950 p-6 rounded-[2rem] relative overflow-hidden flex flex-col">
                <div className="relative z-10">
                  <span className="text-violet-600 text-[10px] font-black uppercase tracking-widest mb-1 block">Fuerza de Ventas</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <h2 className="text-4xl font-black text-violet-950">{totalPromotoras}</h2>
                    <span className="text-xs text-slate-500 font-bold">promotoras</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-bold mt-2 block">{totalSetups} setups históricos</span>
                </div>
                <Users size={80} className="absolute -right-5 -bottom-5 text-violet-100" />
              </div>
              <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 text-violet-950 p-6 rounded-[2rem] relative overflow-hidden flex flex-col">
                <div className="relative z-10">
                  <span className="text-violet-600 text-[10px] font-black uppercase tracking-widest mb-1 block">Facturación Global</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <h2 className="text-4xl font-black text-emerald-500"><AnimatedCounter value={globalSalesUSD} format={formatUSD} /></h2>
                  </div>
                </div>
                <TrendingUp size={80} className="absolute -right-5 -bottom-5 text-violet-100" />
              </div>
              <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 text-violet-950 p-6 rounded-[2rem] relative overflow-hidden flex flex-col">
                <div className="relative z-10">
                  <span className="text-red-500 text-[10px] font-black uppercase tracking-widest mb-1 block">Deuda Total x Cobrar</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <h2 className="text-4xl font-black text-red-500"><AnimatedCounter value={globalDebtUSD} format={formatUSD} /></h2>
                  </div>
                </div>
                <Activity size={80} className="absolute -right-5 -bottom-5 text-red-50" />
              </div>
            </div>

            {/* Push Notifications Command Center */}
            <PushCommandCenter currentUser={currentUser} />

            {/* Core Approvals Panel */}
            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-6 space-y-6">
              <h3 className="font-black text-violet-950 text-xl flex items-center gap-2 border-b border-violet-100 pb-4">
                <CheckCircle size={24} className="text-violet-600" /> Aprobaciones Pendientes del {KFS_BRAND.productAcronym} Core
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Candidates */}
                <div className="space-y-4">
                  <h4 className="font-bold text-sm text-slate-500 uppercase tracking-widest flex justify-between">
                    Candidatos RRHH 
                    <span className="bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">{pendingCandidates.length}</span>
                  </h4>
                  {pendingCandidates.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No hay candidatos pendientes.</p>
                  ) : (
                    pendingCandidates.map((cand: any) => (
                      <div key={cand.id} className="bg-violet-50/50 p-4 rounded-xl shadow-sm border border-violet-100 flex flex-col gap-3 hover:border-violet-200 transition-colors">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-black text-sm text-violet-950">{cand.name}</p>
                            <p className="text-xs text-slate-500 font-mono">{cand.phone}</p>
                            <p className="text-[10px] text-slate-400 uppercase mt-1">Ref: {cand.registrationPaymentRef}</p>
                          </div>
                          <span className="bg-amber-100 text-amber-700 text-[10px] px-2 py-1 rounded-md font-bold uppercase">PAGADO $1 USD</span>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => approveCandidateRegistration(cand.id)} className="flex-1 bg-emerald-500 text-white text-xs font-black py-2 rounded-lg hover:bg-emerald-600 cursor-pointer transition-colors shadow-md border-none">
                            Aprobar Perfil
                          </button>
                          <button onClick={() => rejectCandidateRegistration(cand.id)} className="flex-1 bg-red-50 text-red-600 text-xs font-bold py-2 rounded-lg hover:bg-red-100 cursor-pointer transition-colors border border-red-200">
                            Rechazar
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Riders */}
                <div className="space-y-4">
                  <h4 className="font-bold text-sm text-slate-500 uppercase tracking-widest flex justify-between">
                    Riders (Logística)
                    <span className="bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">{pendingRiders.length}</span>
                  </h4>
                  {pendingRiders.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No hay riders pendientes.</p>
                  ) : (
                    pendingRiders.map((rider: any) => (
                      <div key={rider.id} className="bg-violet-50/50 p-4 rounded-xl shadow-sm border border-violet-100 flex flex-col gap-3 hover:border-violet-200 transition-colors">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-black text-sm text-violet-950">{rider.name}</p>
                            <p className="text-xs text-slate-500 font-mono">{rider.phone}</p>
                            <p className="text-[10px] text-slate-400 uppercase mt-1">Vehículo: {rider.vehicleType}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => approveRider(rider.id)} className="flex-1 bg-emerald-500 text-white text-xs font-black py-2 rounded-lg hover:bg-emerald-600 cursor-pointer transition-colors shadow-md border-none">
                            Aprobar Rider
                          </button>
                          <button onClick={() => rejectRider(rider.id)} className="flex-1 bg-red-50 text-red-600 text-xs font-bold py-2 rounded-lg hover:bg-red-100 cursor-pointer transition-colors border border-red-200">
                            Rechazar
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* BCV Rate Manual Update */}
            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-6 flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="font-black text-violet-950 text-lg">Tasa Oficial Banco Central</h3>
                <p className="text-xs text-slate-500">Actualización manual / forzada en el sistema</p>
              </div>
              <div className="flex items-center gap-4 w-full md:w-auto">
                <div className="flex-1 md:w-32">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Tasa USD (Bs)</label>
                  <input type="number" id="manualUsdRate" placeholder="Tasa USD" defaultValue={rates.USD} step="0.01" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold text-violet-950 focus:outline-none focus:ring-2 focus:ring-violet-400 transition-all placeholder:text-slate-400" />
                </div>
                <div className="flex-1 md:w-32">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Tasa EUR (Bs)</label>
                  <input type="number" id="manualEurRate" placeholder="Tasa EUR" defaultValue={rates.EUR} step="0.01" className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 font-bold text-violet-950 focus:outline-none focus:ring-2 focus:ring-violet-400 transition-all placeholder:text-slate-400" />
                </div>
                <button onClick={() => {
                  const usd = parseFloat((document.getElementById('manualUsdRate') as HTMLInputElement).value);
                  const eur = parseFloat((document.getElementById('manualEurRate') as HTMLInputElement).value);
                  if (usd > 0 && eur > 0) updateBcvRates(usd, eur);
                }} className="bg-violet-600 text-white rounded-xl px-6 py-2 h-10 mt-5 font-black hover:bg-violet-700 transition-colors shadow-md shadow-violet-600/30 border-none">
                  Fijar
                </button>
              </div>
            </div>

            {/* Net Earnings and Ad Budget Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 text-violet-950 p-8 rounded-[2rem] relative overflow-hidden">
                <div className="relative z-10">
                  <p className="text-emerald-600 text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2"><DollarSign size={14} className="text-emerald-500" /> Ganancia Neta {KFS_BRAND.productAcronym}</p>
                  <h2 className="text-5xl font-black mb-1 text-emerald-500">{formatUSD(db.kreatekCore?.netEarningsEUR || 0)}</h2>
                  <p className="text-xs text-slate-500 mt-2">Libre de pago a promotoras y fondos.</p>
                </div>
                <Activity size={100} className="absolute -right-10 -bottom-10 text-emerald-50" />
              </div>

              {/* Float & Liquidez (Phase E) */}
              <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 text-violet-950 p-8 rounded-[2rem] relative overflow-hidden">
                <div className="relative z-10">
                  <p className="text-violet-600 text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2"><CheckCircle size={14} className="text-violet-500" /> Float Liquidez (USD)</p>
                  <h2 className="text-5xl font-black mb-1 text-violet-500">{formatUSD(usdFloat)}</h2>
                  <p className="text-xs text-slate-500 mt-2">Dinero real pre-pagado por usuarios, listo para invertir.</p>
                </div>
                <Activity size={100} className="absolute -right-10 -bottom-10 text-violet-50" />
              </div>

              {/* {KFS_BRAND.economy.currency} Emitidos (Phase E) */}
              <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 text-violet-950 p-8 rounded-[2rem] relative overflow-hidden">
                <div className="relative z-10">
                  <p className="text-purple-600 text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2"><TrendingUp size={14} className="text-purple-500" /> Total {KFS_BRAND.economy.currency} Emitidos</p>
                  <h2 className="text-5xl font-black mb-1 text-purple-500">{totalKPoints} Axis Pts</h2>
                  <p className="text-xs text-slate-500 mt-2">Deuda interna en la economía. {(totalKPoints * 0.001).toFixed(2)} USD (Ref).</p>
                </div>
                <Activity size={100} className="absolute -right-10 -bottom-10 text-purple-50" />
              </div>

              <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 text-violet-950 p-8 rounded-[2rem] flex flex-col justify-center relative overflow-hidden">
                <div className="relative z-10">
                  <p className="text-violet-600 text-xs font-black uppercase tracking-widest mb-2">Fondo Publicidad {KFS_BRAND.productAcronym}</p>
                  <h2 className="text-5xl font-black text-violet-950">{formatUSD(db.kreatekCore?.adBudgetEUR || 0)}</h2>
                  <p className="text-xs text-slate-500 mt-2">Fondo sugerido para inyección días 13-17 y 28-2.</p>
                </div>
              </div>
            </div>

            <KFSFinancialSplitCalculator formatUSD={formatUSD} formatEUR={formatEUR} />

            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8">
              <h3 className="text-xl font-black mb-6 text-violet-950 flex items-center gap-2"><TrendingUp className="text-violet-600" /> Flujo de Comisiones {KFS_BRAND.productAcronym}</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorKreatekFee" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" fontSize={10} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: '1px solid #e0f2fe', boxShadow: '0 10px 15px -3px rgb(14 165 233 / 0.1)' }} />
                    <Area type="monotone" dataKey="kreatekFee" stroke="#0ea5e9" strokeWidth={4} fill="url(#colorKreatekFee)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {activeTab === "rewards" && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between pb-1">
              <button
                type="button"
                onClick={() => setActiveTab("panel")}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all border border-slate-700 cursor-pointer shadow-sm active:scale-95"
              >
                <ChevronLeft size={16} />
                <span>← Volver al Panel / Explorar</span>
              </button>
            </div>
            <ArchitectRewardsManager />
          </div>
        )}

        {activeTab === "red" && (
          <div className="space-y-8 flex flex-col">
            {/* Tactical Buttons Row for RED */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <button onClick={() => setActiveModal('store')} className="bg-white shadow-lg shadow-violet-200/40 border border-violet-100 p-6 rounded-[2rem] flex flex-col items-center gap-3 transition-all hover:scale-[0.98] group cursor-pointer hover:border-violet-200 hover:shadow-xl hover:shadow-violet-200/50">
                <div className="bg-violet-600 text-white p-3 rounded-xl shadow-md shadow-violet-600/30 group-hover:scale-110 transition-transform"><Store size={24} /></div>
                <span className="font-black text-violet-950 text-sm text-center">Alta de Comercio</span>
              </button>
              <button onClick={() => setActiveModal('store_nitro')} className="bg-white shadow-lg shadow-violet-200/40 border border-violet-100 p-6 rounded-[2rem] flex flex-col items-center gap-3 transition-all hover:scale-[0.98] group cursor-pointer hover:border-violet-200 hover:shadow-xl hover:shadow-violet-200/50">
                <div className="bg-amber-500 text-white p-3 rounded-xl shadow-md shadow-amber-500/30 group-hover:scale-110 transition-transform"><Zap size={24} /></div>
                <span className="font-black text-violet-950 text-sm text-center">Crear Tienda Axis Nitro ($20 + 3%)</span>
              </button>
              <button onClick={() => setActiveModal('assign')} className="bg-white shadow-lg shadow-violet-200/40 border border-violet-100 p-6 rounded-[2rem] flex flex-col items-center gap-3 transition-all hover:scale-[0.98] group cursor-pointer hover:border-violet-200 hover:shadow-xl hover:shadow-violet-200/50">
                <div className="bg-violet-900 text-white p-3 rounded-xl shadow-md shadow-violet-900/30 group-hover:scale-110 transition-transform"><Users size={24} /></div>
                <span className="font-black text-violet-950 text-sm text-center">Asignar Promotora</span>
              </button>
              <button onClick={() => setAssignRiderModal({ riderId: "", riderName: "" })} className="bg-white shadow-lg shadow-violet-200/40 border border-violet-100 p-6 rounded-[2rem] flex flex-col items-center gap-3 transition-all hover:scale-[0.98] group cursor-pointer hover:border-violet-200 hover:shadow-xl hover:shadow-violet-200/50">
                <div className="bg-blue-600 text-white p-3 rounded-xl shadow-md shadow-blue-600/30 group-hover:scale-110 transition-transform"><Truck size={24} /></div>
                <span className="font-black text-violet-950 text-sm text-center">Asignar Rider a Negocio</span>
              </button>
            </div>

            {/* Control y Gobernanza de Promotoras */}
            <div className="bg-white rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100 p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-violet-950 flex items-center gap-2"><Shield className="text-violet-600" /> Control y Gobernanza de Promotoras</h3>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="text" placeholder="Buscar promotora..." className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition-all text-violet-950 placeholder:text-slate-400" value={searchPromotora} onChange={e => setSearchPromotora(e.target.value)} />
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-violet-100">
                <table className="w-full text-sm text-left">
                  <thead className="bg-violet-50 text-violet-700 uppercase text-xs font-black">
                    <tr>
                      <th className="py-4 px-4 rounded-tl-xl">Promotora</th>
                      <th className="py-4 px-4">Accesos</th>
                      <th className="py-4 px-4">Datos de Pago</th>
                      <th className="py-4 px-4 text-center">Estado / Métricas</th>
                      <th className="py-4 px-4 text-right rounded-tr-xl">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {(db.promotoras || []).filter((p: any) => p.name?.toLowerCase().includes(searchPromotora.toLowerCase()) || p.email?.toLowerCase().includes(searchPromotora.toLowerCase())).map((p: any) => (
                      <tr key={p.id} className="border-b border-violet-100 hover:bg-violet-50/50 transition-colors">
                        <td className="py-4 px-4 font-bold text-violet-950">{p.name}</td>
                        <td className="py-4 px-4 text-slate-500"><span className="text-xs font-mono block">{p.email}</span><span className="text-xs font-mono">P: {p.password}</span></td>
                        <td className="py-4 px-4 text-slate-500"><span className="text-xs font-mono block">BIN: {p.binanceId || "N/A"}</span><span className="text-xs font-mono block">PM: {p.pagoMovil || "N/A"}</span></td>
                        <td className="py-4 px-4 text-center">
                          {p.status === 'pending' ? (
                            <span className="bg-yellow-100 text-yellow-700 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider">Pendiente</span>
                          ) : (
                            <div>
                              <span className="font-black text-violet-950 block">{p.setups || 0} Comercios</span>
                              <span className="font-black text-emerald-500 block">{formatUSD(p.earningsEUR || p.walletBalanceUSD || 0)}</span>
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-4 text-right space-x-2">
                          {p.status === 'pending' ? (
                            <>
                              <button onClick={() => approvePromotora(p.id)} className="bg-emerald-500 text-white px-3 py-1.5 rounded-lg font-bold text-xs hover:bg-emerald-600 cursor-pointer border-none shadow-sm">Aprobar</button>
                              <button onClick={() => rejectPromotora(p.id)} className="bg-red-500 text-white px-3 py-1.5 rounded-lg font-bold text-xs hover:bg-red-600 cursor-pointer border-none shadow-sm">Denegar</button>
                            </>
                          ) : (
                            <div className="flex justify-end gap-2">
                              <span className="bg-slate-100 text-slate-500 text-[10px] font-black px-2 py-2 rounded-lg uppercase tracking-wider flex items-center">Habilitada</span>
                              {(p.passiveEarningsEUR || 0) > 0 && (
                                <button onClick={() => settlePromotoraEarnings(p.id)} className="bg-violet-600 text-white px-3 py-1.5 rounded-lg font-bold text-xs shadow-md shadow-violet-600/30 hover:bg-violet-700 border-none cursor-pointer inline-flex items-center gap-1">
                                  <CheckCircle size={14} /> Liquidar Regalías
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                    {(!db.promotoras || (db.promotoras || []).length === 0) && <tr><td colSpan={5} className="text-center py-10 text-slate-400 font-bold">No hay promotoras registradas aún.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Estado de Cobranza Diaria (BOS) */}
            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-violet-950 flex items-center gap-2"><DollarSign className="text-red-500" /> Estado de Cobranza Diaria (BOS)</h3>
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="text" placeholder="Buscar comercio..." className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 transition-all text-violet-950 placeholder:text-slate-400" value={searchClient} onChange={e => setSearchClient(e.target.value)} />
                </div>
              </div>
              <div className="overflow-x-auto rounded-xl border border-violet-100">
                <table className="w-full text-sm text-left">
                  <thead className="bg-violet-50 text-violet-700 uppercase text-xs font-black">
                    <tr>
                      <th className="py-4 px-4 rounded-tl-xl">Comercio</th>
                      <th className="py-4 px-4">Teléfono (WhatsApp)</th>
                      <th className="py-4 px-4">Facturación Bruta USD</th>
                      <th className="py-4 px-4">Deuda Actual USD</th>
                      <th className="py-4 px-4 text-right rounded-tr-xl">Acciones de Cobro</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {(db.clients || []).filter((c: any) => c.company.toLowerCase().includes(searchClient.toLowerCase()) || c.name.toLowerCase().includes(searchClient.toLowerCase())).map((c: any) => {
                      const isBlocked = c.subscription?.status === 'past_due';
                      return (
                        <tr key={c.id} className="border-b border-violet-100 hover:bg-violet-50/50 transition-colors">
                          <td className="py-4 px-4">
                            <span className="font-bold text-violet-950 block">{c.company}</span>
                            <div className="flex items-center gap-1 mt-1 flex-wrap">
                              <span className={`inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full ${isBlocked ? 'bg-red-50 text-red-600 border border-red-200' : 'bg-emerald-50 text-emerald-600 border border-emerald-200'}`}>
                                {isBlocked ? '🔴 Bloqueado' : '🟢 Activo'}
                              </span>
                              {c.hasCompletedOnboardingTour ? (
                                <span className="inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 border border-blue-200" title="Completó Tour Inicial">
                                  🧭 Tour Listo
                                </span>
                              ) : (
                                <span className="inline-block text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-50 text-slate-500 border border-slate-200" title="Tour Inicial Pendiente">
                                  ⏳ Sin Tour
                                </span>
                              )}
                            </div>
                            {c.promotoraId && (
                              <span className="block mt-2 text-[10px] text-slate-500 font-bold bg-slate-50 border border-slate-200 px-2 py-1 rounded-md inline-block">
                                Ref: {db.promotoras?.find((p: any) => p.id === c.promotoraId)?.name || c.promotoraId}
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-4 text-gray-500 font-mono">{c.phone}</td>
                          <td className="py-4 px-4 font-black text-green-600">{formatUSD(c.salesUSD || 0)}</td>
                          <td className="py-4 px-4 font-black text-red-500">{formatUSD(c.kfsFeesOwedUSD || 0)}</td>
                          <td className="py-4 px-4 text-right">
                            <div className="flex flex-wrap justify-end gap-1.5">
                              <button onClick={() => impersonateClient(c)} className="bg-violet-500 text-white px-3 py-1.5 rounded-lg font-bold text-[10px] hover:bg-fuchsia-600 transition-colors cursor-pointer inline-flex items-center gap-1 shadow-sm">
                                👁️ Ver Panel
                              </button>

                              {isBlocked ? (
                                <button onClick={() => releaseClient(c.id)} className="bg-green-600 text-white px-3 py-1.5 rounded-lg font-bold text-[10px] hover:bg-green-700 transition-colors cursor-pointer inline-flex items-center gap-1 shadow-sm">
                                  🔓 Liberar
                                </button>
                              ) : (
                                <button onClick={() => blockClient(c.id)} className="bg-amber-500 text-white px-3 py-1.5 rounded-lg font-bold text-[10px] hover:bg-amber-600 transition-colors cursor-pointer inline-flex items-center gap-1 shadow-sm">
                                  🔒 Bloquear
                                </button>
                              )}

                              <button onClick={() => {
                                deleteClient(c.id);
                              }} className="bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold text-[10px] hover:bg-red-700 transition-colors cursor-pointer inline-flex items-center gap-1 shadow-sm" title="Eliminar Comercio">
                                🗑️ Comercio
                              </button>

                              <button onClick={() => {
                                clearClientDebt(c.id);
                              }} className="bg-red-100 text-red-600 border border-red-200 px-3 py-1.5 rounded-lg font-bold text-[10px] hover:bg-red-200 transition-colors cursor-pointer inline-flex items-center gap-1 shadow-sm" title="Limpiar Deuda (Registro)">
                                🗑️ Deuda
                              </button>

                              <button onClick={() => {
                                const cleanPhone = c.phone.replace(/[^0-9]/g, '');
                                const targetPhone = cleanPhone.startsWith('04') ? `58${cleanPhone.substring(1)}` : cleanPhone;
                                window.open(`https://wa.me/${targetPhone}?text=Hola ${c.name}, te escribimos de *Kreatek*. Te recordamos realizar el pago de tu mantenimiento BOS diario por un monto de *${formatUSD(c.kfsFeesOwedUSD || 0)}*. Puedes usar el botón en tu panel de control para reportar la transferencia. ¡Gracias!`, '_blank');
                              }} className="bg-green-100 text-green-700 px-3 py-1.5 rounded-lg font-bold text-[10px] hover:bg-green-200 transition-colors cursor-pointer inline-flex items-center gap-1">
                                💬 Cobro WA
                              </button>

                              <button onClick={() => handleInjectPoints('clients', c.id, c.company || c.name || c.id)} className="bg-amber-100 text-amber-700 border border-amber-200 px-3 py-1.5 rounded-lg font-bold text-[10px] hover:bg-amber-200 transition-colors cursor-pointer inline-flex items-center gap-1 shadow-sm">
                                🎁 Axis Pts
                              </button>

                              <button onClick={() => setCustomizingClient(c)} className="bg-violet-100 text-violet-700 border border-violet-200 px-3 py-1.5 rounded-lg font-bold text-[10px] hover:bg-violet-200 transition-colors cursor-pointer inline-flex items-center gap-1 shadow-sm">
                                🎨 Diseño
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {(db.clients || []).length === 0 && <tr><td colSpan={5} className="text-center py-10 text-gray-400 font-bold">No hay comercios en la red para cobrar.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Fuerza Laboral (Vendedores) */}
            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-violet-950 flex items-center gap-2"><UserCheck className="text-violet-600" /> Fuerza Laboral (Vendedores)</h3>
                <div className="relative w-48">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="text" placeholder="Buscar vendedor..." className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 text-violet-950 transition-all placeholder:text-slate-400" value={searchVendedor} onChange={e => setSearchVendedor(e.target.value)} />
                </div>
              </div>
              <div className="overflow-x-auto max-h-96 rounded-xl border border-violet-100">
                <table className="w-full text-sm text-left">
                  <thead className="bg-violet-50 text-violet-700 uppercase text-xs font-black sticky top-0">
                    <tr>
                      <th className="py-4 px-4 rounded-tl-xl">Vendedor</th>
                      <th className="py-4 px-4">Comercio</th>
                      <th className="py-4 px-4 text-right rounded-tr-xl">Credenciales</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {(db.vendedores || []).filter((v: any) => v.name.toLowerCase().includes(searchVendedor.toLowerCase()) || v.email.toLowerCase().includes(searchVendedor.toLowerCase())).map((vend: any) => {
                      const client = (db.clients || []).find((c: any) => c.id === vend.clientId);
                      return (
                        <tr key={vend.id} className="border-b border-violet-100 hover:bg-violet-50/50 transition-colors">
                          <td className="py-4 px-4 font-bold text-violet-950">{vend.name}</td>
                          <td className="py-4 px-4 text-slate-500 text-xs">{client?.company || "N/A"}</td>
                          <td className="py-4 px-4 text-right text-slate-500">
                            <span className="text-[10px] font-mono block">{vend.email}</span>
                            <span className="text-[10px] font-mono block">P: {vend.password}</span>
                          </td>
                        </tr>
                      );
                    })}
                    {(db.vendedores || []).length === 0 && <tr><td colSpan={3} className="text-center py-10 text-slate-400 font-bold">No hay vendedores registrados.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Riders de Delivery */}
            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b border-violet-100">
                <div>
                  <h2 className="text-xl font-black text-violet-950 flex items-center gap-2">
                    <Truck size={20} className="text-violet-600" /> Riders de Delivery
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Aprobación, revisión de documentos y gestión de riders</p>
                </div>
                <div className="flex gap-2 items-center">
                  {(db.riders?.filter((r: any) => r.status === "pending") || []).length > 0 && (
                    <span className="bg-amber-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full animate-pulse shadow-sm border-none">
                      {(db.riders?.filter((r: any) => r.status === "pending") || []).length} pendientes
                    </span>
                  )}
                  <span className="bg-violet-600 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-sm border-none">
                    {(db.riders || []).length} total
                  </span>
                </div>
              </div>

              {/* Metrics Banner */}
              <div className="bg-violet-50/50 border-b border-violet-100 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-violet-100 p-4 rounded-xl flex items-center justify-between placeholder:text-slate-400">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Total Entregas</p>
                    <p className="text-xl font-black text-violet-950">
                      {(db.riders || []).reduce((acc: number, r: any) => acc + (r.deliveriesCompleted || 0), 0)}
                    </p>
                  </div>
                  <div className="bg-orange-100 text-orange-600 p-2 rounded-lg"><Truck size={20} /></div>
                </div>
                <div className="bg-white border border-violet-100 p-4 rounded-xl flex items-center justify-between placeholder:text-slate-400">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Ganancias Generadas</p>
                    <p className="text-xl font-black text-emerald-500">
                      {formatUSD((db.riders || []).reduce((acc: number, r: any) => acc + (r.totalEarningsUSD || 0), 0))}
                    </p>
                  </div>
                  <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg"><DollarSign size={20} /></div>
                </div>
                <div className="bg-white border border-violet-100 p-4 rounded-xl flex items-center justify-between placeholder:text-slate-400">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Riders Activos</p>
                    <p className="text-xl font-black text-violet-950">
                      {(db.riders || []).filter((r: any) => r.status === "approved").length}
                    </p>
                  </div>
                  <div className="bg-violet-100 text-violet-600 p-2 rounded-lg"><Users size={20} /></div>
                </div>
              </div>

              {(db.riders || []).length === 0 ? (
                <div className="p-10 text-center">
                  <Truck size={40} className="mx-auto text-slate-300 mb-3" />
                  <p className="text-slate-400 font-bold">No hay riders registrados aún.</p>
                  <p className="text-xs text-slate-300 mt-1">Los riders se registran desde el panel de login.</p>
                </div>
              ) : (
                <div className="divide-y divide-violet-50 bg-white">
                  {(db.riders || []).map((rider: any) => {
                    const businessNames = (rider.associatedBusinesses || []).map((bId: string) =>
                      db.clients?.find((c: any) => c.id === bId)?.company
                    ).filter(Boolean);
                    return (
                      <div key={rider.id} className="p-5">
                        <div className="flex items-start gap-4 mb-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center text-lg flex-shrink-0 border-2 ${rider.status === "approved" ? "border-emerald-400 bg-emerald-50" : "border-amber-400 bg-amber-50"}`}>
                            🛵
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className="font-black text-violet-950">{rider.name}</h3>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${rider.status === "approved" ? "bg-emerald-100 text-emerald-700" : rider.status === "rejected" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                                {rider.status === "approved" ? "✅ Aprobado" : rider.status === "rejected" ? "❌ Rechazado" : "⏳ Pendiente"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-mono">{rider.email} · {rider.phone}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {businessNames.length > 0 ? `Negocios: ${businessNames.join(", ")}` : "Sin negocios asociados"}
                            </p>
                            {rider.pagoMovil?.banco && (
                              <p className="text-[10px] text-green-600 font-bold mt-0.5">
                                💳 PM: {rider.pagoMovil.banco} · {rider.pagoMovil.telefono} · CI {rider.pagoMovil.cedula}
                              </p>
                            )}
                          </div>
                          <p className="text-[9px] text-gray-300 flex-shrink-0">{new Date(rider.createdAt).toLocaleDateString()}</p>
                        </div>

                        {/* Documents Preview */}
                        <div className="grid grid-cols-3 gap-2 mb-4">
                          {[
                            { label: "Cédula", key: "cedulaImg", icon: "🪪" },
                            { label: "Cert. Médico", key: "medCertImg", icon: "🏥" },
                            { label: "Licencia", key: "licenseImg", icon: "🚗" }
                          ].map(({ label, key, icon }) => (
                            <div key={key} className={`rounded-xl p-2 text-center border ${rider[key] ? "border-green-200 bg-green-50" : "border-gray-200 bg-gray-50"}`}>
                              {rider[key] ? (
                                <img src={rider[key]} alt={label} className="w-full aspect-square object-cover rounded-lg mb-1 cursor-pointer" onClick={() => window.open(rider[key], "_blank")} title="Click para ampliar" />
                              ) : (
                                <div className="w-full aspect-square flex items-center justify-center text-2xl mb-1 bg-gray-100 rounded-lg">{icon}</div>
                              )}
                              <p className={`text-[8px] font-black uppercase ${rider[key] ? "text-green-600" : "text-red-400"}`}>
                                {rider[key] ? "✅ " : "⚠️ "}{label}
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Actions */}
                        {rider.status === "pending" && (
                          <div className="flex gap-2">
                            <button onClick={() => approveRider(rider.id)} className="flex-1 py-2.5 bg-green-500 text-white font-black rounded-xl hover:bg-green-600 active:scale-95 transition-all text-xs cursor-pointer">
                              ✅ Aprobar Rider
                            </button>
                            <button onClick={() => rejectRider(rider.id)} className="flex-1 py-2.5 bg-red-500 text-white font-black rounded-xl hover:bg-red-600 active:scale-95 transition-all text-xs cursor-pointer">
                              ❌ Rechazar y Eliminar
                            </button>
                          </div>
                        )}
                        {rider.status === "approved" && (
                          <div className="flex flex-col gap-2">
                            <div className="flex gap-2">
                              <div className="flex-1 py-2 bg-green-50 border border-green-200 rounded-xl text-center">
                                <p className="text-[10px] font-black text-green-600">🏁 {rider.deliveriesCompleted || 0} entregas realizadas</p>
                              </div>
                              <button
                                onClick={() => { setAssignRiderModal({ riderId: rider.id, riderName: rider.name }); setAssignRiderBusinessId(""); }}
                                className="px-4 py-2 bg-orange-500 text-white font-black rounded-xl hover:bg-orange-600 text-xs border border-orange-400 cursor-pointer flex items-center gap-1"
                              >
                                <Truck size={12} /> Asignar Negocio
                              </button>
                              <button onClick={() => rejectRider(rider.id)} className="px-4 py-2 bg-red-50 text-red-500 font-black rounded-xl hover:bg-red-100 text-xs border border-red-200 cursor-pointer">
                                Revocar
                              </button>
                            </div>
                            {/* Businesses assigned – with remove option */}
                            {(rider.associatedBusinesses || []).length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1">
                                {(rider.associatedBusinesses || []).map((bId: string) => {
                                  const biz = db.clients?.find((c: any) => c.id === bId);
                                  return biz ? (
                                    <span key={bId} className="flex items-center gap-1 bg-orange-100 text-orange-700 text-[9px] font-black px-2 py-1 rounded-full border border-orange-200">
                                      🏪 {biz.company}
                                      <button onClick={() => removeRiderFromBusiness(rider.id, bId)} className="hover:text-red-500 transition-colors cursor-pointer ml-0.5">✕</button>
                                    </span>
                                  ) : null;
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "soporte" && (
          <div className="space-y-8 flex flex-col">
            {/* Help Desk */}
            <div className="bg-violet-950 rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-800 p-8 text-white mt-8">
              <h3 className="text-xl font-black mb-6 flex items-center gap-2 text-violet-400"><Bell className="text-violet-400" /> Help Desk (Tickets de Soporte Global)</h3>
              <div className="space-y-3 max-h-96 overflow-y-auto pr-2 custom-scrollbar">
                {(db.supportTickets || []).slice().reverse().map((ticket: any) => {
                  const client = (db.clients || []).find((c: any) => c.id === ticket.clientId);
                  const isRefundGuarantee = ticket.tag === 'REEMBOLSO_GARANTIZADO_100_USD' || ticket.subject?.includes('REEMBOLSO_GARANTIZADO_100_USD');

                  return (
                    <div 
                      key={ticket.id} 
                      className={`p-4 rounded-xl flex flex-col gap-2 border transition-all ${
                        isRefundGuarantee 
                          ? "bg-rose-950/40 border-rose-500/60 shadow-[0_0_20px_rgba(244,63,94,0.2)]" 
                          : "bg-white/5 border-white/10"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${ticket.status === 'open' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-green-500/20 text-green-400 border border-green-500/30'}`}>
                            {ticket.status === 'open' ? '🔴 ABIERTO' : '🟢 CERRADO'}
                          </span>
                          {isRefundGuarantee && (
                            <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-rose-500 text-white animate-pulse">
                              ⚡ REEMBOLSO_GARANTIZADO_100_USD
                            </span>
                          )}
                          <p className="text-sm font-bold text-slate-200">{client?.company || "Comercio"} - {ticket.subject}</p>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">{new Date(ticket.createdAt).toLocaleString()}</span>
                      </div>
                      
                      {isRefundGuarantee && (
                        <div className="bg-rose-900/30 border border-rose-700/50 p-2.5 rounded-lg text-xs text-rose-200 font-mono">
                          🛡️ <strong>Cláusula Tercera:</strong> Solicitud de cancelación en primeros 7 días de garantía. Reembolso estipulado de ${client?.business_preset === 'AXIS-ONLY' ? 20 : 30} USD. Registros transaccionales del comercio preservados íntegramente.
                        </div>
                      )}

                      <div className="space-y-2 mt-2 pl-4 border-l-2 border-violet-500/30">
                        {ticket.messages.map((m: any, i: number) => (
                          <div key={i} className="text-xs">
                            <span className="font-bold text-violet-400">{m.author}:</span> <span className="text-slate-300">{m.text}</span>
                          </div>
                        ))}
                      </div>
                      {ticket.status === 'open' && (
                        <div className="flex gap-2 mt-2">
                          <input type="text" id={`reply-${ticket.id}`} placeholder="Respuesta Kreatek..." className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-violet-500" />
                          <button onClick={() => {
                            const input = document.getElementById(`reply-${ticket.id}`) as HTMLInputElement;
                            if (input && input.value) {
                              replyTicket(ticket.id, "Kreatek Core", input.value);
                              input.value = "";
                            }
                          }} className="bg-violet-600 text-white px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer hover:bg-violet-700 shadow-md shadow-violet-600/30">Responder</button>
                          <button onClick={() => {
                            closeTicket(ticket.id);
                          }} className="bg-white/10 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-white/20 cursor-pointer">Cerrar Ticket</button>
                        </div>
                      )}
                    </div>
                  )
                })}
                {(!db.supportTickets || db.supportTickets.length === 0) && (
                  <p className="text-slate-500 text-sm font-bold text-center py-4">No hay tickets de soporte.</p>
                )}
              </div>
            </div>

            {/* Suscripciones Pendientes */}
            {(db.clients || []).filter((c: any) => c.subscription?.status === 'pending_verification').length > 0 && (
              <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8 mb-8">
                <h3 className="text-xl font-black mb-6 text-violet-950 flex items-center gap-2"><CreditCard className="text-emerald-500" /> Membresías Mensuales por Conciliar ($30 Todo Incluido / $20 Solo Digital)</h3>
                <div className="space-y-4">
                  {(db.clients || []).filter((c: any) => c.subscription?.status === 'pending_verification').map((c: any) => {
                    const planFee = c.business_preset === 'AXIS-ONLY' ? 20 : (c.subscription?.monthly_fee_usd && c.subscription.monthly_fee_usd !== 100 && c.subscription.monthly_fee_usd !== 6 ? c.subscription.monthly_fee_usd : 30);
                    return (
                    <div key={c.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100 shadow-sm gap-4">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-bold text-violet-950">{c.company}</h4>
                          <span className="text-[11px] font-black px-2.5 py-0.5 bg-violet-100 text-violet-800 rounded-full font-mono">
                            {c.business_preset === 'AXIS-ONLY' ? 'Plan Solo Digital' : 'Plan Todo Incluido'} (${planFee} USD/mes)
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 font-mono mt-1">Ref Bancaria Enviada: <span className="font-black text-emerald-600">{c.subscription.lastPaymentRef || c.subscription.last_payment_reference}</span></p>
                      </div>
                      <button onClick={() => approveSubscription(c.id)} className="w-full md:w-auto px-6 py-2.5 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors cursor-pointer flex items-center justify-center gap-2 font-bold shadow-md shadow-emerald-500/30">
                        <CheckCircle size={18} /> Conciliar Membresía (${planFee} USD)
                      </button>
                    </div>
                  );
                  })}
                </div>
              </div>
            )}

            {/* Registros de Candidatos Pendientes ($1) */}
            {db.candidates?.filter((c: any) => c.registrationPaymentStatus === 'pending_approval').length > 0 && (
              <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8 mb-8 animate-fade-in">
                <h3 className="text-xl font-black mb-6 text-violet-950 flex items-center gap-2">
                  <Briefcase className="text-emerald-500" /> Registraciones de Bolsa de Empleo por Aprobar ($1)
                </h3>
                <div className="space-y-4">
                  {(db.candidates || []).filter((c: any) => c.registrationPaymentStatus === 'pending_approval').map((cand: any) => (
                    <div key={cand.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100 shadow-sm gap-4">
                      <div>
                        <h4 className="font-black text-violet-950">Candidato: {cand.name}</h4>
                        <p className="text-xs text-slate-500 mt-1">
                          Cargo: <strong>{cand.role}</strong> | Teléfono: <strong>{cand.phone}</strong>
                        </p>
                        <p className="text-xs text-slate-500 font-mono mt-1">
                          Referencia de Activación ($1): <span className="font-black text-emerald-600">{cand.registrationPaymentRef}</span>
                        </p>
                        <div className="flex gap-4 mt-2">
                          {(cand.cvFile || cand.useKfsCvBuilder) && (
                            <button
                              onClick={() => {
                                if (cand.useKfsCvBuilder) {
                                  setViewingCandidateCv(cand);
                                } else {
                                  openMediaViewer(cand.cvFile, `Currículum - ${cand.name}`);
                                }
                              }}
                              className="text-[10px] font-black text-violet-600 underline cursor-pointer flex items-center gap-1 hover:text-violet-700 transition-colors"
                            >
                              👁️ {cand.useKfsCvBuilder ? `Ver CV Digital ${KFS_BRAND.productAcronym}` : `Abrir Currículum (${cand.cvFileType?.includes('pdf') ? 'PDF' : 'Imagen'})`}
                            </button>
                          )}
                          {(cand.registrationPaymentProof || cand.registrationPaymentScreenshot) && (
                            <button
                              onClick={() => openMediaViewer(cand.registrationPaymentProof || cand.registrationPaymentScreenshot, `Capture de Pago ($1) - ${cand.name}`)}
                              className="text-[10px] font-black text-emerald-600 underline cursor-pointer flex items-center gap-1 hover:text-emerald-700 transition-colors"
                            >
                              👁️ Ver Capture de Pago
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                        <button
                          onClick={() => approveCandidateRegistration(cand.id)}
                          className="px-6 py-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors cursor-pointer flex items-center justify-center gap-2 font-bold shadow-md shadow-emerald-500/30 text-xs"
                        >
                          <CheckCircle size={14} /> Aprobar Registro
                        </button>
                        <button
                          onClick={() => rejectCandidateRegistration(cand.id)}
                          className="px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors cursor-pointer flex items-center justify-center gap-2 font-bold shadow-md shadow-red-500/30 text-xs"
                        >
                          <X size={14} /> Rechazar Registro
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Desbloqueos de Contactos Pendientes ($10) */}
            {db.unlockedContacts?.filter((u: any) => u.status === 'pending_approval').length > 0 && (
              <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8 mb-8 animate-fade-in">
                <h3 className="text-xl font-black mb-6 text-violet-950 flex items-center gap-2">
                  <CreditCard className="text-emerald-500" /> Desbloqueos de Bolsa de Empleo por Aprobar ($10)
                </h3>
                <div className="space-y-4">
                  {(db.unlockedContacts || []).filter((u: any) => u.status === 'pending_approval').map((u: any) => {
                    const candidate = db.candidates?.find((cand: any) => cand.id === u.candidateId);
                    const client = db.clients?.find((c: any) => c.id === u.clientId);
                    return (
                      <div key={u.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-5 bg-emerald-50/50 rounded-2xl border border-emerald-100 shadow-sm gap-4">
                        <div>
                          <h4 className="font-black text-violet-950">Comercio: {client?.company || "Desconocido"}</h4>
                          <p className="text-xs text-slate-500 mt-1">
                            Candidato Target: <strong>{candidate?.name || "Desconocido"}</strong> ({candidate?.role})
                          </p>
                          <p className="text-xs text-slate-500 font-mono mt-1">
                            Referencia Bancaria: <span className="font-black text-emerald-600">{u.reference}</span>
                          </p>
                          {u.screenshot && (
                            <div className="mt-2">
                              <button
                                onClick={() => openMediaViewer(u.screenshot, `Capture de Desbloqueo ($10) - ${client?.company || "Comercio"}`)}
                                className="text-[10px] font-black text-emerald-600 underline cursor-pointer hover:text-emerald-700 transition-colors"
                              >
                                👁️ Ver Capture de Pago
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                          <button
                            onClick={() => approveUnlock(u.id)}
                            className="px-6 py-2 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 transition-colors cursor-pointer flex items-center justify-center gap-2 font-bold shadow-md shadow-emerald-500/30 text-xs"
                          >
                            <CheckCircle size={14} /> Aprobar Desbloqueo
                          </button>
                          <button
                            onClick={() => rejectUnlock(u.id)}
                            className="px-6 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors cursor-pointer flex items-center justify-center gap-2 font-bold shadow-md shadow-red-500/30 text-xs"
                          >
                            <X size={14} /> Rechazar Pago
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Verificaciones y Respaldo de Candidatos */}
            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8 mb-8 animate-fade-in">
              <h3 className="text-xl font-black mb-6 text-violet-950 flex items-center gap-2">
                <Award className="text-amber-500" /> Verificaciones de Bolsa de Empleo
              </h3>
              <div className="overflow-x-auto rounded-xl border border-violet-100">
                <table className="w-full text-sm text-left">
                  <thead className="bg-violet-50 text-violet-700 uppercase text-xs font-black">
                    <tr>
                      <th className="py-4 px-4 rounded-tl-xl">Candidato</th>
                      <th className="py-4 px-4">Cargo & Habilidades</th>
                      <th className="py-4 px-4">Contacto</th>
                      <th className="py-4 px-4 text-center">Estado {KFS_BRAND.productAcronym}</th>
                      <th className="py-4 px-4 text-right rounded-tr-xl">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {db.candidates?.map((cand: any) => (
                      <tr key={cand.id} className="border-b border-violet-100 hover:bg-violet-50/50 transition-colors">
                        <td className="py-4 px-4">
                          <p className="font-bold text-violet-950">{cand.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono mt-0.5">ID: {cand.id}</p>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-xs font-black text-violet-950 block">{cand.role}</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {cand.skills?.map((s: string) => (
                              <span key={s} className="text-[8px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                {s}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-slate-500 font-mono text-xs">
                          <span className="block">{cand.phone}</span>
                          <span className="block">{cand.email}</span>
                          {(cand.cvFile || cand.useKfsCvBuilder) && (
                            <button
                              onClick={() => {
                                if (cand.useKfsCvBuilder) {
                                  setViewingCandidateCv(cand);
                                } else {
                                  window.open(cand.cvFile, '_blank');
                                }
                              }}
                              className="text-[9px] font-black text-violet-600 hover:text-violet-700 transition-colors underline cursor-pointer block mt-1 text-left"
                            >
                              👁️ {cand.useKfsCvBuilder ? "Ver CV Digital" : "Ver CV Adjunto"}
                            </button>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center">
                          {cand.status === 'backed' ? (
                            <span className="bg-amber-100 text-amber-700 border border-amber-200 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider">
                              🏆 Respaldado
                            </span>
                          ) : (
                            <span className="bg-violet-100 text-violet-700 border border-violet-200 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider">
                              Pendiente
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            onClick={() => toggleCandidateBacking(cand.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-black cursor-pointer transition-colors shadow-sm ${cand.status === 'backed' ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200' : 'bg-amber-400 text-amber-950 hover:bg-amber-500 border-none'}`}
                          >
                            {cand.status === 'backed' ? `Quitar Aval ${KFS_BRAND.productAcronym}` : `Otorgar Aval ${KFS_BRAND.productAcronym}`}
                          </button>
                        </td>
                      </tr>
                    ))}
                    {(!db.candidates || (db.candidates || []).length === 0) && (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-slate-400 font-bold">
                          No hay candidatos registrados en la bolsa de empleo.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "auditoria" && (
          <div className="space-y-8 flex flex-col">
            {/* Tactical Buttons Row for Auditoría & Control */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-sans">
              <button onClick={() => setActiveModal('product')} className="bg-violet-50 border border-violet-100 hover:bg-violet-100 hover:border-violet-200 p-6 rounded-2xl flex flex-col items-center gap-3 transition-colors group cursor-pointer">
                <div className="bg-violet-600 text-white p-3 rounded-xl group-hover:scale-110 transition-transform shadow-md shadow-violet-600/30"><Package size={24} /></div>
                <span className="font-black text-violet-950 text-sm text-center font-bold">Catálogo Global {KFS_BRAND.productAcronym}</span>
              </button>
              <button onClick={() => setActiveModal('push')} className="bg-red-50 border border-red-100 hover:bg-red-100 p-6 rounded-2xl flex flex-col items-center gap-3 transition-colors group cursor-pointer hover:border-red-200">
                <div className="bg-red-500 text-white p-3 rounded-xl group-hover:scale-110 transition-transform shadow-md shadow-red-500/30"><Bell size={24} /></div>
                <span className="font-black text-red-950 text-sm text-center font-bold">Alerta Push Network</span>
              </button>
              <button onClick={handleWipeDatabase} className="bg-red-100 border border-red-200 hover:bg-red-200 p-6 rounded-2xl flex flex-col items-center gap-3 transition-colors group cursor-pointer">
                <div className="bg-red-600 text-white p-3 rounded-xl group-hover:scale-110 transition-transform shadow-md shadow-red-600/30"><Shield size={24} /></div>
                <span className="font-black text-red-800 text-sm text-center font-bold">Puesta a Cero (Wipe DB)</span>
              </button>
              <button onClick={handleClearDemos} className="bg-orange-50 border border-orange-200 hover:bg-orange-100 p-6 rounded-2xl flex flex-col items-center gap-3 transition-colors group cursor-pointer">
                <div className="bg-orange-500 text-white p-3 rounded-xl group-hover:scale-110 transition-transform shadow-md shadow-orange-500/30"><Trash2 size={24} /></div>
                <span className="font-black text-orange-800 text-sm text-center font-bold">🗑️ Limpiar Demos</span>
              </button>
              <a href="/axis/nitro-setup" className="bg-yellow-50 border border-yellow-200 hover:bg-yellow-100 p-6 rounded-2xl flex flex-col items-center gap-3 transition-colors group cursor-pointer no-underline">
                <div className="bg-yellow-500 text-white p-3 rounded-xl group-hover:scale-110 transition-transform shadow-md shadow-yellow-500/30"><Zap size={24} /></div>
                <span className="font-black text-yellow-900 text-sm text-center font-bold">Activar Axis Nitro Hub</span>
              </a>
            </div>

            {/* Validaciones Financieras */}
            {pendingTopUps.length > 0 && (
              <div className="bg-green-50/50 rounded-[2rem] shadow-sm border border-green-200 p-8 mb-8 animate-fade-in">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black text-green-900 flex items-center gap-2"><DollarSign className="text-green-500" /> Validaciones Financieras Pendientes</h3>
                </div>
                <div className="space-y-4">
                  {pendingTopUps.map((t: any) => {
                    const user = t.userType === 'client' ? db.clients?.find((c: any) => c.id === t.userId) : db.customers?.find((c: any) => c.id === t.userId);
                    const name = t.userType === 'client' ? user?.company : user?.name;
                    return (
                      <div key={t.id} className="bg-white border border-green-100 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-center gap-6 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-center gap-4">
                          {t.screenshotBase64 && (
                            <a href={t.screenshotBase64} target="_blank" rel="noreferrer" className="w-16 h-16 rounded-xl overflow-hidden border border-gray-200 block hover:scale-105 transition-transform shrink-0 shadow-sm">
                              <img src={t.screenshotBase64} alt="Comprobante" className="w-full h-full object-cover" />
                            </a>
                          )}
                          <div>
                            <p className="font-bold text-sm text-violet-900">{name} <span className="text-[10px] bg-gray-100 px-2 py-0.5 rounded-full text-gray-500 uppercase ml-2">{t.userType}</span></p>
                            <p className="text-xs text-gray-500 font-mono mt-1">Ref: {t.paymentReference} | {new Date(t.timestamp).toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 w-full md:w-auto">
                          <div className="text-right flex-1 md:flex-none">
                            <p className="text-[10px] text-gray-400 uppercase font-black">Monto a Acreditar</p>
                            <p className="text-xl font-black text-green-600">${t.amountUSD.toFixed(2)}</p>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => validateTopUp(t.id, 'rejected', currentUser.id)} className="w-10 h-10 rounded-xl bg-red-50 hover:bg-red-500 hover:text-white text-red-500 flex items-center justify-center transition-colors cursor-pointer border border-red-200">
                              <X size={18} />
                            </button>
                            <button onClick={() => validateTopUp(t.id, 'approved', currentUser.id)} className="w-10 h-10 rounded-xl bg-green-50 hover:bg-green-500 hover:text-white text-green-600 flex items-center justify-center transition-colors cursor-pointer border border-green-200">
                              <CheckCircle size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Ghost Trap Forensics */}
            <div className="bg-red-50/30 rounded-[2rem] shadow-sm border border-red-100 p-8 mb-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-red-900 flex items-center gap-2"><Lock className="text-red-500" /> Ghost Trap Forensics (Alertas de Anulación Silenciosa)</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-red-100/50 text-red-800 uppercase text-xs font-black">
                    <tr>
                      <th className="py-4 px-4 rounded-tl-xl">ID Fraude</th>
                      <th className="py-4 px-4">Vendedor / Comercio</th>
                      <th className="py-4 px-4">Fecha de Detonación</th>
                      <th className="py-4 px-4 text-right rounded-tr-xl">Monto Absorbido</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(db.ghostLogs || []).map((log: any) => {
                      const vendedor = db.vendedores?.find((v: any) => v.id === log.vendedorId);
                      const client = db.clients?.find((c: any) => c.id === vendedor?.clientId);
                      return (
                        <tr key={log.id} className="border-b border-red-100/50 hover:bg-red-50 transition-colors">
                          <td className="py-4 px-4 font-mono text-xs text-red-900 font-bold">{log.id}</td>
                          <td className="py-4 px-4 font-bold text-red-900">
                            {vendedor?.name || "Desconocido"} <span className="text-xs font-normal opacity-70">({client?.company || "N/A"})</span>
                          </td>
                          <td className="py-4 px-4 text-red-800 font-mono text-xs">{new Date(log.timestamp).toLocaleString()}</td>
                          <td className="py-4 px-4 text-right font-black text-red-600">+{formatUSD(log.amountUSD)}</td>
                        </tr>
                      );
                    })}
                    {(db.ghostLogs || []).length === 0 && <tr><td colSpan={4} className="text-center py-6 text-green-700 font-bold">No se han detectado intentos de anulación. Sistema blindado.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Auditoría de Cierre */}
            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-violet-950 flex items-center gap-2"><Lock className="text-violet-600" /> Auditoría de Cierre (Reportes Z Globales)</h3>
                <div className="flex gap-2">
                  <button onClick={() => showToast("Comando TFHKA Z (SENIAT) enviado al Spooler...", "success")} className="bg-amber-100 text-amber-900 px-4 py-2 rounded-xl font-bold text-sm hover:bg-amber-200 transition-colors cursor-pointer flex items-center gap-2 border border-amber-300">
                    Emitir Z Fiscal
                  </button>
                  <button onClick={() => window.print()} className="bg-violet-900 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-violet-950 transition-colors cursor-pointer flex items-center gap-2 shadow-md">
                    Imprimir Listado
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto rounded-xl border border-violet-100">
                <table className="w-full text-sm text-left">
                  <thead className="bg-violet-50 text-violet-700 uppercase text-xs font-black">
                    <tr>
                      <th className="py-4 px-4 rounded-tl-xl">Comercio</th>
                      <th className="py-4 px-4">Fecha / Vendedor</th>
                      <th className="py-4 px-4">Operaciones</th>
                      <th className="py-4 px-4 text-right rounded-tr-xl">Total USD</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {(db.zReports || []).map((z: any) => {
                      const client = (db.clients || []).find((c: any) => c.id === z.clientId);
                      const vendedor = db.vendedores?.find((v: any) => v.id === z.vendedorId);
                      return (
                        <tr key={z.id} className="border-b border-violet-100 hover:bg-violet-50/50 transition-colors">
                          <td className="py-4 px-4 font-bold text-violet-950">{client?.company || "N/A"}</td>
                          <td className="py-4 px-4 text-slate-500">
                            <span className="block font-mono text-xs">{new Date(z.timestamp).toLocaleString()}</span>
                            <span className="block font-bold text-violet-950 text-xs">Operador: {vendedor?.name || "N/A"}</span>
                          </td>
                          <td className="py-4 px-4 font-mono text-slate-500">{z.txCount} TXs</td>
                          <td className="py-4 px-4 text-right font-black text-emerald-600">{formatUSD(z.totalUSD)}</td>
                        </tr>
                      );
                    })}
                    {(db.zReports || []).length === 0 && <tr><td colSpan={4} className="text-center py-10 text-slate-400 font-bold">No hay reportes Z emitidos aún.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Registro Inmutable de Auditoría */}
            <div className="bg-violet-950 rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-800 p-8 text-white mt-8">
              <h3 className="text-xl font-black mb-6 flex items-center gap-2"><Shield className="text-violet-400" /> Registro Inmutable de Auditoría (Logs)</h3>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {(db.auditLogs || []).slice().reverse().map((log: any) => (
                  <div key={log.id} className="bg-white/5 border border-white/10 p-4 rounded-xl flex items-start gap-4">
                    <div className="bg-violet-600/20 text-violet-400 p-2 rounded-lg border border-violet-500/30">
                      <Terminal size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-200">[{log.action}] <span className="text-slate-400 font-normal">por {log.actor}</span></p>
                      <p className="text-xs text-slate-300 mt-1">{log.details}</p>
                      <p className="text-[10px] text-slate-500 font-mono mt-1">{new Date(log.date).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                {(!db.auditLogs || db.auditLogs.length === 0) && (
                  <p className="text-slate-500 text-sm font-bold text-center py-4">No hay registros de auditoría recientes.</p>
                )}
              </div>
            </div>

            {/* Catálogo Global de Productos */}
            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8">
              <h3 className="text-xl font-black mb-6 text-violet-950 flex items-center gap-2"><Store className="text-violet-600" /> Catálogo Global de Productos</h3>
              <div className="overflow-x-auto max-h-96 rounded-xl border border-violet-100">
                <table className="w-full text-sm text-left">
                  <thead className="bg-violet-50 text-violet-700 uppercase text-xs font-black sticky top-0">
                    <tr>
                      <th className="py-4 px-4 rounded-tl-xl">Producto</th>
                      <th className="py-4 px-4">Comercio</th>
                      <th className="py-4 px-4">Stock</th>
                      <th className="py-4 px-4 text-right rounded-tr-xl">Precio</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {(db.products || []).map((prod: any) => {
                      const client = (db.clients || []).find((c: any) => c.id === prod.clientId);
                      return (
                        <tr key={prod.id} className="border-b border-violet-100 hover:bg-violet-50/50 transition-colors">
                          <td className="py-4 px-4 font-bold text-violet-950">{prod.name}</td>
                          <td className="py-4 px-4 text-slate-500 text-xs">{client?.company || "N/A"}</td>
                          <td className="py-4 px-4 text-slate-500 font-mono">{prod.stock}</td>
                          <td className="py-4 px-4 text-right font-black text-emerald-600">{formatUSD(prod.price)}</td>
                        </tr>
                      );
                    })}
                    {(db.products || []).length === 0 && <tr><td colSpan={4} className="text-center py-10 text-slate-400 font-bold">No hay productos en el ecosistema.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Historial de Auditoría Fiscal (Sincro-Shield) */}
            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8">
              <div className="flex justify-between items-center mb-6 border-b border-violet-100 pb-4">
                <h3 className="text-xl font-black text-violet-950 flex items-center gap-2">
                  <Terminal className="text-violet-600" size={24} /> Trazabilidad Fiscal & Sincro-Shield Logs
                </h3>
                <span className="bg-violet-100 text-violet-700 text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider font-mono">
                  {(db.fiscalLogs || []).length} Logs Totales
                </span>
              </div>
              
              <div className="overflow-x-auto rounded-xl border border-violet-100">
                <table className="w-full text-xs text-left">
                  <thead className="bg-violet-50 text-violet-700 uppercase font-black text-[10px]">
                    <tr>
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Comercio</th>
                      <th className="py-3 px-4">Operador / Cajero</th>
                      <th className="py-3 px-4">Comando Fiscal</th>
                      <th className="py-3 px-4">Detalle / Telemetría</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white text-slate-700 font-medium">
                    {(db.fiscalLogs || []).map((log: any) => {
                      const client = db.clients?.find((c: any) => c.id === log.clientId);
                      return (
                        <tr key={log.id} className="border-b border-violet-100 hover:bg-violet-50/50 transition-colors">
                          <td className="py-3 px-4 font-mono text-slate-500 whitespace-nowrap">{new Date(log.timestamp).toLocaleString()}</td>
                          <td className="py-3 px-4 font-bold text-violet-950">{client?.company || "Central Core"}</td>
                          <td className="py-3 px-4 text-slate-600">{log.cashierName} <span className="text-[9px] text-slate-400 font-mono block">ID: {log.cashierId}</span></td>
                          <td className="py-3 px-4 font-black">
                            <span className={`px-2 py-0.5 rounded text-[10px] ${log.command === "FACTURA FISCAL" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-blue-50 text-blue-700 border border-blue-200"}`}>
                              {log.command}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-slate-500 text-[10px] leading-relaxed">{log.details}</td>
                        </tr>
                      );
                    })}
                    {(db.fiscalLogs || []).length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-8 text-slate-400 font-bold italic font-black">No hay logs fiscales registrados.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {activeTab === "kyc" && (
          <div className="space-y-8 flex flex-col">
            <div className="flex items-center justify-between pb-1">
              <button
                type="button"
                onClick={() => setActiveTab("panel")}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all border border-slate-700 cursor-pointer shadow-sm active:scale-95"
              >
                <ChevronLeft size={16} />
                <span>← Volver al Panel / Explorar</span>
              </button>
            </div>
            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8">
              <h3 className="text-xl font-black mb-6 text-violet-950 flex items-center gap-2"><FileText className="text-violet-600" /> Bóveda KYC (Know Your Customer)</h3>
              <div className="overflow-x-auto rounded-xl border border-violet-100">
                <table className="w-full text-sm text-left">
                  <thead className="bg-violet-50 text-violet-700 uppercase text-xs font-black">
                    <tr>
                      <th className="py-4 px-4 rounded-tl-xl">Usuario / Entidad</th>
                      <th className="py-4 px-4">Rol</th>
                      <th className="py-4 px-4">Dirección Fiscal/Residencial</th>
                      <th className="py-4 px-4 text-center">Docs</th>
                      <th className="py-4 px-4 text-right rounded-tr-xl">Estado KYC</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white">
                    {/* Clientes */}
                    {db.clients?.map((client: any) => (
                      <tr key={client.id} className="border-b border-violet-100 hover:bg-violet-50/50 transition-colors">
                        <td className="py-4 px-4 font-bold text-violet-950">{client.name} <span className="text-xs text-slate-500 font-normal block">{client.company}</span></td>
                        <td className="py-4 px-4 text-xs font-bold text-violet-600">Dueño</td>
                        <td className="py-4 px-4 text-xs text-slate-600 max-w-xs truncate" title={client.kyc_address || client.address}>{client.kyc_address || client.address || "N/A"}</td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex justify-center gap-2">
                            {client.kyc_photo || client.avatar ? <img src={client.kyc_photo || client.avatar} onClick={() => setViewingKycPhoto(client.kyc_photo || client.avatar)} className="w-10 h-10 aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-slate-200" alt="Selfie" title="Ver Selfie/Logo" /> : <span className="p-2.5 text-slate-300 border border-dashed border-slate-200 rounded-lg"><Camera size={16} /></span>}
                            {client.kyc_id_card_img ? <img src={client.kyc_id_card_img} onClick={() => setViewingKycPhoto(client.kyc_id_card_img)} className="w-10 h-10 aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-slate-200" alt="Cédula" title="Ver Cédula/RIF" /> : <span className="p-2.5 text-slate-300 border border-dashed border-slate-200 rounded-lg"><FileText size={16} /></span>}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className={`text-[10px] px-2 py-1 rounded-md font-bold uppercase ${client.kyc_status === 'verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{client.kyc_status || 'verified'}</span>
                        </td>
                      </tr>
                    ))}
                    {/* Promotoras */}
                    {db.promotoras?.map((promo: any) => (
                      <tr key={promo.id} className="border-b border-violet-100 hover:bg-violet-50/50 transition-colors">
                        <td className="py-4 px-4 font-bold text-violet-950">{promo.name}</td>
                        <td className="py-4 px-4 text-xs font-bold text-violet-600">Promotora</td>
                        <td className="py-4 px-4 text-xs text-slate-600 max-w-xs truncate" title={promo.kyc_address}>{promo.kyc_address || "N/A"}</td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex justify-center gap-2">
                            {promo.kyc_photo || promo.avatar ? <img src={promo.kyc_photo || promo.avatar} onClick={() => setViewingKycPhoto(promo.kyc_photo || promo.avatar)} className="w-10 h-10 aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-slate-200" alt="Selfie" title="Ver Selfie" /> : <span className="p-2.5 text-slate-300 border border-dashed border-slate-200 rounded-lg"><Camera size={16} /></span>}
                            {promo.kyc_id_card_img ? <img src={promo.kyc_id_card_img} onClick={() => setViewingKycPhoto(promo.kyc_id_card_img)} className="w-10 h-10 aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-slate-200" alt="Cédula" title="Ver Cédula" /> : <span className="p-2.5 text-slate-300 border border-dashed border-slate-200 rounded-lg"><FileText size={16} /></span>}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className={`text-[10px] px-2 py-1 rounded-md font-bold uppercase ${promo.kyc_status === 'verified' ? 'bg-emerald-100 text-emerald-700' : promo.kyc_status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>{promo.kyc_status || 'verified'}</span>
                        </td>
                      </tr>
                    ))}
                    {/* Customers */}
                    {db.customers?.map((cust: any) => (
                      <tr key={cust.id} className="border-b border-violet-100 hover:bg-violet-50/50 transition-colors">
                        <td className="py-4 px-4 font-bold text-violet-950">{cust.name} <span className="text-xs text-slate-500 font-normal block">{cust.phone}</span></td>
                        <td className="py-4 px-4 text-xs font-bold text-slate-600">Usuario</td>
                        <td className="py-4 px-4 text-xs text-slate-600 max-w-xs truncate" title={cust.kyc_address}>{cust.kyc_address || "N/A"}</td>
                        <td className="py-4 px-4 text-center">
                          <div className="flex justify-center gap-2">
                            {cust.kyc_photo ? <img src={cust.kyc_photo} onClick={() => setViewingKycPhoto(cust.kyc_photo)} className="w-10 h-10 aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-slate-200" alt="Selfie" title="Ver Selfie" /> : <span className="p-2.5 text-slate-300 border border-dashed border-slate-200 rounded-lg"><Camera size={16} /></span>}
                            {cust.kyc_id_card_img ? <img src={cust.kyc_id_card_img} onClick={() => setViewingKycPhoto(cust.kyc_id_card_img)} className="w-10 h-10 aspect-square object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity border border-slate-200" alt="Cédula" title="Ver Cédula" /> : <span className="p-2.5 text-slate-300 border border-dashed border-slate-200 rounded-lg"><FileText size={16} /></span>}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <span className={`text-[10px] px-2 py-1 rounded-md font-bold uppercase ${cust.kyc_status === 'verified' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>{cust.kyc_status || 'verified'}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === "nodos" && (
          <div className="space-y-8 flex flex-col">
            <div className="bg-white shadow-xl shadow-violet-200/50 border border-violet-100 rounded-[2rem] p-8 animate-fade-in">
              <h3 className="text-xl font-black mb-6 text-violet-950 flex items-center gap-2"><QrCode className="text-violet-600" /> Creador de Nodos {KFS_BRAND.productAcronym} (Invitaciones)</h3>
              <p className="text-sm text-slate-500 mb-6">Genera enlaces QR oficiales para registrar nuevos actores en la economía {KFS_BRAND.productAcronym} como tus referidos.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { role: 'registerCustomer', title: 'Invitar Cliente' },
                  { role: 'registerPromo', title: 'Invitar Promotora' },
                  { role: 'register', title: 'Invitar Comercio' },
                  { role: 'registerRider', title: 'Invitar Delivery' }
                ].map((invite, idx) => {
                  let host = '';
                  if (typeof window !== 'undefined') {
                    host = window.location.origin + window.location.pathname;
                  }
                  const url = `${host}?role=${invite.role}&ref=arquitecto`;
                  return (
                    <div key={idx} className="bg-violet-50/50 border border-violet-100 p-6 rounded-2xl flex flex-col items-center text-center shadow-sm placeholder:text-slate-400">
                      <h4 className="font-black text-violet-950 mb-4">{invite.title}</h4>
                      <div className="w-full h-16 bg-violet-100 flex items-center justify-center rounded-xl mb-4 text-violet-600 shadow-sm border border-violet-200">
                        <Users size={32} />
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-violet-100 shadow-sm mb-4">
                        <QRCodeSVG value={url} size={128} bgColor="#ffffff" fgColor="#0c4a6e" level="Q" />
                      </div>
                      <input type="text" readOnly value={url} className="w-full text-[10px] bg-white border border-violet-200 rounded p-2 text-slate-500 mb-2 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-200" />
                      <button onClick={() => { navigator.clipboard.writeText(url); showToast('Enlace copiado', 'success'); }} className="w-full py-2 bg-violet-600 text-white font-bold text-xs rounded hover:bg-violet-700 transition-colors shadow-md shadow-violet-600/30 cursor-pointer">Copiar Enlace</button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Tactical Actions Modals */}
        {activeModal === 'store' && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative p-2 shadow-2xl">
              <button onClick={() => setActiveModal(null)} className="absolute top-6 right-6 z-50 text-gray-400 hover:text-black"><X size={24} /></button>
              <RegisterClientForm onRegister={(data: any, promoId: string, fee: number) => { registerClient(data, promoId, fee); setActiveModal(null); }} onCancel={() => setActiveModal(null)} />
            </div>
          </div>
        )}

        {activeModal === 'store_nitro' && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto relative p-6 shadow-2xl">
              <button onClick={() => setActiveModal(null)} className="absolute top-6 right-6 z-50 text-gray-400 hover:text-black"><X size={24} /></button>
              <div className="space-y-4">
                <div className="border-b border-violet-100 pb-4">
                  <h3 className="text-xl font-black text-violet-950 flex items-center gap-2">
                    <Zap className="text-amber-500 fill-amber-500" /> Crear Tienda Axis Nitro ($20 + 3% Plan)
                  </h3>
                  <p className="text-xs text-slate-500">Registra un comercio con tarifa de 3% y mensualidad de $20 USD.</p>
                </div>
                
                <RegisterClientForm 
                  onRegister={(data: any, promoId: string) => { 
                    registerClient({ 
                      ...data, 
                      subscriptionPlan: "axis_nitro", 
                      subscriptionCost: 20, 
                      fee_tier: "3%" 
                    }, promoId, 0.03); 
                    setActiveModal(null); 
                  }} 
                  onCancel={() => setActiveModal(null)} 
                />
              </div>
            </div>
          </div>
        )}

        {activeModal === 'assign' && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-md p-8 shadow-2xl space-y-6 border border-violet-100">
              <div className="flex justify-between items-center border-b border-violet-100 pb-4">
                <h3 className="text-xl font-black text-violet-950">Asignar Promotora</h3>
                <button onClick={() => setActiveModal(null)} className="cursor-pointer text-slate-400 hover:text-violet-950 transition-colors"><X size={24} /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Comercio (Target)</label>
                  <select value={targetClientId} onChange={e => setTargetClientId(e.target.value)} className="w-full bg-white border border-violet-200 rounded-xl p-3 font-bold text-violet-950 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all placeholder:text-slate-400">
                    <option value="">Seleccione Comercio...</option>
                    {(db.clients || []).map((c: any) => <option key={c.id} value={c.id}>{c.company}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Nueva Promotora</label>
                  <select value={targetPromotoraId} onChange={e => setTargetPromotoraId(e.target.value)} className="w-full bg-white border border-violet-200 rounded-xl p-3 font-bold text-violet-950 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all placeholder:text-slate-400">
                    <option value="">Seleccione Promotora...</option>
                    <option value="none">Sin Promotora (100% {KFS_BRAND.productAcronym})</option>
                    {(db.promotoras || []).filter((p: any) => p.status !== 'pending').map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>
                <button onClick={() => { if (targetClientId && targetPromotoraId) { assignPromotoraToClient(targetClientId, targetPromotoraId === 'none' ? '' : targetPromotoraId); setActiveModal(null); } }} className="w-full bg-violet-600 hover:bg-violet-700 text-white py-4 rounded-xl font-black shadow-lg shadow-violet-600/30 transition-colors cursor-pointer">Aplicar Reasignación</button>
              </div>
            </div>
          </div>
        )}

        {/* ── Storefront Customizer Modal (Arquitecto) ───────────────────── */}
      {customizingClient && (
        <div className="fixed inset-0 bg-black/60 z-[99999] flex items-center justify-center p-4 backdrop-blur-sm" onClick={() => setCustomizingClient(null)}>
          <div className="bg-white rounded-[2rem] w-full max-w-lg relative p-2 shadow-2xl" onClick={e => e.stopPropagation()}>
            <button onClick={() => setCustomizingClient(null)} className="absolute top-4 right-4 text-gray-400 hover:text-violet-900 transition-colors cursor-pointer z-10 border-none bg-transparent">
              <X size={24} />
            </button>
            <StorefrontCustomizer
              client={customizingClient}
              updateStoreSettings={(id: string, settings: any) => {
                updateStoreSettings(id, settings);
                setCustomizingClient(null);
                showToast('✅ Diseño de tienda actualizado.', 'success');
              }}
            />
          </div>
        </div>
      )}

      {activeModal === 'product' && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-md p-8 shadow-2xl space-y-6 border border-violet-100">
              <div className="flex justify-between items-center border-b border-violet-100 pb-4">
                <h3 className="text-xl font-black text-violet-950">Catálogo Global</h3>
                <button onClick={() => setActiveModal(null)} className="cursor-pointer text-slate-400 hover:text-violet-950 transition-colors"><X size={24} /></button>
              </div>
              <div className="space-y-4">
                <input type="text" placeholder="Nombre del Producto" value={globalProdName} onChange={e => setGlobalProdName(e.target.value)} className="w-full bg-white border border-violet-200 rounded-xl p-3 font-bold text-violet-950 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all placeholder:text-slate-400" />
                <input type="number" placeholder="Precio ($ USD)" value={globalProdPrice} onChange={e => setGlobalProdPrice(e.target.value)} className="w-full bg-white border border-violet-200 rounded-xl p-3 font-bold text-violet-950 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all placeholder:text-slate-400" />
                <input type="text" placeholder="Categoría" value={globalProdCategory} onChange={e => setGlobalProdCategory(e.target.value)} className="w-full bg-white border border-violet-200 rounded-xl p-3 font-bold text-violet-950 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all placeholder:text-slate-400" />
                <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer p-3 border border-violet-200 rounded-xl bg-violet-50">
                  <input type="checkbox" id="globalKPoints" className="w-5 h-5 accent-violet-600 rounded" defaultChecked={true} />
                  Permitir pago mixto con {KFS_BRAND.economy.currency} (Lealtad)
                </label>
                <button onClick={() => { 
                  if (globalProdName && globalProdPrice) { 
                    const allowKPoints = (document.getElementById('globalKPoints') as HTMLInputElement)?.checked;
                    addGlobalProduct({ name: globalProdName, priceUSD: parseFloat(globalProdPrice), category: globalProdCategory, allowKPoints }); 
                    setActiveModal(null); 
                  } 
                }} className="w-full bg-violet-600 hover:bg-violet-700 text-white py-4 rounded-xl font-black shadow-lg shadow-violet-600/30 transition-colors cursor-pointer">
                  Inyectar a la Red {KFS_BRAND.productAcronym}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeModal === 'push' && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-md p-8 shadow-2xl space-y-6 border border-violet-100">
              <div className="flex justify-between items-center border-b border-violet-100 pb-4">
                <h3 className="text-xl font-black text-red-600">Alerta Push Network</h3>
                <button onClick={() => setActiveModal(null)} className="cursor-pointer text-slate-400 hover:text-red-600 transition-colors"><X size={24} /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Audiencia Destino</label>
                  <select value={notifTarget} onChange={e => setNotifTarget(e.target.value)} className="w-full bg-white border border-violet-200 rounded-xl p-3 font-bold text-violet-950 focus:outline-none focus:ring-2 focus:ring-violet-300 focus:border-violet-400 transition-all placeholder:text-slate-400">
                    <option value="all">Toda la Red {KFS_BRAND.productAcronym}</option>
                    <option value="dueño">Comercios Afiliados</option>
                    <option value="promotora">Fuerza de Promotoras</option>
                    <option value="vendedor">Terminales (Vendedores)</option>
                  </select>
                </div>
                <input type="text" placeholder="Título Breve" value={notifTitle} onChange={e => setNotifTitle(e.target.value)} className="w-full bg-white border border-red-200 rounded-xl p-3 font-bold text-red-600 focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-red-400 transition-all placeholder:text-red-300" />
                <textarea placeholder="Mensaje de impacto..." value={notifMsg} onChange={e => setNotifMsg(e.target.value)} className="w-full bg-white border border-red-200 rounded-xl p-3 font-bold text-red-600 h-24 resize-none focus:outline-none focus:ring-2 focus:ring-red-300 focus:border-red-400 transition-all placeholder:text-red-300" />
                <button onClick={() => { if (notifTitle && notifMsg) { sendNotification(notifTarget, notifTitle, notifMsg); setActiveModal(null); } }} className="w-full bg-red-600 text-white py-4 rounded-xl font-black shadow-lg shadow-red-600/30 flex justify-center gap-2 items-center hover:bg-red-700 transition-colors cursor-pointer"><Bell size={20} /> Broadcast Instantáneo</button>
              </div>
            </div>
          </div>
        )}

        {viewingKycPhoto && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-fade-in">
            <div className="relative max-w-3xl w-full flex flex-col items-center">
              <button onClick={() => setViewingKycPhoto(null)} className="absolute -top-12 right-0 text-white hover:text-red-400 transition-colors cursor-pointer"><X size={32} /></button>
              <img src={viewingKycPhoto} alt="Visor KYC" className="w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl bg-white/5" />
              <div className="mt-6 flex gap-4 w-full max-w-sm">
                {currentUser?.role === 'core' && (
                  <a href={viewingKycPhoto} download="kfs_kyc_document.jpg" className="flex-1 bg-violet-600 text-white py-3 rounded-xl font-black text-center shadow-md shadow-violet-600/30 hover:scale-105 transition-transform flex items-center justify-center gap-2 cursor-pointer hover:bg-violet-700">
                    <DownloadCloud size={20} /> Descargar Documento
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {assignRiderModal !== null && (
          <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-md p-8 shadow-2xl space-y-6 border border-violet-100">
              <div className="flex justify-between items-center border-b border-violet-100 pb-4">
                <div>
                  <h3 className="text-xl font-black text-violet-950 flex items-center gap-2"><Truck className="text-orange-500" size={22} /> Asignar Rider a Negocio</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Máx. 2 negocios por rider • Máx. 2 riders por negocio</p>
                </div>
                <button onClick={() => { setAssignRiderModal(null); setAssignRiderBusinessId(""); }}><X size={24} className="text-slate-400 hover:text-violet-950 cursor-pointer transition-colors" /></button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Rider Aprobado</label>
                  <select
                    value={assignRiderModal.riderId}
                    onChange={e => {
                      const r = db.riders?.find((r: any) => r.id === e.target.value);
                      setAssignRiderModal({ riderId: e.target.value, riderName: r?.name || "" });
                    }}
                    className="w-full bg-white border border-violet-200 rounded-xl p-3 font-bold text-violet-950 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 transition-all placeholder:text-slate-400"
                  >
                    <option value="">Seleccione un Rider...</option>
                    {(db.riders || []).filter((r: any) => r.status === "approved").map((r: any) => (
                      <option key={r.id} value={r.id} disabled={(r.associatedBusinesses || []).length >= 2}>
                        🛵 {r.name} {(r.associatedBusinesses || []).length >= 2 ? "(Máx. negocios)" : `(${(r.associatedBusinesses || []).length}/2 negocios)`}
                      </option>
                    ))}
                  </select>
                  {(db.riders || []).filter((r: any) => r.status === "approved").length === 0 && (
                    <p className="text-xs text-amber-500 font-bold mt-1">⚠️ No hay riders aprobados. Aprueba un rider primero en la sección de abajo.</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1 block">Negocio Destino</label>
                  <select
                    value={assignRiderBusinessId}
                    onChange={e => setAssignRiderBusinessId(e.target.value)}
                    className="w-full bg-white border border-violet-200 rounded-xl p-3 font-bold text-violet-950 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 transition-all placeholder:text-slate-400"
                  >
                    <option value="">Seleccione un Comercio...</option>
                    {(db.clients || []).map((c: any) => {
                      const bizRiderCount = (db.riders || []).filter((r: any) => (r.associatedBusinesses || []).includes(c.id)).length;
                      const alreadyAssigned = assignRiderModal.riderId && (db.riders || []).find((r: any) => r.id === assignRiderModal.riderId)?.associatedBusinesses?.includes(c.id);
                      return (
                        <option key={c.id} value={c.id} disabled={bizRiderCount >= 2 || !!alreadyAssigned}>
                          🏪 {c.company} {alreadyAssigned ? "(Ya asignado)" : bizRiderCount >= 2 ? "(Máx. riders)" : `(${bizRiderCount}/2 riders)`}
                        </option>
                      );
                    })}
                  </select>
                </div>
                {assignRiderModal.riderId && (() => {
                  const r = db.riders?.find((r: any) => r.id === assignRiderModal.riderId);
                  const bizNames = (r?.associatedBusinesses || []).map((bId: string) => db.clients?.find((c: any) => c.id === bId)?.company).filter(Boolean);
                  return r ? (
                    <div className="bg-orange-50 border border-orange-200 rounded-xl p-3">
                      <p className="text-xs font-black text-orange-700">🛵 {r.name}</p>
                      <p className="text-[10px] text-orange-500 mt-0.5">
                        {bizNames.length > 0 ? `Ya en: ${bizNames.join(", ")}` : "Sin negocios asignados aún"}
                      </p>
                      {r.pagoMovil?.banco && (
                        <p className="text-[10px] text-green-600 font-bold mt-0.5">💳 PM: {r.pagoMovil.banco} · {r.pagoMovil.telefono}</p>
                      )}
                    </div>
                  ) : null;
                })()}
                <button
                  onClick={() => {
                    if (assignRiderModal.riderId && assignRiderBusinessId) {
                      assignRiderToBusiness(assignRiderModal.riderId, assignRiderBusinessId);
                      setAssignRiderModal(null);
                      setAssignRiderBusinessId("");
                    }
                  }}
                  disabled={!assignRiderModal.riderId || !assignRiderBusinessId}
                  className="w-full bg-orange-500 text-white py-4 rounded-xl font-black shadow-lg disabled:opacity-40 disabled:cursor-not-allowed hover:bg-orange-600 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Truck size={18} /> Confirmar Asignación
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === "vista_dios" && (
          <div className="space-y-8 flex flex-col animate-fade-in">
            <div className="flex items-center justify-between pb-1">
              <button
                type="button"
                onClick={() => setActiveTab("panel")}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all border border-slate-700 cursor-pointer shadow-sm active:scale-95"
              >
                <ChevronLeft size={16} />
                <span>← Volver al Panel / Explorar</span>
              </button>
            </div>
            <div className="bg-gradient-to-r from-slate-900 to-violet-950 rounded-[2rem] p-8 shadow-2xl text-white border border-violet-800">
              <h3 className="text-2xl font-black mb-4 flex items-center gap-2 text-white"><Eye className="text-violet-400" /> Vista de Dios (Read-Only)</h3>
              <p className="text-sm text-violet-200 mb-8">Acceso directo a la capa de datos. Todo el ecosistema unificado.</p>
              
              <div className="space-y-8">
                {/* Tabla de Z-Reports (Flujos de Caja) */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <h4 className="text-violet-400 font-black uppercase tracking-widest text-sm mb-4">Flujos de Caja Consolidados (Z-Reports)</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="text-slate-400 border-b border-white/10">
                        <tr>
                          <th className="pb-2">Fecha</th>
                          <th className="pb-2">Comercio</th>
                          <th className="pb-2">Bruto</th>
                          <th className="pb-2">Comisiones {KFS_BRAND.productAcronym}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {db.zReports?.slice().reverse().slice(0, 50).map((z: any) => (
                          <tr key={z.id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="py-3 text-slate-300">{new Date(z.timestamp).toLocaleDateString()}</td>
                            <td className="py-3 text-white font-bold">{z.clientName}</td>
                            <td className="py-3 text-emerald-400 font-bold">{formatUSD(z.totalSalesUSD)}</td>
                            <td className="py-3 text-violet-300 font-bold">{formatUSD(z.kfsFeesOwedUSD)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Tabla de Usuarios Activos */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <h4 className="text-violet-400 font-black uppercase tracking-widest text-sm mb-4">Usuarios Activos en Red</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-black/50 p-4 rounded-xl border border-white/5">
                      <span className="text-[10px] text-slate-400 block uppercase">Dueños</span>
                      <span className="text-2xl font-black text-white">{db.clients?.length || 0}</span>
                    </div>
                    <div className="bg-black/50 p-4 rounded-xl border border-white/5">
                      <span className="text-[10px] text-slate-400 block uppercase">Promotoras</span>
                      <span className="text-2xl font-black text-white">{db.promotoras?.length || 0}</span>
                    </div>
                    <div className="bg-black/50 p-4 rounded-xl border border-white/5">
                      <span className="text-[10px] text-slate-400 block uppercase">Delivery</span>
                      <span className="text-2xl font-black text-white">{db.riders?.length || 0}</span>
                    </div>
                    <div className="bg-black/50 p-4 rounded-xl border border-white/5">
                      <span className="text-[10px] text-slate-400 block uppercase">Consumidores</span>
                      <span className="text-2xl font-black text-white">{db.customers?.length || 0}</span>
                    </div>
                  </div>
                </div>

                {/* Tabla de Últimas Transacciones */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                  <h4 className="text-violet-400 font-black uppercase tracking-widest text-sm mb-4">Pipeline de Transacciones</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-mono">
                      <thead className="text-slate-400 border-b border-white/10">
                        <tr>
                          <th className="pb-2">Fecha</th>
                          <th className="pb-2">Comprador</th>
                          <th className="pb-2">{KFS_BRAND.modules.marketplace}</th>
                          <th className="pb-2">Total USD</th>
                          <th className="pb-2">Método</th>
                        </tr>
                      </thead>
                      <tbody>
                        {db.transactions?.slice().reverse().slice(0, 50).map((t: any) => (
                          <tr key={t.id} className="border-b border-white/5 hover:bg-white/5">
                            <td className="py-3 text-slate-300">{new Date(t.timestamp).toLocaleTimeString()}</td>
                            <td className="py-3 text-slate-400">{t.customerName || t.customerPhone}</td>
                            <td className="py-3 text-white">{t.clientName}</td>
                            <td className="py-3 text-emerald-400 font-bold">{formatUSD(t.totalUSD)}</td>
                            <td className="py-3 text-slate-500 text-[10px] uppercase">{t.paymentMethod}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {viewingCandidateCv && (
          <CvViewerModal
            isOpen={!!viewingCandidateCv}
            onClose={() => setViewingCandidateCv(null)}
            candidate={viewingCandidateCv}
          />
        )}


        {activeTab === "db_manager" && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex items-center justify-between pb-1">
              <button
                type="button"
                onClick={() => setActiveTab("panel")}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all border border-slate-700 cursor-pointer shadow-sm active:scale-95"
              >
                <ChevronLeft size={16} />
                <span>← Volver al Panel / Explorar</span>
              </button>
            </div>
            <DatabaseManagerWidget 
              db={db}
              deleteClient={deleteClient}
              deleteCustomer={deleteCustomer}
              deletePromotora={deletePromotora}
              deleteVendedor={deleteVendedor}
              rejectRider={rejectRider}
              showToast={showToast}
              setActiveTab={setActiveTab}
            />
          </div>
        )}

        {activeTab === "axis_nitro_pos" && (
          <div className="animate-fade-in relative z-10 pb-16">
            <AxisNitroPOS />
          </div>
        )}

        
          {activeTab === "logistica_riders" && (() => {
            const pendingOrders = (db.transactions || []).filter((tx: any) => tx.shippingStatus === "pending" || (tx.requiresDelivery === true && tx.shippingStatus !== "dispatched" && tx.shippingStatus !== "delivered"));
            
            return (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center bg-violet-950/30 p-6 rounded-[2rem] border border-violet-500/20 backdrop-blur-md">
                <div>
                  <h3 className="text-2xl font-black text-white flex items-center gap-3">
                    <Truck className="text-violet-400" size={32} /> Central de Logística (Nitro Riders)
                  </h3>
                  <p className="text-violet-200 mt-2">Asignación de despachos y gestión de flota en tiempo real.</p>
                </div>
                <div className="bg-violet-900/50 p-4 rounded-xl text-center border border-violet-500/30">
                  <span className="block text-3xl font-black text-violet-300">
                    {pendingOrders.length}
                  </span>
                  <span className="text-[10px] uppercase font-bold text-violet-400 tracking-wider">Pendientes</span>
                </div>
              </div>

              <div className="bg-[#0f041a] rounded-[2rem] p-6 md:p-8 border border-white/5 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
                <h4 className="font-bold text-lg text-white mb-6 flex items-center gap-2">
                  <Package className="text-violet-500" /> Órdenes por Despachar
                </h4>

                <div className="space-y-4 relative z-10">
                  {pendingOrders.map((tx: any) => (
                    <div key={tx.id} className="bg-white/5 border border-white/10 p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/10 transition-colors">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-sm text-violet-300 font-bold">{tx.id.slice(0, 8).toUpperCase()}</span>
                          <span className="bg-amber-500/20 text-amber-300 text-[10px] px-2 py-0.5 rounded-full font-bold border border-amber-500/30">PENDIENTE DE ENVÍO</span>
                        </div>
                        <span className="text-white font-bold">{tx.buyerName || 'Cliente B2B'} - {formatUSD(tx.amount || 0)}</span>
                        <span className="text-xs text-slate-400 flex items-center gap-1"><MapPin size={12} /> {tx.shippingAddress || 'Dirección de envío no especificada'}</span>
                      </div>
                      
                      <div className="flex flex-col sm:flex-row gap-2 items-center">
                        <select 
                          className="bg-black/40 border border-violet-500/30 text-white text-sm rounded-xl px-4 py-2 focus:outline-none focus:border-violet-500 min-w-[200px]"
                          value={selectedRidersForDispatch[tx.id] || ""}
                          onChange={(e) => {
                            const riderId = e.target.value;
                            setSelectedRidersForDispatch((prev) => ({ ...prev, [tx.id]: riderId }));
                          }}
                        >
                          <option value="" disabled>Asignar a Nitro Rider...</option>
                          {(db.riders || []).filter((r: any) => r.status === "approved").map((rider: any) => (
                            <option key={rider.id} value={rider.id}>🚀 {rider.name} ({rider.plate || 'Moto'})</option>
                          ))}
                        </select>
                        {selectedRidersForDispatch[tx.id] && (
                          <button
                            type="button"
                            onClick={() => {
                              dispatchOrder(tx.id, selectedRidersForDispatch[tx.id]);
                              setSelectedRidersForDispatch((prev) => {
                                const copy = { ...prev };
                                delete copy[tx.id];
                                return copy;
                              });
                            }}
                            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black cursor-pointer border-none shadow-md transition-colors whitespace-nowrap"
                          >
                            ✓ Despachar Orden
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {pendingOrders.length === 0 && (
                    <div className="text-center py-12 border-2 border-dashed border-white/10 rounded-2xl">
                      <CheckCircle className="mx-auto text-emerald-500 mb-3 opacity-50" size={48} />
                      <p className="text-slate-400 font-bold">No hay despachos pendientes.</p>
                      <p className="text-xs text-slate-500 mt-1">Tu flota está al día.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            );
          })()}

        {activeTab === "sales_landing" && (
          <div className="animate-fade-in relative z-10 pb-20">
            <div className="flex items-center justify-between pb-3">
              <button
                type="button"
                onClick={() => setActiveTab("panel")}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-all border border-slate-700 cursor-pointer shadow-sm active:scale-95"
              >
                <ChevronLeft size={16} />
                <span>← Volver al Panel / Explorar</span>
              </button>
            </div>
            <SalesLandingWidget />
          </div>
        )}

        {activeTab === "cupones" && (
          <div className="space-y-8 flex flex-col animate-fade-in pb-20 relative z-10">
            <div className="bg-white rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100 p-8">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-violet-950 flex items-center gap-2"><Tag size={20} className="text-violet-600" /> Sistema de Cupones Globales / Locales</h3>
                <span className="bg-violet-100 text-violet-700 text-xs font-black px-3 py-1 rounded-full">{(db.coupons || []).length} Cupones</span>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Crear Cupón Form */}
                <div className="bg-violet-50/50 border border-violet-100 p-6 rounded-2xl space-y-4">
                  <h4 className="font-black text-violet-950 text-sm">Crear Nuevo Cupón</h4>
                  
                  <div className="space-y-3 text-violet-950">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Código del Cupón</label>
                      <input type="text" id="newCoupCode" placeholder="Ej: DESC10" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-black text-violet-950 uppercase focus:outline-none" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Tipo Descuento</label>
                        <select id="newCoupType" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-bold text-violet-950 focus:outline-none">
                          <option value="percentage">Porcentaje (%)</option>
                          <option value="fixed">Fijo ($ USD)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Valor</label>
                        <input type="number" id="newCoupVal" placeholder="Ej: 10" step="0.01" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-bold text-violet-950 focus:outline-none" />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Ámbito (Scope)</label>
                        <select id="newCoupScope" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-bold text-violet-950 focus:outline-none" onChange={(e) => {
                          const el = document.getElementById("newCoupClientDiv");
                          if (el) el.style.display = e.target.value === "client" ? "block" : "none";
                        }}>
                          <option value="global">Global (Red)</option>
                          <option value="client">Comercio Específico</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Límite Usos</label>
                        <input type="number" id="newCoupMax" placeholder="Sin límite" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-bold text-violet-950 focus:outline-none" />
                      </div>
                    </div>
                    
                    <div id="newCoupClientDiv" style={{ display: "none" }} className="space-y-1">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Comercio Target</label>
                      <select id="newCoupClientId" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-bold text-violet-950 focus:outline-none">
                        {db.clients?.map((c: any) => <option key={c.id} value={c.id}>{c.company}</option>)}
                      </select>
                    </div>
                    
                    <button onClick={() => {
                      const codeEl = document.getElementById("newCoupCode") as HTMLInputElement;
                      const typeEl = document.getElementById("newCoupType") as HTMLSelectElement;
                      const valEl = document.getElementById("newCoupVal") as HTMLInputElement;
                      const scopeEl = document.getElementById("newCoupScope") as HTMLSelectElement;
                      const maxEl = document.getElementById("newCoupMax") as HTMLInputElement;
                      const clientEl = document.getElementById("newCoupClientId") as HTMLSelectElement;
                      
                      const code = codeEl?.value;
                      const type = typeEl?.value;
                      const val = parseFloat(valEl?.value);
                      const scope = scopeEl?.value;
                      const maxUsesRaw = maxEl?.value;
                      const clientId = clientEl?.value;
                      
                      if (!code?.trim() || isNaN(val) || val <= 0) {
                        showToast("Completa los campos con valores válidos.", "error");
                        return;
                      }
                      
                      const maxUses = maxUsesRaw ? parseInt(maxUsesRaw) : undefined;
                      createCoupon({
                        code,
                        discountType: type,
                        discountValue: val,
                        scope,
                        clientId: scope === "client" ? clientId : undefined,
                        maxUses
                      });
                      
                      // Clear inputs
                      if (codeEl) codeEl.value = "";
                      if (valEl) valEl.value = "";
                      if (maxEl) maxEl.value = "";
                    }} className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white font-black text-xs rounded-xl shadow-md transition-colors cursor-pointer border-none mt-2">
                      Generar Cupón Autorizado
                    </button>
                  </div>
                </div>
                
                {/* Listar Cupones */}
                <div className="lg:col-span-2 overflow-x-auto rounded-xl border border-violet-100">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-violet-50 text-violet-700 uppercase font-black">
                      <tr>
                        <th className="py-3 px-4">Código</th>
                        <th className="py-3 px-4">Descuento</th>
                        <th className="py-3 px-4">Ámbito / Comercio</th>
                        <th className="py-3 px-4 text-center">Usos</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white font-medium">
                      {(db.coupons || []).map((c: any) => {
                        const client = c.scope === "client" ? db.clients?.find((cl: any) => cl.id === c.clientId) : null;
                        return (
                          <tr key={c.id} className="border-b border-violet-100 hover:bg-violet-50/50">
                            <td className="py-3 px-4 font-black text-violet-950">{c.code}</td>
                            <td className="py-3 px-4 text-slate-700">{c.discountType === "percentage" ? `${c.discountValue}%` : `$${c.discountValue.toFixed(2)}`}</td>
                            <td className="py-3 px-4 text-slate-500">
                              {c.scope === "global" ? (
                                <span className="bg-violet-100 text-violet-700 px-2 py-0.5 rounded text-[10px] font-bold">Global (Red)</span>
                              ) : (
                                <span className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-[10px] font-bold font-black">Local: {client?.company || c.clientId}</span>
                              )}
                            </td>
                            <td className="py-3 px-4 text-center text-slate-600 font-mono">
                              {c.usesCount} {c.maxUses ? `/ ${c.maxUses}` : ""}
                            </td>
                            <td className="py-3 px-4 text-right space-x-2">
                              <button onClick={() => toggleCouponActive(c.id)} className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer border ${c.isActive ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200"}`}>
                                {c.isActive ? "Activo" : "Inactivo"}
                              </button>
                              <button onClick={() => deleteCoupon(c.id)} className="p-1 text-red-500 hover:text-red-700 border-none bg-transparent cursor-pointer inline-flex items-center justify-center align-middle">
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {(db.coupons || []).length === 0 && <tr><td colSpan={5} className="text-center py-6 text-slate-400 font-bold italic">No hay cupones emitidos.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "tienda_oficial" && (
          <div className="space-y-8 flex flex-col animate-fade-in pb-20">
            <div className="bg-gradient-to-r from-slate-900 to-violet-950 rounded-[2rem] p-8 shadow-2xl text-white border border-violet-800">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h3 className="text-2xl font-black flex items-center gap-2 text-white">
                    <Tag className="text-pink-400" /> Tienda Oficial & Catálogo Nitro Market
                  </h3>
                  <p className="text-sm text-violet-200 mt-1">Gestión de productos oficiales y ofertas exclusivas de KFS OS.</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      let oficialStore = db.clients?.find((c: any) => c.id === "kfs-express");
                      if (!oficialStore) {
                        oficialStore = {
                          ...initialDB.clients[0],
                          storeSettings: {
                            ...(initialDB.clients[0].storeSettings || {}),
                            themeColor: "#7C3AED"
                          }
                        };
                        if (setDb) {
                          setDb((prev: any) => ({
                            ...prev,
                            clients: [...(prev.clients || []), oficialStore]
                          }));
                        }
                        showToast("Tienda matriz recreada y accedida con éxito.", "success");
                      }
                      impersonateClient(oficialStore);
                    }}
                    className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-black text-xs transition-all border border-white/15 cursor-pointer flex items-center gap-2"
                  >
                    <Database size={16} className="text-violet-300" /> Acceder como Dueño
                  </button>
                  <button 
                    onClick={() => setView("marketplace")}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-violet-600 text-white font-black text-xs hover:scale-105 transition-all shadow-lg shadow-pink-500/20 border-none cursor-pointer flex items-center gap-2"
                  >
                    <ShoppingCart size={16} /> Ver Nitro Market en Vivo
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Formulario Nuevo Producto */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                  <h4 className="text-pink-400 font-black uppercase tracking-widest text-xs">Agregar Producto a Tienda Oficial</h4>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Nombre del Producto</label>
                      <input 
                        type="text" 
                        placeholder="Ej: Licencia Pro KFS" 
                        value={globalProdName} 
                        onChange={e => setGlobalProdName(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Precio ($ USD)</label>
                      <input 
                        type="number" 
                        placeholder="37.50" 
                        value={globalProdPrice} 
                        onChange={e => setGlobalProdPrice(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Categoría</label>
                      <input 
                        type="text" 
                        placeholder="Ej: Licencias / Hardware" 
                        value={globalProdCategory} 
                        onChange={e => setGlobalProdCategory(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-pink-500"
                      />
                    </div>
                    <button 
                      onClick={() => {
                        if (!globalProdName || !globalProdPrice) {
                          showToast("Nombre y precio son obligatorios", "error");
                          return;
                        }
                        addGlobalProduct(globalProdName, Number(globalProdPrice), globalProdCategory || "General");
                        setGlobalProdName("");
                        setGlobalProdPrice("");
                        setGlobalProdCategory("");
                        showToast("Producto agregado a la Tienda Oficial", "success");
                      }}
                      className="w-full py-3 bg-pink-600 hover:bg-pink-500 text-white font-black text-xs rounded-xl transition-all shadow-lg shadow-pink-600/30 border-none cursor-pointer"
                    >
                      Publicar Producto
                    </button>
                  </div>
                </div>

                {/* Catálogo de Productos Publicados */}
                <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                  <h4 className="text-white font-black uppercase tracking-widest text-xs flex justify-between items-center">
                    <span>Productos Oficiales Publicados</span>
                    <span className="bg-pink-500/20 text-pink-300 px-3 py-1 rounded-full text-[10px] font-mono">
                      {(db.products || []).filter((p: any) => p.clientId === "kfs-express").length} ítems
                    </span>
                  </h4>

                  <div className="space-y-3 max-h-[500px] overflow-y-auto">
                    {(db.products || []).filter((p: any) => p.clientId === "kfs-express").map((prod: any) => (
                      <div key={prod.id} className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          {prod.image ? (
                            <img src={prod.image} alt={prod.name} className="w-12 h-12 object-cover rounded-lg border border-slate-700" />
                          ) : (
                            <div className="w-12 h-12 bg-pink-950/50 border border-pink-800/40 rounded-lg flex items-center justify-center text-pink-400 font-bold text-xs">
                              KFS
                            </div>
                          )}
                          <div>
                            <p className="text-xs font-black text-white">{prod.name}</p>
                            <p className="text-[10px] text-pink-400 font-mono font-bold">${prod.priceUSD} USD</p>
                            <span className="text-[9px] text-slate-500 uppercase">{prod.category || "General"}</span>
                          </div>
                        </div>

                        <button 
                          onClick={() => {
                            setCoreConfirmModal({
                              title: '¿Eliminar producto oficial?',
                              message: `Se eliminará '${prod.name}' del catálogo global de Nitro Market.`,
                              confirmLabel: 'Eliminar Producto',
                              onConfirm: () => {
                                setDb((prev: any) => ({
                                  ...prev,
                                  products: prev.products.filter((p: any) => p.id !== prod.id)
                                }));
                                showToast("Producto eliminado", "success");
                              }
                            });
                          }}
                          className="p-2 text-red-400 hover:text-red-300 hover:bg-red-950/30 rounded-lg border-none bg-transparent cursor-pointer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "equipo" && (
          <div className="space-y-8 flex flex-col animate-fade-in pb-20">
            <div className="bg-gradient-to-r from-slate-900 to-violet-950 rounded-[2rem] p-8 shadow-2xl text-white border border-violet-800">
              <h3 className="text-2xl font-black mb-4 flex items-center gap-2 text-white"><Users className="text-violet-400" /> Gestión de Equipo (Modo Dios)</h3>
              <p className="text-sm text-violet-200 mb-8">Administra el personal que tiene acceso a las herramientas administrativas y define sus permisos específicos.</p>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Formulario Agregar Miembro */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                  <h4 className="text-violet-400 font-black uppercase tracking-widest text-sm mb-2">Registrar Miembro de Equipo</h4>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Nombre del Miembro</label>
                      <input
                        type="text"
                        placeholder="Ej: Juan Pérez"
                        value={newMemberName}
                        onChange={e => setNewMemberName(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Clave de Acceso</label>
                      <input
                        type="password"
                        placeholder="Ej: 123456"
                        value={newMemberPass}
                        onChange={e => setNewMemberPass(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-2">Permisos Autorizados</label>
                      <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto bg-black/30 p-3 rounded-xl border border-white/5">
                        {[
                          { id: "panel", label: "Panel Principal" },
                          { id: "sales_landing", label: "Presentación Ventas" },
                          { id: "cupones", label: "Gestión de Cupones" },
                          { id: "red", label: `Red ${KFS_BRAND.productAcronym}` },
                          { id: "soporte", label: "Soporte Técnico" },
                          { id: "auditoria", label: "Auditoría de Red" },
                          { id: "kyc", label: "Bóveda KYC" },
                          { id: "nodos", label: `Nodos ${KFS_BRAND.productAcronym}` },
                          { id: "vista_dios", label: "Vista Dios (DB Read)" },
                          { id: "axis_nitro_pos", label: "POS Demo" },
                          { id: "db_manager", label: "Gestión DB" },
                          { id: "equipo", label: "Gestión de Equipo" },
                          { id: "tienda_oficial", label: "Tienda Oficial" },
                          { id: "logistica_riders", label: "Logística Riders" }
                        ].map(perm => (
                          <label key={perm.id} className="flex items-center gap-2 text-[11px] text-slate-300 hover:text-white cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={newMemberPermissions.includes(perm.id)}
                              onChange={() => {
                                if (newMemberPermissions.includes(perm.id)) {
                                  setNewMemberPermissions(newMemberPermissions.filter(p => p !== perm.id));
                                } else {
                                  setNewMemberPermissions([...newMemberPermissions, perm.id]);
                                }
                              }}
                              className="rounded border-white/10 text-violet-600 focus:ring-0 focus:ring-offset-0 bg-transparent cursor-pointer"
                            />
                            {perm.label}
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <button
                      onClick={() => {
                        if (!newMemberName.trim() || !newMemberPass.trim()) {
                          showToast("Por favor completa el nombre y la clave de acceso.", "error");
                          return;
                        }
                        const exists = (db.kreatekCore?.team || []).some((m: any) => m.name.toLowerCase() === newMemberName.trim().toLowerCase());
                        if (exists) {
                          showToast("Ya existe un miembro de equipo con ese nombre.", "error");
                          return;
                        }
                        const member = {
                          name: newMemberName.trim(),
                          password: newMemberPass.trim(),
                          permissions: newMemberPermissions
                        };
                        setDb((prev: any) => {
                          const currentCore = prev.kreatekCore || {};
                          const currentTeam = currentCore.team || [];
                          return {
                            ...prev,
                            kreatekCore: {
                              ...currentCore,
                              team: [...currentTeam, member]
                            }
                          };
                        });
                        showToast(`Miembro de equipo '${newMemberName}' registrado con éxito.`, "success");
                        setNewMemberName("");
                        setNewMemberPass("");
                        setNewMemberPermissions([]);
                      }}
                      className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white text-xs font-black rounded-xl transition-all shadow-md active:scale-95 border-none cursor-pointer"
                    >
                      Añadir al Equipo
                    </button>
                  </div>
                </div>
                
                {/* Lista de Miembros */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
                  <h4 className="text-violet-400 font-black uppercase tracking-widest text-sm mb-2">Miembros de Equipo Activos</h4>
                  
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {!(db.kreatekCore?.team?.length > 0) ? (
                      <p className="text-xs text-slate-400 italic">No hay miembros registrados todavía. Usa el formulario de la izquierda.</p>
                    ) : (
                      db.kreatekCore.team.map((m: any, idx: number) => (
                        <div key={idx} className="bg-black/40 border border-white/5 p-4 rounded-xl flex justify-between items-center">
                          <div className="space-y-1.5 flex-1 pr-4">
                            <p className="text-xs font-black text-white">{m.name}</p>
                            <p className="text-[10px] font-mono text-slate-400">Clave: ••••••</p>
                            <div className="flex flex-wrap gap-1">
                              {(m.permissions || []).map((p: string) => (
                                <span key={p} className="text-[10px] font-black uppercase tracking-wide px-2 py-0.5 bg-violet-950/50 text-violet-300 rounded-md border border-violet-800/30">
                                  {p}
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          <button
                            onClick={() => {
                              setCoreConfirmModal({
                                title: '¿Eliminar miembro de equipo?',
                                message: `Se revocará el acceso administrativo de '${m.name}'.`,
                                confirmLabel: 'Eliminar Miembro',
                                onConfirm: () => {
                                  setDb((prev: any) => {
                                    const currentCore = prev.kreatekCore || {};
                                    const currentTeam = currentCore.team || [];
                                    return {
                                      ...prev,
                                      kreatekCore: {
                                        ...currentCore,
                                        team: currentTeam.filter((x: any) => x.name !== m.name)
                                      }
                                    };
                                  });
                                  showToast(`Miembro de equipo '${m.name}' eliminado.`, "success");
                                }
                              });
                            }}
                            className="p-2 text-red-400 hover:text-red-600 hover:bg-red-500/10 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
              </div>
            </div>
          </div>
        </div>
        )}

        {activeTab === "descargas_apk" && (
          <div className="space-y-8 flex flex-col animate-fade-in pb-20">
            <div className="bg-gradient-to-r from-slate-900 to-violet-950 rounded-[2rem] p-8 shadow-2xl text-white border border-violet-800 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                  <h3 className="text-2xl font-black flex items-center gap-2 text-white">
                    <Smartphone className="text-violet-400" /> Centro de Distribución APK & PWA
                  </h3>
                  <p className="text-sm text-violet-200 mt-1">Comparte y descarga las aplicaciones móviles de KFS-OS.</p>
                </div>
                <button
                  onClick={() => {
                    const shareUrl = `${window.location.origin}/download-apk`;
                    navigator.clipboard.writeText(shareUrl);
                    showToast("Enlace copiado al portapapeles.", "success");
                  }}
                  className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-black rounded-xl transition-all shadow-md active:scale-95 border-none cursor-pointer flex items-center gap-1.5"
                >
                  🔗 Copiar Enlace Público
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* QR Code de Descarga */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col items-center justify-center text-center space-y-4">
                  <span className="text-violet-400 font-black uppercase tracking-widest text-xs">Acceso Móvil Rápido</span>
                  <div className="bg-white p-4 rounded-2xl shadow-lg">
                    <QRCodeSVG value={`${window.location.origin}/download-apk`} size={160} />
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Escanea este código con cualquier teléfono celular para ir directo al portal de descarga del APK e instalación.
                  </p>
                </div>

                {/* Accesos Especiales */}
                <div className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-6 space-y-6">
                  <div>
                    <h4 className="text-white font-bold text-sm flex items-center gap-2 mb-2">
                      ⚡ Enlace Modo Dios (WebView / S25 Ultra)
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed mb-3">
                      Este enlace está pre-configurado para saltar los logins y abrir directamente tu panel de control maestro. Ideal para configurarlo dentro de tu APK del S25 Ultra.
                    </p>
                    <div className="flex gap-2 items-center bg-black/40 p-3 rounded-xl border border-white/5 font-mono text-[10px] text-violet-300 break-all select-all">
                      {window.location.origin}/?mode=god
                    </div>
                  </div>

                  <div>
                    <h4 className="text-white font-bold text-sm flex items-center gap-2 mb-2">
                      📲 Cómo Subir tu APK Directo a la Nube
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Una vez que compiles tu APK en Android Studio, sube el archivo a tu Supabase Storage en el bucket <strong>kfs-assets</strong> con el nombre de archivo <strong>kfs-os.apk</strong>. La página de descargas lo servirá automáticamente como descarga directa.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "multi_tenant" && (
          <div className="space-y-8 flex flex-col animate-fade-in pb-20">
            <MultiTenantManager isArchitect={true} />
          </div>
        )}
      </div>


      {/* FIXED BOTTOM NAVIGATION - SLEEK 5-ICON STATIC BAR (LIKE SCREENSHOT) */}
      <div className="fixed bottom-0 inset-x-0 z-50 bg-[#1A1A1A] border-t border-white/5 py-4 px-6 safe-pb shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
        <div className="max-w-md mx-auto flex items-center justify-between">
          {[
            { id: "panel", icon: Activity, label: "Explorar" },
            { id: "red", icon: Store, label: "Red", badge: (db.riders?.filter((r: any) => r.status === "pending") || []).length },
            { id: "tienda_oficial", icon: Tag, label: "Tienda" },
            { id: "soporte", icon: Bell, label: "Soporte", badge: (db.supportTickets || []).filter((t: any) => t.status === 'open').length },
            { id: "equipo", icon: Users, label: "Perfil" }
          ].filter(tab => {
            if (currentUser.isTeamMember) {
              return currentUser.permissions?.includes(tab.id);
            }
            return true;
          }).map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex flex-col items-center justify-center p-2 rounded-full cursor-pointer transition-all duration-300 border-none bg-transparent ${
                  isActive ? 'text-pink-500 scale-110' : 'text-slate-500 hover:text-white'
                }`}
              >
                <div className="relative">
                  <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                  {tab.badge ? (
                    <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[9px] font-black w-4 h-4 flex items-center justify-center rounded-full border-2 border-[#1A1A1A]">
                      {tab.badge}
                    </span>
                  ) : null}
                  {isActive && (
                    <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-1 h-1 bg-pink-500 rounded-full"></span>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Interactive Modal: Crear Promotora (Manual) */}
      {activeModal === "registerPromo" && (
        <div className="fixed inset-0 z-[99999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-violet-100 rounded-3xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 border-none bg-transparent cursor-pointer text-lg"
            >
              ✕
            </button>
            <RegisterPromotoraForm 
              onRegister={(data: any) => {
                registerPromotora(data);
                setActiveModal(null);
                showToast("Promotora creada e inscrita exitosamente", "success");
              }} 
              onCancel={() => setActiveModal(null)} 
            />
          </div>
        </div>
      )}

      {/* Interactive Modal: Crear Comercio (Nuevo Nodo) */}
      {activeModal === "register" && (
        <div className="fixed inset-0 z-[99999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border border-violet-100 rounded-3xl p-6 sm:p-8 w-full max-w-lg shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 border-none bg-transparent cursor-pointer text-lg z-10"
            >
              ✕
            </button>
            <RegisterClientForm 
              onRegister={(formData: any, refCode: any, feePct: any) => {
                registerClient(formData, refCode, feePct);
                setActiveModal(null);
                showToast("Comercio creado e inscrito exitosamente", "success");
              }} 
              onCancel={() => setActiveModal(null)} 
            />
          </div>
        </div>
      )}

      {/* Interactive Modal: Push Global (Notificar Red) */}
      {activeModal === "notificaciones" && (
        <div className="fixed inset-0 z-[99999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border border-violet-500/30 rounded-3xl p-6 sm:p-8 w-full max-w-lg text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white border-none bg-transparent cursor-pointer text-lg"
            >
              ✕
            </button>
            <h3 className="text-xl font-black text-white mb-2 flex items-center gap-2">
              <Send className="text-cyan-400" /> Push Broadcast Global
            </h3>
            <p className="text-xs text-slate-400 mb-6">Emite un anuncio emergente o alerta nativa a todos los usuarios de la plataforma.</p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-black text-amber-400 uppercase tracking-widest mb-1">1. Audiencia Objetivo</label>
                <select 
                  value={notifTarget} 
                  onChange={e => setNotifTarget(e.target.value)}
                  className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-violet-600 cursor-pointer shadow-sm"
                >
                  <option value="all">📢 Todos los Usuarios de la Red</option>
                  <option value="dueño">🏪 Solo Dueños de Comercio</option>
                  <option value="promotora">🛡️ Solo Promotoras Oficiales</option>
                  <option value="customer">🛒 Solo Clientes Consumidores</option>
                  <option value="rider">🛵 Solo Flotilla de Riders</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-amber-400 uppercase tracking-widest mb-1">2. Título de la Notificación</label>
                <input 
                  type="text" 
                  placeholder="Ej: ¡Nueva Tasa BCV Actualizada!" 
                  value={notifTitle} 
                  onChange={e => setNotifTitle(e.target.value)}
                  className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-3 text-xs placeholder:text-slate-400 focus:outline-none focus:border-violet-600 shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-amber-400 uppercase tracking-widest mb-1">3. Mensaje del Anuncio</label>
                <textarea 
                  placeholder="Escribe el cuerpo del mensaje..." 
                  value={notifMsg} 
                  onChange={e => setNotifMsg(e.target.value)}
                  className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-3 text-xs placeholder:text-slate-400 focus:outline-none focus:border-violet-600 h-20 resize-none shadow-sm"
                />
              </div>

              {/* Acciones de Redirección */}
              <div>
                <label className="block text-xs font-black text-amber-400 uppercase tracking-widest mb-1">4. Acción de Redirección al hacer Clic</label>
                <select 
                  value={notifDestType} 
                  onChange={e => {
                    setNotifDestType(e.target.value);
                    setNotifDestVal("");
                  }}
                  className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-violet-600 cursor-pointer shadow-sm"
                >
                  <option value="none">🚫 Sin Redirección (Notificación Informativa)</option>
                  <option value="product">🛍️ Redirigir a Producto del Catálogo (Nitro Market)</option>
                  <option value="store">🏪 Redirigir a Tienda / Comercio Específico</option>
                  <option value="url">🌐 Redirigir a Enlace Externo (URL / Landing)</option>
                </select>
              </div>

              {/* Redirección: Producto */}
              {notifDestType === "product" && (
                <div className="animate-fade-in">
                  <label className="block text-[10px] text-slate-300 font-bold uppercase tracking-wider mb-1">Seleccionar Producto Destino</label>
                  <select 
                    value={notifDestVal}
                    onChange={e => setNotifDestVal(e.target.value)}
                    className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-600 cursor-pointer"
                  >
                    <option value="">-- Selecciona un Producto --</option>
                    {(db.products || []).map((p: any) => (
                      <option key={p.id} value={p.id}>
                        {p.name} (${p.priceUSD} USD)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Redirección: Comercio */}
              {notifDestType === "store" && (
                <div className="animate-fade-in">
                  <label className="block text-[10px] text-slate-300 font-bold uppercase tracking-wider mb-1">Seleccionar Comercio Destino</label>
                  <select 
                    value={notifDestVal}
                    onChange={e => setNotifDestVal(e.target.value)}
                    className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-violet-600 cursor-pointer"
                  >
                    <option value="">-- Selecciona un Comercio --</option>
                    {(db.clients || []).map((c: any) => (
                      <option key={c.id} value={c.id}>
                        {c.company || c.name || c.id}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Redirección: URL Externa */}
              {notifDestType === "url" && (
                <div className="animate-fade-in">
                  <label className="block text-[10px] text-slate-300 font-bold uppercase tracking-wider mb-1">Escribir URL Externa</label>
                  <input 
                    type="url" 
                    placeholder="https://tudominio.com/oferta" 
                    value={notifDestVal} 
                    onChange={e => setNotifDestVal(e.target.value)}
                    className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-2.5 text-xs placeholder:text-slate-400 focus:outline-none focus:border-violet-600"
                  />
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button 
                  onClick={() => setActiveModal(null)}
                  className="w-1/3 py-3.5 rounded-xl border border-slate-700 bg-slate-800 text-slate-400 hover:text-white font-bold text-xs cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  onClick={async () => {
                    if (!notifTitle || !notifMsg) {
                      showToast("Por favor escribe un título y un mensaje", "error");
                      return;
                    }

                    // Solicitar permiso de Notificación Nativa Web Push si no está concedido
                    if ("Notification" in window && Notification.permission !== "granted") {
                      try {
                        await Notification.requestPermission();
                      } catch (e) {
                        // ignore permission error
                      }
                    }

                    sendNotification(notifTarget, notifTitle, notifMsg, undefined, notifDestType, notifDestVal);
                    showToast("Notificación enviada y transmitida a la red exitosamente", "success");
                    setNotifTitle("");
                    setNotifMsg("");
                    setNotifDestType("none");
                    setNotifDestVal("");
                    setActiveModal(null);
                  }}
                  className="w-2/3 py-3.5 rounded-xl font-black text-white bg-gradient-to-r from-violet-600 to-pink-600 hover:from-violet-500 hover:to-pink-500 transition-all text-xs border-none cursor-pointer shadow-lg shadow-violet-600/30 flex items-center justify-center gap-1.5"
                >
                  📢 Emitir Alerta Push
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PREVIEW PARA CAPTURES DE PAGO Y MEDIOS */}
      {viewingProofMedia && (
        <div className="fixed inset-0 bg-slate-950/80 z-[99999] flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in zoom-in-95 duration-200">
          <div className="bg-slate-900 border-2 border-emerald-500/40 rounded-[2.5rem] w-full max-w-xl p-6 shadow-2xl relative flex flex-col items-center overflow-hidden">
            <div className="absolute -top-20 -right-20 w-40 h-40 bg-emerald-500/20 rounded-full blur-3xl pointer-events-none" />
            
            <button
              onClick={() => setViewingProofMedia(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
            
            <h3 className="text-lg font-black text-white mb-4 flex items-center gap-2">
              <Eye size={20} className="text-emerald-400" /> {viewingProofMedia.title}
            </h3>
            
            <div className="w-full max-h-[70vh] overflow-auto rounded-2xl border border-white/10 bg-slate-950/80 p-2 flex justify-center items-center">
              <img
                src={viewingProofMedia.src}
                alt={viewingProofMedia.title}
                className="max-w-full h-auto rounded-xl object-contain shadow-md"
              />
            </div>

            <div className="mt-5 flex gap-3 w-full">
              <button
                onClick={() => {
                  try {
                    if (viewingProofMedia.src.startsWith("data:")) {
                      const parts = viewingProofMedia.src.split(",");
                      const byteString = atob(parts[1]);
                      const mimeString = parts[0].split(":")[1].split(";")[0];
                      const ab = new ArrayBuffer(byteString.length);
                      const ia = new Uint8Array(ab);
                      for (let i = 0; i < byteString.length; i++) {
                        ia[i] = byteString.charCodeAt(i);
                      }
                      const blob = new Blob([ab], { type: mimeString });
                      const blobUrl = URL.createObjectURL(blob);
                      window.open(blobUrl, "_blank");
                    } else {
                      window.open(viewingProofMedia.src, "_blank");
                    }
                  } catch (e) {
                    window.open(viewingProofMedia.src, "_blank");
                  }
                }}
                className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 border-none"
              >
                <ArrowUpRight size={16} /> Abrir en Nueva Pestaña (Blob)
              </button>

              <button
                onClick={() => setViewingProofMedia(null)}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl transition-all cursor-pointer border-none"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL PREVIEW PARA CV DIGITAL DE CANDIDATO */}
      {viewingCandidateCv && (
        <CvViewerModal
          isOpen={!!viewingCandidateCv}
          onClose={() => setViewingCandidateCv(null)}
          candidate={{
            name: viewingCandidateCv.name,
            phone: viewingCandidateCv.phone,
            email: viewingCandidateCv.email || "correo@ejemplo.com",
            bio: viewingCandidateCv.bio || "Presentación no especificada",
            role: viewingCandidateCv.role || "Cajero",
            skills: viewingCandidateCv.skills || [],
            answers: viewingCandidateCv.answers || {},
            id: viewingCandidateCv.id || "cand_demo"
          }}
        />
      )}

      {/* CORE NOTIFICATION DRAWER */}
      {showCoreNotifDrawer && (
        <div className="fixed inset-0 z-[99999] bg-slate-950/80 backdrop-blur-md flex justify-end animate-fade-in">
          <div className="w-full max-w-md bg-slate-900 border-l border-violet-500/30 text-white h-full p-6 flex flex-col justify-between shadow-2xl overflow-hidden">
            <div className="flex flex-col h-full overflow-hidden">
              <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4 shrink-0">
                <div className="flex items-center gap-2">
                  <Bell className="text-amber-400" size={20} />
                  <h3 className="text-lg font-black text-white">Bandeja de Notificaciones Core</h3>
                </div>
                <button 
                  onClick={() => setShowCoreNotifDrawer(false)}
                  className="p-1.5 rounded-full hover:bg-white/10 text-slate-400 hover:text-white border-none cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto pr-1 space-y-3 py-2 scrollbar-thin">
                {(db.notifications || []).length > 0 ? (
                  (db.notifications || []).slice().reverse().map((notif: any, idx: number) => (
                    <div key={notif.id || idx} className="bg-slate-800/80 border border-slate-700/50 rounded-2xl p-4 space-y-2 relative overflow-hidden">
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider">{notif.title}</h4>
                        <span className="text-[9px] text-slate-400 font-mono">
                          {notif.date ? new Date(notif.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "En vivo"}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 font-medium leading-relaxed">{notif.message}</p>
                      {notif.imageUrl && (
                        <img src={notif.imageUrl} alt="Adjunto" className="w-full max-h-36 object-cover rounded-xl border border-white/10 mt-2" />
                      )}
                    </div>
                  ))
                ) : (
                  <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-8 text-center space-y-2 my-4 shadow-inner">
                    <Bell className="mx-auto text-slate-500 mb-2" size={36} />
                    <p className="text-sm font-bold text-slate-200">Sin notificaciones registradas</p>
                    <p className="text-xs text-slate-400">Las alertas y emisiones push enviadas a la red aparecerán aquí.</p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-white/10 mt-4 flex justify-between gap-3 shrink-0">
                <button 
                  onClick={() => {
                    setActiveModal("notificaciones");
                    setShowCoreNotifDrawer(false);
                  }}
                  className="flex-1 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-black text-xs border-none cursor-pointer shadow-lg shadow-violet-600/30 flex items-center justify-center gap-1.5"
                >
                  📢 Emitir Alerta Push
                </button>
                <button 
                  onClick={() => setShowCoreNotifDrawer(false)}
                  className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs border border-slate-700 cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Inject KFS Points Modal */}
      {injectPointsModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border border-violet-500/30 rounded-[2rem] shadow-2xl w-full max-w-sm p-6 space-y-4 text-white">
            <div className="text-center">
              <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-3 border border-amber-500/30">
                <span className="text-2xl">🎁</span>
              </div>
              <h3 className="font-black text-white text-lg">Inyectar {KFS_BRAND.economy.currency}</h3>
              <p className="text-xs text-slate-400 mt-1">Para: <span className="font-bold text-amber-300">{injectPointsModal.userName}</span></p>
            </div>
            <div>
              <label className="block text-[10px] font-black text-violet-300 uppercase tracking-widest mb-2">Cantidad de {KFS_BRAND.economy.currency} (ej: 500 = $0.50 USD)</label>
              <input
                type="number"
                min="1"
                step="1"
                value={injectPointsModal.amount}
                onChange={e => setInjectPointsModal(prev => prev ? { ...prev, amount: e.target.value } : null)}
                className="w-full bg-slate-800 border border-violet-500/30 rounded-xl px-4 py-3 text-white font-black text-xl text-center focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all"
                autoFocus
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setInjectPointsModal(null)}
                className="flex-1 py-3 rounded-xl border border-slate-700 text-slate-400 font-bold text-sm hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  const amount = parseInt(injectPointsModal.amount || '0', 10);
                  if (!isNaN(amount) && amount > 0) {
                    setDb((prev: any) => ({
                      ...prev,
                      [injectPointsModal.collection]: (prev[injectPointsModal.collection] || []).map((u: any) =>
                        u.id === injectPointsModal.userId ? { ...u, kfsPoints: (u.kfsPoints || 0) + amount } : u
                      ),
                    }));
                    showToast(`🎁 ${amount} ${KFS_BRAND.economy.currency} inyectados a ${injectPointsModal.userName}.`, 'success');
                    setInjectPointsModal(null);
                  }
                }}
                className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-900 font-black text-sm shadow-lg shadow-amber-500/30 transition-all cursor-pointer"
              >
                ✓ Inyectar Puntos
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Live Demo Pitch & Business Activation Modal */}
      {showLiveDemoPitch && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[9999] flex items-center justify-center p-4 sm:p-6 overflow-y-auto animate-fade-in">
          <div className="w-full max-w-5xl my-auto">
            <LiveDemoPitchManager onClose={() => setShowLiveDemoPitch(false)} />
          </div>
        </div>
      )}

      {/* Bóveda Inmune y Respaldo / Restauración Offline de Matriz */}
      {showBackupModal && (
        <SystemBackupRestoreModal
          db={db}
          setDb={setDb}
          onClose={() => setShowBackupModal(false)}
          showToast={showToast}
        />
      )}

      {/* Modal de Confirmación Seguro (Compatible con Web, PWA y Android APK) */}
      {coreConfirmModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100000] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border border-red-500/40 rounded-3xl w-full max-w-md p-6 sm:p-7 text-white shadow-2xl space-y-5">
            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-red-400 block">
                Confirmación de Acción
              </span>
              <h3 className="text-lg font-black text-white">{coreConfirmModal.title}</h3>
              <p className="text-xs text-slate-300 leading-relaxed">{coreConfirmModal.message}</p>
            </div>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setCoreConfirmModal(null)}
                className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-white/10 cursor-pointer transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  const fn = coreConfirmModal.onConfirm;
                  setCoreConfirmModal(null);
                  fn();
                }}
                className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-black text-xs border-none shadow-lg shadow-red-600/30 cursor-pointer transition-colors"
              >
                {coreConfirmModal.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
