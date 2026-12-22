"use client";

import { KFS_BRAND, getOfficialWhatsAppUrl } from "../config/brandConfig";
import React, { useState, useEffect, useRef } from "react";
import {
  Camera, Upload, ShoppingCart, TrendingUp, Users, DollarSign,
  LogOut, Shield, Package, Activity, Search, QrCode, Lock,
  ChevronRight, CheckCircle, CreditCard, Bell, X, Info,
  Store, Star, ChevronLeft, Clock, UserCheck, Palette,
  Zap, BookOpen, Printer, Smartphone, Settings, DownloadCloud, Terminal, Truck,
  Briefcase, FileText, Award, Check, ArrowUpRight, WifiOff, Gift, MapPin, UserPlus, LogIn, Eye, Database, Trash2
} from "lucide-react";
import { useKFS } from "../context/KFSContext";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer } from "recharts";
import { CheckoutModal } from "../components/CheckoutModal";
import { TopUpModal } from "../components/TopUpModal";
import { PayoutModal } from "../components/PayoutModal";
import { ReceiptModal } from "../components/ReceiptModal";
import { UniversalWalletWidget } from "../components/UniversalWalletWidget";
import { ProfileAvatarEditor } from "../components/ProfileAvatarEditor";
import { Toast } from "../components/Toast";
import { CommandPalette } from "../components/CommandPalette";
import { DemoSwitcherBar } from "../components/DemoSwitcherBar";
export { CvViewerModal } from "../components/CvViewerModal";
export { SMSConciliatorSimulator } from "../components/SMSConciliatorSimulator";
export { KFSFinancialSplitCalculator } from "../components/KFSFinancialSplitCalculator";
export { FiscalPrinterSetupWidget } from "../components/FiscalPrinterSetupWidget";
export { KFSIoTEdgeConsole } from "../components/KFSIoTEdgeConsole";
export { KreatekLogo } from "../components/KreatekLogo";
export { Navbar } from "../components/Navbar";
export { RegisterClientForm } from "../components/RegisterClientForm";
export { RegisterPromotoraForm } from "../components/RegisterPromotoraForm";
export { RegisterCustomerForm } from "../components/RegisterCustomerForm";
export { RegisterRiderForm } from "../components/RegisterRiderForm";
export { StorefrontCustomizer } from "../components/StorefrontCustomizer";
export { OnboardingWizard } from "../components/OnboardingWizard";
export { RecruitmentWidget } from "../components/RecruitmentWidget";
export { ScannerView } from "../components/ScannerView";

import dynamic from 'next/dynamic';

const CoreDashboard = dynamic(() => import("../components/dashboards/CoreDashboard").then(mod => mod.CoreDashboard), { ssr: false });
const PromotoraDashboard = dynamic(() => import("../components/dashboards/PromotoraDashboard").then(mod => mod.PromotoraDashboard), { ssr: false });
const ClientDashboard = dynamic(() => import("../components/dashboards/ClientDashboard").then(mod => mod.ClientDashboard), { ssr: false });
const VendedorDashboard = dynamic(() => import("../components/dashboards/VendedorDashboard").then(mod => mod.VendedorDashboard), { ssr: false });
const RiderDashboard = dynamic(() => import("../components/dashboards/RiderDashboard").then(mod => mod.RiderDashboard), { ssr: false });
const CustomerDashboard = dynamic(() => import("../components/dashboards/CustomerDashboard").then(mod => mod.CustomerDashboard), { ssr: false });
const LoginView = dynamic(() => import("../components/dashboards/LoginView").then(mod => mod.LoginView), { ssr: false });
const MarketplaceView = dynamic(() => import("../components/dashboards/MarketplaceView").then(mod => mod.MarketplaceView), { ssr: false });
const LandingPageView = dynamic(() => import("../components/dashboards/LandingPageView").then(mod => mod.LandingPageView), { ssr: false });
const SelfCheckoutKioskView = dynamic(() => import("../components/SelfCheckoutKioskView").then(mod => mod.SelfCheckoutKioskView), { ssr: false });
const AxisNitroRewardsApp = dynamic(() => import("../components/rewards/AxisNitroRewardsApp").then(mod => mod.AxisNitroRewardsApp), { ssr: false });
import { AxisNitroPOS } from "../components/AxisNitroPOS";


import { FlowExpressCatalog } from "../components/FlowExpressCatalog";
import { B2BSelfOnboarding } from "../components/B2BSelfOnboarding";
import { DatabaseManagerWidget } from "../components/DatabaseManagerWidget";
import { ReferralLinksWidget } from "../components/ReferralLinksWidget";
import { KPointsIssuerWidget } from "../components/KPointsIssuerWidget";
import { useP2PTransfer } from "../hooks/useP2PTransfer";
import { compressImage, readAsBase64, playPremiumChime, playSyncChime, playCashDrawerSound, playScannerBeep, getStoreCoords, getCustomerCoords } from "../lib/utils";
import { AnimatedCounter } from "../components/AnimatedCounter";
import { AppEnforcer } from "../components/AppEnforcer";
import { PioneerOfferBanner } from '../components/PioneerOfferBanner';
import { OracleControlSlider } from '../components/OracleControlSlider';
import { OracleInsightCard } from '../components/OracleInsightCard';
import { PushCommandCenter } from "../components/PushCommandCenter";
import { supabase } from "../context/supabase";
import { motion, AnimatePresence } from "framer-motion";

const LiveMap = dynamic(() => import('../components/LiveMap'), { ssr: false });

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


/* Toast EXTRACTED */

;

// CvViewerModal Component


/* CvViewerModal EXTRACTED */

;

// SMS Bank Notification Simulator (Smart Conciliator Sim with Live Terminal Logs)


/* SMSConciliatorSimulator EXTRACTED */

;

// Módulo Interactivo de Gobernanza Financiera (Split Visual Dinámico)


/* KFSFinancialSplitCalculator EXTRACTED */

;

// Sincro-Shield Fiscal Setup Widget (SENIAT)


/* FiscalPrinterSetupWidget EXTRACTED */

;

// Consola de Ajustes de Conectividad IoT Edge (WebUSB/WebBluetooth)


/* KFSIoTEdgeConsole EXTRACTED */

;

// Kreatek Logo Component (Removes white background dynamically)


/* KreatekLogo EXTRACTED */

;



// Navbar Component with state-aware interactive P2P Telemetry and profile avatar


/* Navbar EXTRACTED */

;



/* RegisterClientForm EXTRACTED */

;

// Setup Promotora Form


/* RegisterPromotoraForm EXTRACTED */

;



/* LandingPageView EXTRACTED */

;

// Login View


/* LoginView EXTRACTED */

;



/* RegisterCustomerForm EXTRACTED */


// RegisterRiderForm — Formulario de Registro para Riders de Delivery


/* RegisterRiderForm EXTRACTED */

;



/* CustomerDashboard EXTRACTED */

;

// CoreDashboard


/* CoreDashboard EXTRACTED */

;

// Promotora Dashboard


/* PromotoraDashboard EXTRACTED */

;



/* StorefrontCustomizer EXTRACTED */

;



/* OnboardingWizard EXTRACTED */

;



/* RecruitmentWidget EXTRACTED */

;



/* ClientDashboard EXTRACTED */

;

// Scanner View Component (Maintains camera and simulation logic)


/* ScannerView EXTRACTED */

;

// Vendedor Dashboard


/* VendedorDashboard EXTRACTED */

;

// {KFS_BRAND.modules.marketplace} Public View


/* MarketplaceView EXTRACTED */

;

// ==========================================
// RIDER DASHBOARD
// ==========================================


/* RiderDashboard EXTRACTED */

;

// ==========================================
// MAIN COMPONENT DEFINITION
// ==========================================
export default function Home() {
  const {
    isClient, isBooting, view, setView, currentUser, setCurrentUser,
    toast, db, setDb, formatUSD, formatEUR, showToast,
    handleLogin, logout, registerClient, registerFreeUser, upgradeToPremium, registerPromotora, registerVendedor, approvePromotora, rejectPromotora, settlePromotoraEarnings, addProduct, addExpense, processPurchase,
    submitOnlineOrder, approveOrder, rejectOrder, dispatchOrder, generateZReport, registerCrmExpress,
    paySubscription, approveSubscription, requestPayout, requestTopUp,
    ghostTrapLocked, setGhostTrapLocked, triggerGhostTrap, logAction, loadDemoCommerce
  } = useKFS() as any;

  const [ghostPassword, setGhostPassword] = useState("");
  const [ghostError, setGhostError] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as any });
    }
  }, [view]);

  const handleUnlockGhostTrap = () => {
    const ghostPin = process.env.NEXT_PUBLIC_GHOST_TRAP_PIN || "1234";
    const corePass = process.env.NEXT_PUBLIC_CORE_PASSWORD || "199521";
    if (ghostPassword === ghostPin || ghostPassword === corePass) {
      setGhostTrapLocked(false);
      setGhostPassword("");
      setGhostError("");
      showToast("Terminal desbloqueado con éxito (Master).", "success");
      logAction("Dueño/Arquitecto", "GHOST_TRAP_UNLOCK", "El Protocolo Ghost fue desbloqueado usando Clave Maestra.");
    } else {
      setGhostError("Clave incorrecta. Acceso denegado.");
    }
  };

  const protectedViews = ["core", "client", "promotora", "vendedor", "customer", "rider"];

  let isUserValid = true;
  if (currentUser) {
    if (currentUser.isDemoUser) {
      isUserValid = true;
    } else {
      if (currentUser.role === "dueño" && db.clients?.length > 0 && !db.clients.some((c: any) => c.id === currentUser.id)) isUserValid = false;
      if (currentUser.role === "rider" && db.riders?.length > 0 && !db.riders.some((r: any) => r.id === currentUser.id)) isUserValid = false;
      if (currentUser.role === "vendedor" && db.vendedores?.length > 0 && !db.vendedores.some((v: any) => v.id === currentUser.id)) isUserValid = false;
    }
  }

  const updatePwaStatus = async (status: boolean) => {
    if (!currentUser || currentUser.pwaInstalled === status) return;
    setCurrentUser({ ...currentUser, pwaInstalled: status });
    let table = "";
    if (currentUser.role === "dueño") table = "clients";
    else if (currentUser.role === "promotora") table = "promotoras";
    else if (currentUser.role === "customer") table = "customers";
    else if (currentUser.role === "rider") table = "riders";
    else if (currentUser.role === "vendedor") table = "vendedores";
    
    if (table && supabase) {
      await supabase.from(table).update({ pwaInstalled: status }).eq('id', currentUser.id);
    }
  };



  useEffect(() => {
    if (currentUser && !isUserValid) {
      if (currentUser.role === "core") return; // Keep God-mode stable
      if (currentUser.isImpersonated) {
        showToast("Sesión de comercio expirada. Retornando...", "error");
        setView("core");
        setCurrentUser({ id: "arquitecto", role: "core" }); // Fallback before actual reset
        setTimeout(() => window.location.reload(), 1000);
      } else {
        showToast("Tu cuenta ya no se encuentra en el sistema.", "error");
        logout();
      }
    }
  }, [currentUser, isUserValid, logout, setView, showToast, setCurrentUser]);

  
  // Auto-iniciar Vista Previa Comercial cuando se navega con ?demo=true, ?mode=s25, ?s25=true o ?view=...
  useEffect(() => {
    if (isBooting) return;
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      const isDemoParam =
        searchParams.get("demo") === "true" ||
        searchParams.get("mode") === "s25" ||
        searchParams.get("s25") === "true";
      const requestedView = searchParams.get("view");

      if (isDemoParam && loadDemoCommerce) {
        try {
          sessionStorage.setItem("kfs_demo_session", "true");
        } catch {}

        let targetView = "client";
        if (requestedView === "rider") {
          loadDemoCommerce("rider");
          targetView = "rider";
        } else if (requestedView === "vendedor") {
          loadDemoCommerce("vendedor");
          targetView = "vendedor";
        } else if (requestedView === "customer" || requestedView === "marketplace") {
          loadDemoCommerce("customer");
          targetView = requestedView;
        } else if (requestedView === "promotora") {
          loadDemoCommerce("promotora");
          targetView = "promotora";
        } else {
          loadDemoCommerce("dueño");
          if (requestedView && ["client", "axis_nitro_pos", "self-checkout-kiosk"].includes(requestedView)) {
            targetView = requestedView;
          }
        }
        setView(targetView);
        window.history.replaceState({ view: targetView }, "", `${window.location.pathname}#${targetView}`);
      } else if (requestedView === "b2b-onboarding") {
        setView("b2b-onboarding");
        window.history.replaceState({ view: "b2b-onboarding" }, "", `${window.location.pathname}#b2b-onboarding`);
      }
    }
  }, [isBooting, loadDemoCommerce, setView]);

  const validViews = ["landing", "rewards", "axis_nitro_pos", "nitro_pos", "b2b-onboarding", "login", "marketplace", "customer", "core", "promotora", "client", "vendedor", "rider", "self-checkout-kiosk"];
  let normalizedView = view === "dueño" ? "client" : (view === "nitro_pos" ? "axis_nitro_pos" : view);
  
  if (!validViews.includes(normalizedView)) {
    normalizedView = currentUser ? (currentUser.role === "dueño" ? "client" : (currentUser.role || "landing")) : "landing";
  }

  // Force landing if not logged in and trying to access a protected view, 
  // OR if we are explicitly on the landing view, don't let it become a protected view unexpectedly.
  let safeView = normalizedView;
  if (protectedViews.includes(normalizedView)) {
    if (!currentUser || !isUserValid) {
      safeView = "landing";
    }
  }

  // If the user visits the root without a hash or referral/role params, enforce landing page
  useEffect(() => {
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      let isDemoSession = false;
      try {
        isDemoSession = sessionStorage.getItem("kfs_demo_session") === "true";
      } catch {}
      const hasAccessParams =
        isDemoSession ||
        searchParams.has("demo") ||
        searchParams.has("mode") ||
        searchParams.has("s25") ||
        searchParams.has("view") ||
        searchParams.has("role") ||
        searchParams.has("ref") ||
        searchParams.has("referral") ||
        searchParams.has("code") ||
        searchParams.has("promotoraId");
      if (!window.location.hash && window.location.pathname === "/" && !hasAccessParams) {
         if (view !== "landing" && !currentUser) {
           setView("landing");
         }
      }
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as any });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [view, currentUser, setView]);

  if (isBooting || !isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-violet-950 to-indigo-950 flex flex-col items-center justify-center text-white relative overflow-hidden">
        {/* Soft background glow circles */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative flex flex-col items-center z-10 scale-95 md:scale-100 transition-all duration-500">
          {/* Logo container with rotation and transparent background */}
          <div className="relative w-40 h-40 flex items-center justify-center mb-8">
            {/* Rotating Outer Rings */}
            <div className="absolute inset-0 border-2 border-dashed border-violet-500/30 rounded-full animate-[spin_20s_linear_infinite]" />
            <div className="absolute -inset-1 border-t-2 border-violet-400 rounded-full animate-[spin_2s_linear_infinite]" />
            <div className="absolute -inset-3 border-r-2 border-indigo-400/40 rounded-full animate-[spin_6s_linear_infinite_reverse]" />
            
            {/* Main Logo Image (Rotating slowly with luminous halo) */}
            <div className="w-28 h-28 flex items-center justify-center rounded-full bg-white/10 backdrop-blur-xl shadow-[0_0_35px_rgba(168,85,247,0.35)] border border-white/20 p-3 overflow-hidden hover:scale-105 transition-transform duration-300">
              <img src="/kfs-logo.png" className="w-full h-full object-contain filter drop-shadow-[0_0_12px_rgba(255,255,255,0.75)] animate-[spin_8s_linear_infinite]" alt="Kreatek Flow Systems Logo" />
            </div>
          </div>
          
          {/* Beautiful text & spinner */}
          <div className="text-center space-y-3">
            <h2 className="text-xl font-black tracking-widest uppercase bg-gradient-to-r from-violet-200 via-white to-indigo-200 bg-clip-text text-transparent">
              {KFS_BRAND.productAcronym} OS
            </h2>
            <div className="flex items-center justify-center gap-2">
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
              <span className="w-1.5 h-1.5 bg-violet-400 rounded-full animate-bounce" />
            </div>
            <p className="text-[10px] text-violet-300/60 font-mono tracking-widest uppercase">Iniciando vectores del ecosistema...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300" suppressHydrationWarning>
      {ghostTrapLocked && (
        <div className="fixed inset-0 bg-[#0B0104]/95 backdrop-blur-xl z-[99999] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#1A050A] border-2 border-red-500/30 rounded-[2.5rem] w-full max-w-lg p-10 shadow-[0_0_50px_rgba(239,68,68,0.25)] text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-red-600 via-pink-500 to-red-600 animate-pulse"></div>

            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-red-950/50 border border-red-500/40 rounded-full flex items-center justify-center animate-bounce text-red-500 shadow-[0_0_30px_rgba(239,68,68,0.2)]">
                <Lock size={36} className="animate-pulse" />
              </div>
            </div>

            <h2 className="text-3xl font-black text-white tracking-widest uppercase mb-2">
              🚨 GHOST TRAP ACTIVATED 🚨
            </h2>
            <p className="text-red-400 font-mono text-xs uppercase tracking-widest mb-6">
              Auditoría Criptográfica en Curso
            </p>

            <div className="bg-black/55 border border-red-500/10 rounded-2xl p-6 mb-6 text-left font-mono text-xs text-red-300 space-y-3 leading-relaxed">
              <p className="flex justify-between border-b border-white/5 pb-2">
                <span>[ TERMINAL ]</span>
                <span className="text-white font-bold">{currentUser?.name || "Vendedor Terminal"} ({currentUser?.role || "Terminal"})</span>
              </p>
              <p className="flex justify-between border-b border-white/5 pb-2">
                <span>[ ACCIÓN ]</span>
                <span className="text-red-500 font-black">RECHAZO SOSPECHOSO DE ORDEN ONLINE</span>
              </p>
              <p className="flex justify-between border-b border-white/5 pb-2">
                <span>[ PROTOCOLO ]</span>
                <span className="text-yellow-500 font-black">BLOQUEO ANTIFRAUDE INMEDIATO</span>
              </p>
              <p className="flex justify-between">
                <span>[ TIMESTAMP ]</span>
                <span className="text-white">{new Date().toLocaleString()}</span>
              </p>
            </div>

            <p className="text-sm text-gray-400 mb-6">
              Este terminal de ventas ha sido congelado. Se requiere el ingreso de la contraseña maestra del dueño o del arquitecto para continuar.
            </p>

            <div className="space-y-4">
              <div>
                <input
                  type="password"
                  placeholder="Master Password o PIN de Supervisor"
                  value={ghostPassword}
                  onChange={(e) => setGhostPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleUnlockGhostTrap()}
                  className="w-full bg-black/60 border-2 border-red-500/20 focus:border-red-500 rounded-xl px-5 py-4 text-center font-black tracking-widest text-white text-lg focus:outline-none focus:ring-0 placeholder:text-gray-600 transition-colors"
                />
                {ghostError && <p className="text-xs text-red-500 font-bold mt-2">{ghostError}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href={getOfficialWhatsAppUrl(`ALERTA DE SEGURIDAD KFS OS: Se ha detonado el Protocolo Ghost Trap en el terminal de ventas. Operador: ${currentUser?.name || "Vendedor"}. Acción: Rechazo de Orden. Favor auditar.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="py-4 rounded-xl font-black text-xs text-green-400 bg-green-950/20 border border-green-500/20 hover:bg-green-950/40 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                >
                  💬 Reportar a WhatsApp
                </a>

                <button
                  onClick={handleUnlockGhostTrap}
                  className="py-4 rounded-xl font-black text-xs text-white bg-red-600 hover:bg-red-700 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg hover:shadow-red-600/20"
                >
                  🔓 Desbloquear
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={safeView}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3 }}
          className="flex-1 flex flex-col"
        >
          {safeView === "landing" && <LandingPageView setView={setView} />}
          {safeView === "rewards" && <AxisNitroRewardsApp />}
          {safeView === "axis_nitro_pos" && <AxisNitroPOS />}
          {safeView === "b2b-onboarding" && <B2BSelfOnboarding setView={setView} />}
          {safeView === "self-checkout-kiosk" && <SelfCheckoutKioskView onExitKiosk={() => setView("client")} />}

          {safeView === "login" && (
            <LoginView
              handleLogin={handleLogin}
              registerClient={registerClient}
              registerPromotora={registerPromotora}
              db={db}
              setView={setView}
              currentUser={currentUser}
              logout={logout}
            />
          )}
          {safeView === "marketplace" && (
            <MarketplaceView
              db={db}
              submitOnlineOrder={submitOnlineOrder}
              formatUSD={formatUSD}
              logout={logout}
              currentUser={currentUser}
            />
          )}
          {safeView === "customer" && (
            <AppEnforcer currentUser={currentUser} updatePwaStatus={updatePwaStatus}>
              <CustomerDashboard
                db={db}
                currentUser={currentUser}
                logout={logout}
                setView={setView}
              />
            </AppEnforcer>
          )}
          {safeView === "core" && (
            <AppEnforcer currentUser={currentUser} updatePwaStatus={updatePwaStatus}>
              <CoreDashboard
                db={db}
                setDb={setDb}
                approvePromotora={approvePromotora}
                rejectPromotora={rejectPromotora}
                settlePromotoraEarnings={settlePromotoraEarnings}
                showToast={showToast}
                formatUSD={formatUSD}
                formatEUR={formatEUR}
                currentUser={currentUser}
                setView={setView}
                logout={logout}
                approveSubscription={approveSubscription}
              />
            </AppEnforcer>
          )}
          
          {safeView === "promotora" && (
            <AppEnforcer currentUser={currentUser} updatePwaStatus={updatePwaStatus}>
              <PromotoraDashboard
                db={db}
                setDb={setDb}
                currentUser={currentUser}
                setView={setView}
                registerClient={registerClient}
                upgradeToPremium={upgradeToPremium}
                settlePromotoraEarnings={settlePromotoraEarnings}
                formatUSD={formatUSD}
                formatEUR={formatEUR}
                logout={logout}
                requestPayout={requestPayout}
                registerVendedor={registerVendedor}
              />
            </AppEnforcer>
          )}
          
          {safeView === "client" && (
            <AppEnforcer currentUser={currentUser} updatePwaStatus={updatePwaStatus}>
              <ClientDashboard
                db={db}
                setDb={setDb}
                currentUser={currentUser}
                setView={setView}
                addProduct={addProduct}
                addExpense={addExpense}
                showToast={showToast}
                formatUSD={formatUSD}
                formatEUR={formatEUR}
                logout={logout}
                approveOrder={approveOrder}
                rejectOrder={rejectOrder}
                dispatchOrder={dispatchOrder}
                paySubscription={paySubscription}
                requestPayout={requestPayout}
                requestTopUp={requestTopUp}
              />
            </AppEnforcer>
          )}
          {safeView === "vendedor" && (
            <AppEnforcer currentUser={currentUser} updatePwaStatus={updatePwaStatus}>
              <VendedorDashboard
                db={db}
                setDb={setDb}
                currentUser={currentUser}
                setView={setView}
                addProduct={addProduct}
                processPurchase={processPurchase}
                showToast={showToast}
                formatUSD={formatUSD}
                logout={logout}
                approveOrder={approveOrder}
                rejectOrder={rejectOrder}
                generateZReport={generateZReport}
                registerCrmExpress={registerCrmExpress}
              />
            </AppEnforcer>
          )}
          {safeView === "rider" && (
            <AppEnforcer currentUser={currentUser} updatePwaStatus={updatePwaStatus}>
              <RiderDashboard
                db={db}
                currentUser={currentUser}
                setView={setView}
                logout={logout}
              />
            </AppEnforcer>
          )}
          {null}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
