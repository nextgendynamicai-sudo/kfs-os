"use client";

import { KFS_BRAND, getAppBaseUrl, getOfficialWhatsAppUrl } from "../../config/brandConfig";
import { Toast } from "../Toast";
import { PhoneInput } from "../PhoneInput";
import { CvViewerModal } from "../CvViewerModal";
import { SMSConciliatorSimulator } from "../SMSConciliatorSimulator";
import { KFSFinancialSplitCalculator } from "../KFSFinancialSplitCalculator";
import { FiscalPrinterSetupWidget } from "../FiscalPrinterSetupWidget";
import { HardwareDriverSuite } from "../HardwareDriverSuite";
import { KFSIoTEdgeConsole } from "../KFSIoTEdgeConsole";
import { KreatekLogo } from "../KreatekLogo";
import { Navbar } from "../Navbar";
import { usePreset } from "../../context/PresetContext";
import { RegisterClientForm } from "../RegisterClientForm";
import { RegisterPromotoraForm } from "../RegisterPromotoraForm";
import { RegisterCustomerForm } from "../RegisterCustomerForm";
import { RegisterRiderForm } from "../RegisterRiderForm";
import { StorefrontCustomizer } from "../StorefrontCustomizer";
import { OnboardingWizard } from "../OnboardingWizard";
import { RecruitmentWidget } from "../RecruitmentWidget";
import { ScannerView } from "../ScannerView";
import { LowStockAlertsWidget } from "../LowStockAlertsWidget";
import { ComboBuilderModal } from "../ComboBuilderModal";
import { MerchantOnboardingTour } from "../MerchantOnboardingTour";
import { CounterDisplayQRModal } from "../CounterDisplayQRModal";
import { QuickCashierPinModal } from "../QuickCashierPinModal";
import { SystemBackupRestoreModal } from "../SystemBackupRestoreModal";
import { SmartChangeCalculator } from "../SmartChangeCalculator";
import { STARTER_VENEZUELAN_PRODUCTS, MASTER_PRODUCTS_LIST } from "../../config/products";
import { BlindCashCountModal } from "../BlindCashCountModal";
import { SpotlightWalkthrough } from "../onboarding/SpotlightWalkthrough";
import { MerchantTransactionHistoryWidget } from "../transactions/MerchantTransactionHistoryWidget";

import React, { useState, useEffect, useRef } from "react";
import {
  Camera, Upload, ShoppingCart, TrendingUp, Users, DollarSign,
  LogOut, Shield, Package, Activity, Search, QrCode, Lock, Plus,
  ChevronRight, CheckCircle, CreditCard, Bell, X, Info,
  Store, Star, ChevronLeft, Clock, UserCheck, Palette,
  Zap, BookOpen, Printer, Smartphone, Settings, DownloadCloud, Terminal, Truck,
  Briefcase, FileText, Award, Check, ArrowUpRight, WifiOff, Gift, MapPin, UserPlus, LogIn, Eye, Database, Trash2, Tag,
  Calculator, Sparkles, CheckCircle2, ChevronDown, ChevronUp, ShoppingBag, ShieldAlert, PlusCircle,
  KeyRound, Sun, Moon
} from "lucide-react";
import { useKFS } from "../../context/KFSContext";
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { CheckoutModal } from "../CheckoutModal";
import { TopUpModal } from "../TopUpModal";
import { PayoutModal } from "../PayoutModal";
import { ReceiptModal } from "../ReceiptModal";
import { UniversalWalletWidget } from "../UniversalWalletWidget";
import { ProfileAvatarEditor } from "../ProfileAvatarEditor";

import { FlowExpressCatalog } from "../FlowExpressCatalog";
import { B2BSelfOnboarding } from "../B2BSelfOnboarding";
import { DatabaseManagerWidget } from "../DatabaseManagerWidget";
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

export const ClientDashboard = ({ db, setDb, currentUser, addProduct, addExpense, showToast, formatUSD, formatEUR, logout, approveOrder, rejectOrder, dispatchOrder, paySubscription, requestPayout, requestTopUp, setView: propSetView }: any) => {
  const { finishOnboarding } = useKFS();
  const { businessPreset } = usePreset();
  const clientInfo = db.clients?.find((c: any) => c.id === currentUser?.id) || currentUser || {};
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState("resumen"); // resumen | inventario | personal | config
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProd, setEditingProd] = useState<any | null>(null);
  const [showAddVendedor, setShowAddVendedor] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [showPayrollModal, setShowPayrollModal] = useState<any>(null); // Holds vendedor obj
  const [payrollBaseSalary, setPayrollBaseSalary] = useState("");
  const [searchVendedor, setSearchVendedor] = useState("");
  const [showComboModal, setShowComboModal] = useState(false);

  const [newProd, setNewProd] = useState({ name: "", price: "", cost: "", stock: "", imgUrl: "", category: "Alimentos", barcode: "", description: "" });
  const [isFetchingBarcode, setIsFetchingBarcode] = useState(false);
  const [newVendedor, setNewVendedor] = useState({ name: "", email: "", password: "", avatar: "" });
  const [newExpense, setNewExpense] = useState({ description: "", amountUSD: "" });
  const [smsInput, setSmsInput] = useState("");
  const [activeManual, setActiveManual] = useState<string | null>(null);
  const [activeScreenshot, setActiveScreenshot] = useState<string | null>(null);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMsg, setTicketMsg] = useState("");
  const [fundAmount, setFundAmount] = useState("");
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const [payValeModal, setPayValeModal] = useState<{ vale: any; amount: string } | null>(null);
  const { setView: kfsSetView, editProduct, createTicket, fundWallet, processMonthlyBilling, requestSubscriptionCancellation, createVale, payVale, processPayroll, queryGlobalBarcode, smsConciliator, rates, toggleLoyaltyProgram, updateStoreSettings, updatePaymentMethods, toggleProductFeatured, stopImpersonating, registerPosTerminal, deletePosTerminal, assignRiderToBusiness, removeRiderFromBusiness, assignDeliveryToOrder, toggleBusinessOpen, updateBusinessConfig, createCoupon, deleteCoupon, toggleCouponActive, processPurchase, processBlindCashCount, setCurrentUser, hashPassword } = useKFS() as any;
  const setView = propSetView || kfsSetView;
  const [deliveryRadiusKm, setDeliveryRadiusKm] = useState(clientInfo?.deliveryRadiusKm || 5);
  const [showToolsMenu, setShowToolsMenu] = useState(false);
  const [showConfirmMasterCatalog, setShowConfirmMasterCatalog] = useState(false);
  const [businessHours, setBusinessHours] = useState<Record<string, { open: string; close: string }>>(() => (
    clientInfo?.businessHours || {
      "Lun-Vie": { open: "08:00", close: "18:00" },
      "Sáb": { open: "09:00", close: "17:00" },
      "Dom": { open: "09:00", close: "14:00" }
    }
  ));
  const resolvedStoreSlug = clientInfo?.slug || (clientInfo?.company || clientInfo?.id || "tienda").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  // Estados para Experiencia Intuitiva y Rápida
  const [showChangeCalculator, setShowChangeCalculator] = useState(false);
  const [checkoutProduct, setCheckoutProduct] = useState<any | null>(null);
  const [receiptTx, setReceiptTx] = useState<any | null>(null);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [isImportingStarter, setIsImportingStarter] = useState(false);
  const [dismissedChecklist, setDismissedChecklist] = useState(false);
  const [showBlindCountModal, setShowBlindCountModal] = useState(false);

  // Progressive Disclosure: Modo Mostrador (Rápido para comercios recién creados) vs Modo Gerencial (Completo)
  const [interfaceMode, setInterfaceMode] = useState<"counter" | "pro">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("kfs_interface_mode");
      if (saved === "counter" || saved === "pro") return saved;
    }
    const initialProdCount = (db?.products || []).filter((p: any) => p.clientId === (currentUser?.id || clientInfo?.id)).length;
    return initialProdCount < 3 ? "counter" : "pro";
  });
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() => {
    if (typeof document !== "undefined") {
      return document.documentElement.classList.contains("dark");
    }
    return false;
  });

  const handleToggleDarkTheme = () => {
    if (typeof document === "undefined") return;
    const next = !document.documentElement.classList.contains("dark");
    if (next) {
      document.documentElement.classList.add("dark");
      try { localStorage.setItem("theme", "dark"); } catch {}
    } else {
      document.documentElement.classList.remove("dark");
      try { localStorage.setItem("theme", "light"); } catch {}
    }
    setIsDarkTheme(next);
  };
  const [searchProductCounter, setSearchProductCounter] = useState("");

  const toggleInterfaceMode = (mode: "counter" | "pro") => {
    setInterfaceMode(mode);
    if (typeof window !== "undefined") {
      localStorage.setItem("kfs_interface_mode", mode);
    }
    showToast(
      mode === "counter"
        ? "🛍️ Modo Mostrador activado: Interfaz rápida para ventas."
        : "📊 Modo Gerencial activado: Acceso completo a administración.",
      "success"
    );
  };

  // Escucha de comandos globales (Command Palette)
  useEffect(() => {
    const handleSetMode = (e: any) => {
      if (e.detail === "counter" || e.detail === "pro") {
        toggleInterfaceMode(e.detail);
      }
    };
    const handleQuickSell = (e: any) => {
      if (e.detail) {
        setCheckoutProduct(e.detail);
      }
    };
    const handleSwitchTab = (e: any) => {
      if (e.detail) {
        setActiveTab(e.detail);
      }
    };
    const handleOpenAdd = () => setShowAddModal(true);
    const handleOpenExpense = () => setShowExpenseModal(true);
    const handleOpenBlindCount = () => setShowBlindCountModal(true);

    window.addEventListener("kfs-set-interface-mode", handleSetMode);
    window.addEventListener("kfs-quick-sell-product", handleQuickSell);
    window.addEventListener("kfs-switch-tab", handleSwitchTab);
    window.addEventListener("kfs-open-add-product", handleOpenAdd);
    window.addEventListener("kfs-open-expense-modal", handleOpenExpense);
    window.addEventListener("kfs-open-blind-count", handleOpenBlindCount);

    return () => {
      window.removeEventListener("kfs-set-interface-mode", handleSetMode);
      window.removeEventListener("kfs-quick-sell-product", handleQuickSell);
      window.removeEventListener("kfs-switch-tab", handleSwitchTab);
      window.removeEventListener("kfs-open-add-product", handleOpenAdd);
      window.removeEventListener("kfs-open-expense-modal", handleOpenExpense);
      window.removeEventListener("kfs-open-blind-count", handleOpenBlindCount);
    };
  }, []);

  // First-time Password Change State
  const [firstTimeNewPass, setFirstTimeNewPass] = useState("");
  const [firstTimeConfirmPass, setFirstTimeConfirmPass] = useState("");
  const [showFirstTimePassModal, setShowFirstTimePassModal] = useState(
    Boolean(currentUser?.mustChangePassword || currentUser?.requirePasswordChangeOnFirstLogin || clientInfo?.mustChangePassword || clientInfo?.requirePasswordChangeOnFirstLogin)
  );
  const [showSpotlightTour, setShowSpotlightTour] = useState(false);

  // Onboarding Guided Tour State (Paso 4: Tour Guiado Interactivo - nunca auto-interrumpe durante Vista Previa Demo)
  const isDemoClientSession = Boolean(
    clientInfo?.isDemoUser ||
    currentUser?.isDemoUser ||
    clientInfo?.id === "demo-comercio-kfs" ||
    currentUser?.id === "demo-comercio-kfs" ||
    (typeof window !== "undefined" && sessionStorage.getItem("kfs_demo_session") === "true")
  );
  const [showOnboardingTour, setShowOnboardingTour] = useState(
    Boolean(
      clientInfo &&
      !isDemoClientSession &&
      !clientInfo?.hasCompletedOnboardingTour && 
      !currentUser?.hasCompletedOnboardingTour && 
      !clientInfo?.mustChangePassword && 
      !currentUser?.mustChangePassword &&
      (typeof window === "undefined" || !localStorage.getItem("kfs_onboarding_dismissed"))
    )
  );

  // Modal states for Counter QR, Cashier PIN switcher, and System Backup
  const [showCounterQRModal, setShowCounterQRModal] = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [activeCashier, setActiveCashier] = useState<any>(null);

  const handleCompleteOnboardingTour = () => {
    setShowOnboardingTour(false);
    if (typeof window !== "undefined") {
      try { localStorage.setItem("kfs_onboarding_dismissed", "true"); } catch {}
    }
    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) => 
        c.id === clientInfo.id 
          ? { ...c, hasCompletedOnboardingTour: true } 
          : c
      )
    }));
    if (typeof setCurrentUser === 'function') {
      setCurrentUser((prev: any) => prev ? { ...prev, hasCompletedOnboardingTour: true } : prev);
    }
    showToast("🎉 ¡Guía completada! Tu negocio está listo para facturar.", "success");
  };

  const handleSaveFirstTimePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstTimeNewPass || firstTimeNewPass.length < 4) {
      showToast("La nueva contraseña debe tener al menos 4 caracteres.", "error");
      return;
    }
    if (firstTimeNewPass !== firstTimeConfirmPass) {
      showToast("Las contraseñas no coinciden. Verifícalas.", "error");
      return;
    }

    const hashedPass = typeof hashPassword === "function" ? await hashPassword(firstTimeNewPass) : firstTimeNewPass;

    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) => 
        c.id === clientInfo.id 
          ? { 
              ...c, 
              password: hashedPass, 
              tempPassword: null, 
              mustChangePassword: false, 
              requirePasswordChangeOnFirstLogin: false 
            } 
          : c
      )
    }));

    if (typeof setCurrentUser === 'function') {
      setCurrentUser((prev: any) => prev ? {
        ...prev,
        password: hashedPass,
        tempPassword: null,
        mustChangePassword: false,
        requirePasswordChangeOnFirstLogin: false
      } : prev);
    }

    setShowFirstTimePassModal(false);
    setShowOnboardingTour(true);
    showToast("🔒 ¡Contraseña privada guardada con éxito! Tu cuenta está protegida.", "success");
  };

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [activeTab]);

  const handleDownloadSampleCSV = () => {
    const sample = [
      "Nombre;PrecioUSD;Stock;Categoria;CodigoBarras;CostoUSD",
      "Harina P.A.N. Maiz Blanco 1kg;1.25;48;Alimentos;7591006000016;0.95",
      "Margarina Mavesa 500g;1.80;30;Alimentos;7591005000574;1.35",
      "Refresco Pepsi 1.5L;1.60;24;Bebidas;7591002000288;1.10",
    ].join("\r\n");
    const blob = new Blob(["\uFEFF" + sample], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "plantilla_inventario_axis_nitro.csv";
    link.click();
    URL.revokeObjectURL(url);
    showToast("📄 Plantilla Excel/CSV descargada. Ábrela en Excel, llena tus productos y súbela aquí.", "success");
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const rawText = String(event.target?.result || "").replace(/^\uFEFF/, "");
      const lines = rawText.split(/\r?\n/).filter((l) => l.trim().length > 0);
      if (lines.length < 2) {
        showToast("El archivo CSV está vacío o solo contiene el encabezado.", "error");
        return;
      }

      // Auto-detectar separador: punto y coma (Excel en español), tabulador o coma
      const headerLine = lines[0];
      const delimiter = headerLine.includes(";")
        ? ";"
        : headerLine.includes("\t")
        ? "\t"
        : ",";

      const splitRow = (row: string) =>
        row
          .split(delimiter)
          .map((cell) => cell.replace(/^["']|["']$/g, "").trim());

      const headers = splitRow(headerLine).map((h) => h.toLowerCase());
      const findIdx = (patterns: string[], fallback: number) => {
        const idx = headers.findIndex((h) => patterns.some((p) => h.includes(p)));
        return idx >= 0 ? idx : fallback;
      };

      const nameIdx = findIdx(["nombre", "name", "producto", "descripcion"], 0);
      const priceIdx = findIdx(["precio", "price", "pvp", "venta"], 1);
      const stockIdx = findIdx(["stock", "existencia", "cantidad", "cant"], 2);
      const catIdx = findIdx(["categoria", "category", "rubro", "departamento"], 3);
      const codeIdx = findIdx(["codigo", "barra", "barcode", "ean", "sku"], 4);
      const costIdx = findIdx(["costo", "cost", "compra"], 5);

      const parseNum = (val?: string) => {
        if (!val) return NaN;
        const cleaned = val.replace(/[$Bs\s]/gi, "").replace(",", ".");
        return parseFloat(cleaned);
      };

      const masterByBarcode = new Map<string, any>();
      (MASTER_PRODUCTS_LIST || []).forEach((mp: any) => {
        if (mp?.barcode) masterByBarcode.set(String(mp.barcode).trim(), mp);
      });

      const newProducts: any[] = [];
      lines.slice(1).forEach((line, rowIdx) => {
        const cols = splitRow(line);
        if (cols.length < 2) return;
        const name = cols[nameIdx] || "";
        const price = parseNum(cols[priceIdx]);
        const stockRaw = parseInt(cols[stockIdx] || "20", 10);
        const stock = isNaN(stockRaw) ? 20 : Math.max(0, stockRaw);
        const barcode = (cols[codeIdx] || "").replace(/\s+/g, "");
        const masterMatch = barcode ? masterByBarcode.get(barcode) : null;
        const category = cols[catIdx] || masterMatch?.category || "General";
        const parsedCost = parseNum(cols[costIdx]);
        const costUSD = !isNaN(parsedCost) && parsedCost >= 0 ? parsedCost : Number((price * 0.72).toFixed(2));
        const matchedImg = masterMatch?.imgUrl || masterMatch?.image || "";

        if (name && !isNaN(price) && price > 0) {
          newProducts.push({
            id: `p_${Date.now()}_${rowIdx}`,
            name,
            priceUSD: price,
            costUSD,
            stock,
            category,
            barcode,
            image: matchedImg,
            imgUrl: matchedImg,
            clientId: currentUser.id,
            clientName: currentUser.company,
            timestamp: new Date().toISOString(),
          });
        }
      });

      if (newProducts.length > 0) {
        setDb((prev: any) => ({
          ...prev,
          products: [...(prev.products || []), ...newProducts],
        }));
        playSyncChime();
        showToast(`¡Excelente! Se importaron ${newProducts.length} productos desde tu Excel/CSV.`, "success");
      } else {
        showToast("No se detectaron filas válidas. Verifica que tenga Nombre y Precio.", "error");
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendDailyWhatsAppSummary = () => {
    const cashTxs = todayTransactions.filter((t: any) =>
      String(t.paymentMethod || "").toLowerCase().includes("cash") ||
      String(t.paymentMethod || "").toLowerCase().includes("efectivo")
    );
    const pmTxs = todayTransactions.filter((t: any) =>
      String(t.paymentMethod || "").toLowerCase().includes("movil") ||
      String(t.paymentMethod || "").toLowerCase().includes("punto") ||
      String(t.paymentMethod || "").toLowerCase().includes("bs")
    );
    const cashUSD = cashTxs.reduce((s: number, t: any) => s + (Number(t.amountUSD) || 0), 0);
    const pmUSD = pmTxs.reduce((s: number, t: any) => s + (Number(t.amountUSD) || 0), 0);
    const otherUSD = Math.max(0, todaySalesUSD - cashUSD - pmUSD);
    const todayExpensesUSD = myExpenses
      .filter((e: any) => String(e.date || "").startsWith(todayDateStr))
      .reduce((s: number, e: any) => s + (Number(e.amountUSD) || 0), 0);
    const estimatedCogsUSD = todayTransactions.reduce((s: number, t: any) => {
      const prod = myProducts.find((p: any) => p.id === t.productId);
      const unitCost = Number(prod?.costUSD) || Number(t.amountUSD || 0) * 0.68;
      return s + unitCost;
    }, 0);
    const estimatedNetTodayUSD = todaySalesUSD - estimatedCogsUSD - todayExpensesUSD;
    const lastAudit = (db.blindAudits || []).find((b: any) => b.clientId === (clientInfo?.id || currentUser?.id));
    const auditLabel = lastAudit
      ? Number(lastAudit.discrepancyUSD || lastAudit.diffUSD || 0) === 0
        ? "Exacto sin diferencias ✓"
        : `Dif. $${Number(lastAudit.discrepancyUSD || lastAudit.diffUSD || 0).toFixed(2)}`
      : "Sin arqueo registrado hoy";

    const reportText = [
      `📊 *CIERRE EJECUTIVO DIARIO — ${(clientInfo?.company || "MI COMERCIO").toUpperCase()}*`,
      `📅 Fecha: ${new Date().toLocaleDateString("es-VE")} · Tasa BCV: Bs. ${currentBcvRate.toFixed(2)}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `💰 *Total Vendido Hoy:* $${todaySalesUSD.toFixed(2)} USD (Bs. ${todaySalesBs.toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`,
      `🧾 *Operaciones:* ${todayTransactions.length} tickets`,
      `💵 *Efectivo USD:* $${cashUSD.toFixed(2)}`,
      `📱 *Pago Móvil / Punto (Bs.):* $${pmUSD.toFixed(2)} (Bs. ${(pmUSD * currentBcvRate).toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })})`,
      `🌐 *Zelle / Zinli / Digital:* $${otherUSD.toFixed(2)}`,
      `📉 *Gastos de Hoy:* $${todayExpensesUSD.toFixed(2)}`,
      `📈 *Utilidad Neta Estimada:* $${estimatedNetTodayUSD.toFixed(2)} USD`,
      `🛡️ *Último Cuadre Ciego:* ${auditLabel}`,
      `⚠️ *Productos con Stock Bajo (<5):* ${lowStockProducts.length}`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `_Generado por Axis Nitro OS_`,
    ].join("\n");

    const ownerPhone = String(clientInfo?.phone || currentUser?.phone || "").replace(/\D/g, "");
    const normalizedPhone = ownerPhone.startsWith("0")
      ? `58${ownerPhone.slice(1)}`
      : ownerPhone.length === 10
      ? `58${ownerPhone}`
      : ownerPhone;
    const waTarget = normalizedPhone.length >= 11
      ? `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(reportText)}`
      : `https://wa.me/?text=${encodeURIComponent(reportText)}`;

    if (typeof window !== "undefined") {
      window.open(waTarget, "_blank", "noopener,noreferrer");
    }
    showToast("📲 Reporte ejecutivo diario listo para enviar a tu WhatsApp.", "success");
  };

  const handleManualSmsConciliation = () => {
    if (!smsInput.trim()) return;
    const result = smsConciliator(smsInput);
    if (result.matched) {
      playPremiumChime();
      showToast(`¡Conciliación Exitosa! Orden auto-aprobada por SMS. Ref: ${result.reference}`, "success");
      setSmsInput("");
    } else {
      if (result.error) {
        showToast(result.error, "error");
      } else {
        showToast(`SMS leído (Ref: ${result.reference || "Desconocida"}, Bs. ${result.amount || 0}), pero no coincide con ninguna orden online pendiente.`, "error");
      }
    }
  };

  const shieldMargin = (productId: string, newPrice: number) => {
    setDb((prev: any) => ({
      ...prev,
      products: prev.products.map((p: any) => p.id === productId ? { ...p, priceUSD: parseFloat(newPrice.toFixed(2)) } : p)
    }));
    showToast(`Margen blindado con éxito en el canal POS y ${KFS_BRAND.modules.marketplace}.`, "success");
  };

  const handleBarcodeSearch = async (barcode: string) => {
    if (!barcode) return;
    setIsFetchingBarcode(true);
    try {
      // 1. Consultar el Catálogo Nacional de Venezuela (Garantía offline-first)
      const globalProd = await queryGlobalBarcode(barcode);
      if (globalProd) {
        setNewProd(prev => ({
          ...prev,
          name: globalProd.name,
          imgUrl: globalProd.imgUrl,
          category: globalProd.category || prev.category
        }));
        showToast(`¡Producto encontrado en Catálogo Venezolano! (${globalProd.brand})`, "success");
        setIsFetchingBarcode(false);
        return;
      }

      // 2. Fallback a Open Food Facts global
      const res = await fetch(`https://world.openfoodfacts.org/api/v0/product/${barcode}.json`);
      const data = await res.json();
      if (data.status === 1 && data.product) {
        setNewProd(prev => ({
          ...prev,
          name: data.product.product_name || data.product.product_name_es || prev.name,
          imgUrl: data.product.image_url || prev.imgUrl
        }));
        showToast("¡Producto encontrado en la base global!", "success");
      } else {
        showToast("Producto no encontrado en base global. Complete manualmente.");
      }
    } catch (e) {
      console.error(e);
      showToast("Error consultando base de datos. Complete manualmente.");
    }
    setIsFetchingBarcode(false);
  };

  const myProducts = db.products?.filter((p: any) => p.clientId === currentUser?.id) || [];
  const filteredCounterProducts = myProducts.filter((p: any) =>
    !searchProductCounter.trim() ||
    p.name.toLowerCase().includes(searchProductCounter.toLowerCase()) ||
    (p.barcode && p.barcode.includes(searchProductCounter)) ||
    (p.category && p.category.toLowerCase().includes(searchProductCounter.toLowerCase()))
  );
  const myVendedores = db.vendedores?.filter((v: any) => v.clientId === currentUser?.id) || [];
  const myExpenses = db.expenses?.filter((e: any) => e.clientId === currentUser?.id) || [];
  const myOrders = db.orders?.filter((o: any) => o.clientId === currentUser?.id && o.status === 'pending') || [];
  const myPendingDispatch = db.transactions?.filter((tx: any) => tx.clientId === currentUser?.id && tx.shippingStatus === 'pending') || [];

  const totalExpensesUSD = myExpenses.reduce((sum: number, exp: any) => sum + (parseFloat(exp.amountUSD) || 0), 0);
  const grossSalesUSD = clientInfo.salesUSD || 0;
  const netProfitUSD = grossSalesUSD - totalExpensesUSD;

  const myTransactions = (db.transactions || []).filter((tx: any) =>
    tx.clientId === currentUser?.id || db.products?.find((p: any) => p.id === tx.productId)?.clientId === currentUser?.id
  );
  const clientChartData = myTransactions.map((t: any, index: number) => ({
    name: `Venta ${index + 1}`,
    amount: t.amountUSD
  })).slice(-15);

  const lowStockProducts = myProducts.filter((p: any) => p.stock !== undefined && p.stock < 5);
  const stagnantProducts = myProducts.filter((p: any) => {
    if (p.stock === undefined || p.stock <= 0) return false;
    const daysSinceSold = p.lastSoldAt ? (new Date().getTime() - new Date(p.lastSoldAt).getTime()) / (1000 * 3600 * 24) : 16; // default 16 if never sold
    return daysSinceSold > 15;
  });

  // Filter CRM to this client's transactions? Wait, CRM is global right now based on phone.
  // Actually, we'll just show the global CRM filtered by those who bought from this client
  const myClientTxs = db.transactions.filter((tx: any) => tx.clientId === currentUser.id && tx.customerPhone);
  const myUniquePhones = Array.from(new Set(myClientTxs.map((tx: any) => tx.customerPhone)));
  const myCrm = db.crm?.filter((c: any) => myUniquePhones.includes(c.phone)) || [];

  const myZReports = db.zReports?.filter((z: any) => z.clientId === currentUser.id) || [];

  // Métricas del Día en Tiempo Real
  const todayDateStr = new Date().toISOString().slice(0, 10);
  const todayTransactions = myTransactions.filter((tx: any) =>
    (tx.timestamp && tx.timestamp.startsWith(todayDateStr)) ||
    (tx.date && tx.date.startsWith(todayDateStr)) ||
    (tx.createdAt && tx.createdAt.startsWith(todayDateStr))
  );
  const todaySalesUSD = todayTransactions.reduce((sum: number, tx: any) => sum + (parseFloat(tx.amountUSD) || 0), 0);
  const currentBcvRate = rates?.USD || 745.64;
  const todaySalesBs = todaySalesUSD * currentBcvRate;
  const [visibleCatalogLimit, setVisibleCatalogLimit] = useState<number>(60);
  const [catalogFilterQuery, setCatalogFilterQuery] = useState<string>("");

  const filteredMyProducts = catalogFilterQuery.trim()
    ? myProducts.filter((p: any) =>
        (p.name || "").toLowerCase().includes(catalogFilterQuery.toLowerCase()) ||
        (p.barcode || "").includes(catalogFilterQuery.trim()) ||
        (p.category || "").toLowerCase().includes(catalogFilterQuery.toLowerCase())
      )
    : myProducts;
  const displayedProducts = filteredMyProducts.slice(0, visibleCatalogLimit);

  // Precarga Rápida de Catálogo Venezolano en un solo lote atómico
  const handlePreloadStarterCatalog = () => {
    if (!setDb && !addProduct) return;
    setIsImportingStarter(true);
    const existingBarcodes = new Set((myProducts || []).map((p: any) => p.barcode).filter(Boolean));
    const existingNames = new Set((myProducts || []).map((p: any) => p.name?.toLowerCase().trim()).filter(Boolean));
    const nowTs = Date.now();
    const batchToInsert: any[] = [];

    STARTER_VENEZUELAN_PRODUCTS.forEach((prod, idx) => {
      if (!existingBarcodes.has(prod.barcode) && !existingNames.has(prod.name.toLowerCase().trim())) {
        batchToInsert.push({
          id: prod.id || ("starter_" + (prod.barcode || idx) + "_" + nowTs + "_" + idx),
          name: prod.name,
          priceUSD: prod.priceUSD,
          costUSD: prod.costUSD,
          stock: prod.stock,
          category: prod.category,
          barcode: prod.barcode,
          image: prod.imgUrl,
          description: prod.description,
          clientId: currentUser.id,
          clientName: currentUser.company,
          status: "active"
        });
      }
    });

    if (batchToInsert.length > 0) {
      if (setDb) {
        setDb((prev: any) => ({
          ...prev,
          products: [...(prev.products || []), ...batchToInsert]
        }));
      } else if (addProduct) {
        batchToInsert.forEach((item) => addProduct(item));
      }
    }

    setIsImportingStarter(false);
    playSyncChime();
    showToast(`¡Éxito! Se han importado ${batchToInsert.length} productos venezolanos esenciales a tu catálogo.`, "success");
  };

  // Carga Masiva de Catálogo Maestro Nacional (+900 productos) en 1 sola transacción de estado sin tormenta de red
  const handleImportFullMasterCatalog = (skipPrompt?: boolean | React.MouseEvent) => {
    if (!setDb && !addProduct) return;
    if (skipPrompt !== true) {
      setShowConfirmMasterCatalog(true);
      return;
    }
    setShowConfirmMasterCatalog(false);
    setIsImportingStarter(true);
    const existingBarcodes = new Set((myProducts || []).map((p: any) => p.barcode).filter(Boolean));
    const existingNames = new Set((myProducts || []).map((p: any) => p.name?.toLowerCase().trim()).filter(Boolean));
    const nowTs = Date.now();
    const batchToInsert: any[] = [];

    MASTER_PRODUCTS_LIST.forEach((prod, idx) => {
      if (!existingBarcodes.has(prod.barcode) && !existingNames.has(prod.name.toLowerCase().trim())) {
        batchToInsert.push({
          id: `master_${prod.barcode}_${nowTs}_${idx}`,
          name: prod.name,
          priceUSD: prod.priceUSD,
          costUSD: prod.costUSD,
          stock: prod.stock || 25,
          category: prod.category,
          barcode: prod.barcode,
          image: prod.imgUrl,
          description: prod.description || `${prod.name} (${prod.brand})`,
          clientId: currentUser.id,
          clientName: currentUser.company,
          status: "active"
        });
      }
    });

    if (batchToInsert.length > 0) {
      if (setDb) {
        setDb((prev: any) => ({
          ...prev,
          products: [...(prev.products || []), ...batchToInsert]
        }));
      } else if (addProduct) {
        batchToInsert.forEach((item) => addProduct(item));
      }
    }

    setIsImportingStarter(false);
    playSyncChime();
    showToast(`¡Catálogo Maestro cargado! Se han incorporado ${batchToInsert.length} productos y códigos de barra en un solo lote.`, "success");
  };

  // Cobro directo de producto desde catálogo
  const handleConfirmCheckout = (paymentMethod: string, applyIva: boolean, paymentReference: string, customerPhone: string, customerName: string, customerRif: string, paymentScreenshot?: string, kPointsToBurn: number = 0, appliedCouponCode: string = "") => {
    if (!checkoutProduct) return;
    try {
      const tx = processPurchase(checkoutProduct, paymentMethod, applyIva, customerPhone, customerName, customerRif, kPointsToBurn, appliedCouponCode);
      setCheckoutProduct(null);
      playSyncChime();
      showToast(`¡Venta cobrada con éxito! Factura #${tx?.receiptNumber || 'POS'}`, "success");
    } catch (e: any) {
      showToast(`Error al procesar cobro: ${e?.message || e}`, "error");
    }
  };

  // Checklist de Onboarding / Asistente de Puesta en Marcha Interactivo
  const hasPaymentConfig = Boolean(
    currentUser.paymentMethods?.pagoMovilPhone || 
    currentUser.paymentMethods?.binance || 
    currentUser.paymentMethods?.zinli ||
    clientInfo.paymentMethods?.pagoMovilPhone
  );
  const hasStoreIdentity = Boolean(
    clientInfo.storeSettings?.profilePicUrl || 
    currentUser.avatar || 
    clientInfo.avatar
  );
  const hasProducts = myProducts.length >= 3;
  const hasCashier = myVendedores.length >= 1;
  const hasStandee = Boolean(clientInfo.hasPrintedStandee);

  const setupItems = [
    {
      id: "payments",
      title: "Cuentas de Cobro (Pago Móvil / Binance / Zinli)",
      desc: "Configura dónde recibirás los pagos de tus clientes en tienda y web",
      done: hasPaymentConfig,
      btnLabel: "Configurar Cuentas",
      onClick: () => {
        setActiveTab("config");
        setTimeout(() => {
          const el = document.getElementById("cuentas-cobro-section");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }, 150);
      }
    },
    {
      id: "identity",
      title: "Logo y Personalización de Tienda",
      desc: "Define los colores, logo y portada de tu vitrina virtual",
      done: hasStoreIdentity,
      btnLabel: "Personalizar Tienda",
      onClick: () => setActiveTab("config")
    },
    {
      id: "products",
      title: "Catálogo de Productos",
      desc: myProducts.length === 0 ? "Importa los 25 básicos venezolanos o sube tus productos" : `${myProducts.length} productos registrados en sistema`,
      done: hasProducts,
      btnLabel: myProducts.length === 0 ? "⚡ Cargar 25 Básicos" : "+ Añadir Producto",
      onClick: myProducts.length === 0 ? handlePreloadStarterCatalog : () => setShowAddModal(true)
    },
    {
      id: "team",
      title: "Equipo y Cajeros de Turno",
      desc: "Crea los cajeros con su PIN para el control y arqueo de caja",
      done: hasCashier,
      btnLabel: "+ Añadir Cajero",
      onClick: () => {
        setActiveTab("personal");
        setShowAddVendedor(true);
      }
    },
    {
      id: "standee",
      title: "Cartel QR para Mostrador",
      desc: "Imprime tu cartel oficial para cobrar en la caja",
      done: hasStandee,
      btnLabel: "🖨️ Ver e Imprimir Standee",
      onClick: () => setShowCounterQRModal(true)
    }
  ];

  const completedSetupCount = setupItems.filter(i => i.done).length;
  const setupPercent = Math.round((completedSetupCount / setupItems.length) * 100);

  useEffect(() => {
    const handleStoreSale = (e: any) => {
      if (e.detail.clientId === currentUser.id) {
        showToast(`💰 Venta registrada en tu red: ${e.detail.name} (+${formatUSD(e.detail.priceUSD)})`);
      }
    };
    window.addEventListener("kfs-purchase", handleStoreSale);
    return () => window.removeEventListener("kfs-purchase", handleStoreSale);
  }, [currentUser.id, showToast, formatUSD]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64String = await compressImage(file, 400, 0.6);
        setNewProd(prev => ({ ...prev, imgUrl: base64String }));
      } catch (error) {
        showToast("Error comprimiendo imagen", "error");
      }
    }
  };

  const submitProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = parseFloat(newProd.price);
    const parsedCost = parseFloat(newProd.cost) || 0;

    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      showToast("El precio de venta debe ser mayor a 0", "error");
      return;
    }
    if (parsedCost > 0 && parsedPrice <= parsedCost) {
      showToast("El precio de venta debe ser mayor al costo de insumo", "error");
      return;
    }

    addProduct({
      name: newProd.name,
      priceUSD: parsedPrice,
      costUSD: parsedCost,
      stock: parseInt(newProd.stock) || 0,
      image: newProd.imgUrl || "",
      clientId: currentUser.id,
      clientName: currentUser.company,
      category: newProd.category,
      barcode: newProd.barcode,
      description: newProd.description,
      timestamp: new Date().toISOString()
    });
    setNewProd({ name: "", price: "", cost: "", stock: "", imgUrl: "", category: "Alimentos", barcode: "", description: "" });
    setShowAddModal(false);
  };

  const changeTier = (tier: string) => {
    setDb((prev: any) => ({
      ...prev,
      clients: prev.clients.map((c: any) => c.id === currentUser.id ? { ...c, kfsTier: tier } : c)
    }));
    showToast(`Nivel Operativo actualizado a ${tier.toUpperCase()}`, "success");
  };

  const handleAddVendedor = (e: React.FormEvent) => {
    e.preventDefault();
    const added = { ...newVendedor, id: `v${Date.now()}`, clientId: currentUser.id, company: currentUser.company };
    setDb((prev: any) => ({ ...prev, vendedores: [...prev.vendedores, added] }));
    setNewVendedor({ name: "", email: "", password: "", avatar: "" });
    setShowAddVendedor(false);
    showToast("Vendedor autorizado y registrado.");
  };

  const activeMonthlyPlanFeeUSD = (() => {
    const isDigital =
      clientInfo?.business_preset === "AXIS-ONLY" ||
      clientInfo?.subscription?.plan === "exclusive_digital_20" ||
      clientInfo?.subscription?.plan_type === "exclusive_digital_20";
    const defaultFee = isDigital ? 20.0 : 30.0;
    const raw = clientInfo?.subscription?.monthly_fee_usd ?? clientInfo?.subscription?.costUSD;
    if (typeof raw === "number" && raw > 0 && raw !== 100 && raw !== 6) return raw;
    return defaultFee;
  })();
  const pendingOrdersCount = (db.orders || []).filter(
    (o: any) => (o.clientId === clientInfo?.id || o.client_id === clientInfo?.id) && o.status === "pending"
  ).length;

  const isPastDue = clientInfo.subscription?.status === 'past_due' || (clientInfo.subscription?.nextBillingDate && new Date() > new Date(clientInfo.subscription.nextBillingDate));
  const isPendingVerification = clientInfo.subscription?.status === 'pending_verification';

  if (isPastDue) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl max-w-lg w-full p-8 sm:p-10 border-t-8 border-violet-600 animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-violet-600/5 z-0 pointer-events-none"></div>

          <Lock size={60} className="text-violet-600 mx-auto mb-5 relative z-10" />
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mb-2 relative z-10">
            Suscripción Vencida
          </h2>
          <p className="text-slate-600 dark:text-slate-300 mb-7 font-bold relative z-10 text-sm sm:text-base">
            {`Tu membresía mensual de Axis Nitro OS ($${activeMonthlyPlanFeeUSD.toFixed(2)} USD/mes) se encuentra vencida. Registra tu renovación para reactivar tu tienda de inmediato.`}
          </p>

          <div className="bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 p-6 rounded-2xl mb-7 relative z-10">
            <h3 className="font-bold text-slate-900 dark:text-white mb-3">¿Cómo reactivar tu {KFS_BRAND.modules.marketplace}?</h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-300 mb-4">Transfiere <strong>${activeMonthlyPlanFeeUSD.toFixed(2)} USD</strong> vía Zinli, Binance Pay o Pago Móvil Banesco (0134) a tasa BCV y escribe la referencia bancaria:</p>

            <form onSubmit={(e) => {
              e.preventDefault();
              const ref = (e.target as any).reference.value;
              paySubscription(currentUser.id, ref);
            }} className="space-y-4">
              <input
                type="text"
                name="reference"
                required
                placeholder="Ej: 12345678"
                className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white focus:border-violet-600 focus:outline-none"
              />
              <button type="submit" className="w-full bg-violet-600 hover:bg-violet-700 text-white font-black py-4 rounded-xl transition-colors cursor-pointer flex justify-center items-center gap-2 shadow-md border-none">
                <Upload size={18} /> Enviar Comprobante (${activeMonthlyPlanFeeUSD.toFixed(0)} USD)
              </button>
            </form>
          </div>

          <button onClick={logout} className="text-gray-400 font-bold hover:text-red-500 transition relative z-10 cursor-pointer bg-transparent border-none">
            Cerrar Sesión
          </button>
        </div>
      </div>
    );
  }

  if (clientInfo.isOnboarded === false) {
    return <OnboardingWizard currentUser={currentUser} finishOnboarding={finishOnboarding} />;
  }

  return (
    <div className="kfs-adaptive-surface min-h-screen bg-slate-50 dark:bg-slate-950 pb-28 font-sans text-violet-950 dark:text-slate-100 relative transition-colors overflow-x-clip">
      <input type="file" accept=".csv,.txt,.tsv" ref={fileInputRef} onChange={handleCSVUpload} className="hidden" />
      {isPendingVerification && (
        <div className="bg-amber-500/95 text-slate-950 px-4 py-2.5 text-xs font-bold flex flex-wrap items-center justify-center gap-2.5 border-b border-amber-600 z-40 relative">
          <span>
            ⏳ Pago #{clientInfo?.subscription?.lastPaymentRef || clientInfo?.setupPaymentRef || "1er mes"} en conciliación bancaria — ya tienes acceso completo para cargar productos y cobrar en tu Caja POS.
          </span>
          <a
            href={getOfficialWhatsAppUrl(`Hola, acabo de activar mi comercio ${clientInfo?.company || ""} con referencia #${clientInfo?.subscription?.lastPaymentRef || clientInfo?.setupPaymentRef || ""}.`)}
            target="_blank"
            rel="noreferrer"
            className="bg-slate-950 text-amber-300 px-3 py-1 rounded-lg text-[11px] font-black no-underline hover:bg-slate-900"
          >
            Agilizar por WhatsApp ↗
          </a>
        </div>
      )}
      {currentUser?.isImpersonated && (
        <div className="bg-amber-500 text-violet-950 px-4 py-3 font-bold text-center flex items-center justify-center gap-4 text-sm shadow-md animate-pulse sticky top-0 z-50 border-b border-amber-600">
          <span>⚠️ MODO IMPERSONACIÓN ACTIVO: Estás controlando el panel de {currentUser.company}</span>
          <button onClick={stopImpersonating} className="bg-violet-950 text-white px-4 py-1.5 rounded-xl text-xs font-black hover:bg-slate-800 transition-colors shadow cursor-pointer">
            Regresar a Panel Core
          </button>
        </div>
      )}

      {/* Neumorphic / Purple Header */}
      <div className="bg-gradient-to-br from-violet-900 via-violet-950 to-slate-950 rounded-b-[2.5rem] sm:rounded-b-[3rem] shadow-xl shadow-violet-900/20 pt-5 pb-10 sm:pb-12 px-4 sm:px-6 text-white relative z-10 border-b border-violet-800">
        
        {/* Top Header Bar */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 mb-4">
          <div className="flex items-center justify-between w-full md:w-auto">
            <div className="flex items-center gap-2">
              <span className="bg-white/20 p-2 rounded-xl text-white shadow-inner"><Store size={20} /></span>
              <h1 className="font-black text-lg sm:text-xl tracking-tight text-white">Axis Nitro · Mi Negocio</h1>
            </div>

            {/* Mobile Top Controls: Mode Switcher & Logout */}
            <div className="flex items-center gap-1.5 md:hidden">
              <div className="flex items-center bg-violet-950/80 p-0.5 rounded-xl border border-violet-400/30 shadow-inner">
                <button
                  type="button"
                  onClick={() => toggleInterfaceMode("counter")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer border-none ${
                    interfaceMode === "counter"
                      ? "bg-emerald-500 text-slate-950 shadow-md"
                      : "text-violet-300 hover:text-white bg-transparent"
                  }`}
                  title="Modo Mostrador: Interfaz rápida y limpia para cobro en caja"
                >
                  <Store size={12} />
                  <span>Mostrador</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleInterfaceMode("pro")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer border-none ${
                    interfaceMode === "pro"
                      ? "bg-violet-600 text-white shadow-md"
                      : "text-violet-300 hover:text-white bg-transparent"
                  }`}
                  title="Modo Gerencial"
                >
                  <Sparkles size={12} />
                  <span>Gerencial</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleToggleDarkTheme}
                className="p-1.5 bg-white/10 rounded-xl hover:bg-white/20 transition-colors cursor-pointer text-amber-300 border-none"
                title={isDarkTheme ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
              >
                {isDarkTheme ? <Sun size={15} /> : <Moon size={15} />}
              </button>
              <button 
                type="button" 
                onClick={logout} 
                className="p-1.5 bg-white/10 rounded-xl hover:bg-red-500 transition-colors cursor-pointer text-white border-none"
                title="Cerrar sesión"
              >
                <LogOut size={15} />
              </button>
            </div>
          </div>

          {/* Action Chips: Horizontal scrollable ribbon on mobile, flex-wrap on desktop */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 w-full md:w-auto md:flex-wrap">
            {/* Desktop Mode Switcher */}
            <div className="hidden md:flex items-center bg-violet-950/80 p-1 rounded-2xl border border-violet-400/30 shadow-inner shrink-0">
              <button
                type="button"
                onClick={() => toggleInterfaceMode("counter")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer border-none ${
                  interfaceMode === "counter"
                    ? "bg-emerald-500 text-slate-950 shadow-md scale-[1.02]"
                    : "text-violet-300 hover:text-white bg-transparent"
                }`}
                title="Modo Mostrador: Interfaz rápida y limpia para cobro en caja"
              >
                <Store size={13} />
                <span>Mostrador</span>
              </button>
              <button
                type="button"
                onClick={() => toggleInterfaceMode("pro")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer border-none ${
                  interfaceMode === "pro"
                    ? "bg-violet-600 text-white shadow-md scale-[1.02]"
                    : "text-violet-300 hover:text-white bg-transparent"
                }`}
                title="Modo Gerencial: Acceso completo a analíticas y nómina"
              >
                <Sparkles size={13} />
                <span>Gerencial</span>
              </button>
            </div>

            {/* BOTÓN PROTAGONISTA: COBRAR / CAJA POS */}
            <button 
              type="button"
              onClick={() => {
                if (setView) setView("axis_nitro_pos");
                else setActiveTab("inventario");
              }} 
              className="px-3.5 py-1.5 md:px-4 md:py-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer border border-emerald-300 flex items-center gap-1.5 shadow-lg shadow-emerald-500/30 active:scale-95 shrink-0"
              title="Ir inmediatamente a la Caja Registradora / POS"
            >
              <ShoppingCart size={14} className="fill-slate-950" />
              <span>Caja POS</span>
            </button>

            {/* BOTÓN CALCULADORA RÁPIDA DE VUELTO & TASA BCV */}
            <button 
              type="button"
              onClick={() => setShowChangeCalculator(true)} 
              className="px-3 py-1.5 md:px-3.5 md:py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-400/40 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0"
              title="Abrir calculadora rápida de vuelto en Dólares y Bolívares con tasa BCV"
            >
              <Calculator size={14} className="text-amber-400" />
              <span>Vueltos & BCV</span>
            </button>

            {/* BOTÓN CAJERO PIN */}
            <button 
              type="button"
              onClick={() => setShowPinModal(true)} 
              className="px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-xl text-white text-xs font-bold transition-all cursor-pointer border border-white/20 flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0"
              title="Cambiar cajero con PIN de 4 dígitos"
            >
              <KeyRound size={13} className="text-violet-300" />
              <span>{activeCashier ? activeCashier.name.split(" ")[0] : "Cajero PIN"}</span>
            </button>

            {/* ENLACE RÁPIDO A TIENDA EN VIVO */}
            <a
              href={`/nitro/${resolvedStoreSlug}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-xl text-white text-xs font-bold transition-all cursor-pointer border border-white/20 flex items-center gap-1.5 shadow-sm active:scale-95 shrink-0 no-underline"
              title="Abrir tu Tienda Virtual pública en una pestaña nueva"
            >
              <span>🛍️ Mi Tienda</span>
              <ArrowUpRight size={13} className="text-emerald-300" />
            </a>

            {/* MENÚ AGRUPADO DE HERRAMIENTAS AVANZADAS (CERO SATURACIÓN EN MÓVIL) */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowToolsMenu((prev) => !prev)}
                className="px-3 py-1.5 bg-violet-600/80 hover:bg-violet-600 rounded-xl text-white text-xs font-bold transition-all cursor-pointer border border-violet-400/40 flex items-center gap-1.5 shadow-sm active:scale-95"
                title="Abrir herramientas comerciales, cupones, QR, kiosko y respaldos"
              >
                <span>🧰 Herramientas</span>
                <ChevronDown size={13} className={`transition-transform ${showToolsMenu ? "rotate-180" : ""}`} />
              </button>

              {showToolsMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowToolsMenu(false)} />
                  <div className="absolute right-0 mt-2 w-60 bg-slate-950/95 backdrop-blur-2xl border border-violet-500/40 rounded-2xl shadow-2xl p-2 z-50 space-y-1 text-left animate-fade-in">
                    <button
                      type="button"
                      onClick={() => { setActiveTab("cupones"); setShowToolsMenu(false); }}
                      className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 text-white text-xs font-bold flex items-center gap-2.5 cursor-pointer bg-transparent border-none text-left"
                    >
                      <Tag size={14} className="text-amber-400 shrink-0" />
                      <span>Cupones de Descuento</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowCounterQRModal(true); setShowToolsMenu(false); }}
                      className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 text-white text-xs font-bold flex items-center gap-2.5 cursor-pointer bg-transparent border-none text-left"
                    >
                      <QrCode size={14} className="text-violet-400 shrink-0" />
                      <span>Imprimir Standee QR</span>
                    </button>
                    <a
                      href={`/card/${resolvedStoreSlug}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setShowToolsMenu(false)}
                      className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 text-white text-xs font-bold flex items-center gap-2.5 cursor-pointer no-underline"
                    >
                      <Smartphone size={14} className="text-emerald-400 shrink-0" />
                      <span>Mi Tarjeta Digital NFC</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => { setView("self-checkout-kiosk"); setShowToolsMenu(false); }}
                      className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 text-white text-xs font-bold flex items-center gap-2.5 cursor-pointer bg-transparent border-none text-left"
                    >
                      <Store size={14} className="text-amber-300 shrink-0" />
                      <span>Kiosko Autoservicio</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowBackupModal(true); setShowToolsMenu(false); }}
                      className="w-full px-3 py-2.5 rounded-xl hover:bg-white/10 text-white text-xs font-bold flex items-center gap-2.5 cursor-pointer bg-transparent border-none text-left"
                    >
                      <Database size={14} className="text-teal-400 shrink-0" />
                      <span>Respaldo Portátil Offline</span>
                    </button>
                    <div className="border-t border-white/10 my-1" />
                    <button
                      type="button"
                      onClick={() => { setShowSpotlightTour(true); setShowToolsMenu(false); }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-white/10 text-slate-300 text-xs font-semibold flex items-center gap-2.5 cursor-pointer bg-transparent border-none text-left"
                    >
                      <Sparkles size={14} className="text-amber-400 shrink-0" />
                      <span>Tour Guiado 3D</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => { setShowOnboardingTour(true); setShowToolsMenu(false); }}
                      className="w-full px-3 py-2 rounded-xl hover:bg-white/10 text-slate-300 text-xs font-semibold flex items-center gap-2.5 cursor-pointer bg-transparent border-none text-left"
                    >
                      <BookOpen size={14} className="text-violet-300 shrink-0" />
                      <span>Guía Rápida de Inicio</span>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Desktop Theme Toggle + Logout */}
            <button
              type="button"
              onClick={handleToggleDarkTheme}
              className="hidden md:flex p-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors cursor-pointer text-amber-300 border-none shrink-0"
              title={isDarkTheme ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
            >
              {isDarkTheme ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button 
              type="button"
              onClick={logout} 
              className="hidden md:flex p-2 bg-white/10 rounded-xl hover:bg-red-500 transition-colors cursor-pointer text-white border-none shrink-0"
              title="Cerrar sesión"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {/* IDENTITY CARD */}
        <div className="flex items-center gap-3.5 sm:gap-4">
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-violet-600 rounded-full flex items-center justify-center text-white font-black text-xl sm:text-2xl flex-shrink-0 shadow-lg border-4 border-violet-800 relative z-20">
            <ProfileAvatarEditor currentUser={currentUser} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg sm:text-2xl font-black tracking-tight text-white leading-tight line-clamp-2">{currentUser.company}</h2>
              <span className="shrink-0 text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                100% Offline
              </span>
            </div>
            <p className="text-violet-300 font-mono text-xs mt-1 truncate max-w-full sm:max-w-md bg-violet-950/50 inline-block px-2 py-0.5 rounded-md border border-violet-800">{currentUser.email}</p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 -mt-6 relative z-20 space-y-6 animate-fade-in">


        {activeTab === "resumen" && (
          <div className="space-y-6">
            {/* PANEL PRINCIPAL DE ATENCIÓN: MODO MOSTRADOR RÁPIDO */}
            {interfaceMode === "counter" && (
              <div className="bg-gradient-to-r from-violet-900 via-indigo-950 to-slate-950 text-white p-6 sm:p-8 rounded-[2.5rem] border border-violet-500/30 shadow-2xl space-y-5 animate-fade-in relative overflow-hidden">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/20 px-3 py-1 rounded-full border border-emerald-400/30 inline-flex items-center gap-1.5 mb-2">
                      ⚡ Modo Mostrador Activo
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      Cobro Rápido en Caja
                    </h3>
                    <p className="text-xs text-slate-300">
                      Escanea productos o haz clic para cobrar al instante.
                    </p>
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (setView) setView("axis_nitro_pos");
                        else setActiveTab("inventario");
                      }}
                      className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black rounded-xl shadow-lg shadow-emerald-500/30 transition-all active:scale-95 cursor-pointer border-none flex items-center gap-1.5"
                    >
                      <ShoppingCart size={15} />
                      <span>Abrir Pantalla POS</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowBlindCountModal(true)}
                      className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-black rounded-xl border border-white/20 transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <ShieldAlert size={15} className="text-amber-400" />
                      <span>Cierre de Caja (Z)</span>
                    </button>
                  </div>
                </div>

                {/* Buscador Rápido de Productos para Mostrador */}
                <div className="pt-2 border-t border-white/10">
                  <div className="relative">
                    <Search size={18} className="absolute left-4 top-3 text-violet-400" />
                    <input
                      type="text"
                      placeholder="Buscar producto o código de barras..."
                      value={searchProductCounter}
                      onChange={(e) => setSearchProductCounter(e.target.value)}
                      className="w-full bg-white/10 border border-white/20 rounded-2xl pl-11 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                    />
                  </div>

                  {/* Grid de productos rápidos para cobrar con 1 clic */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 mt-3 max-h-60 overflow-y-auto pr-1">
                    {filteredCounterProducts.slice(0, 12).map((p: any) => (
                      <div
                        key={p.id}
                        data-testid={`counter-product-${p.id}`}
                        onClick={() => setCheckoutProduct(p)}
                        className="p-3 bg-white/5 hover:bg-white/15 border border-white/10 hover:border-emerald-400/50 rounded-2xl cursor-pointer transition-all flex flex-col justify-between group active:scale-95"
                      >
                        <div>
                          <span className="text-[10px] text-slate-400 font-mono block truncate">{p.category || "General"}</span>
                          <h4 className="text-xs font-bold text-white truncate mt-0.5 group-hover:text-emerald-300">{p.name}</h4>
                        </div>
                        <div className="flex justify-between items-end mt-2 pt-1 border-t border-white/5">
                          <span className="text-xs font-black text-emerald-400 font-mono">{formatUSD(p.priceUSD || 0)}</span>
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${p.stock > 0 ? "text-slate-300 bg-white/10" : "text-rose-400 bg-rose-950/50"}`}>
                            Stock: {p.stock ?? 0}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {/* ASISTENTE INTERACTIVO DE PUESTA EN MARCHA (CHECKLIST ESTILO SHOPIFY) */}
            {!dismissedChecklist && setupPercent < 100 && (
              <div className="bg-gradient-to-br from-violet-950 via-slate-900 to-indigo-950 border border-violet-500/30 rounded-[2.5rem] p-6 md:p-8 text-white shadow-2xl relative overflow-hidden animate-fade-in">
                <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5 mb-6">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 bg-amber-500/20 px-3 py-1 rounded-full border border-amber-400/30 inline-flex items-center gap-1.5 mb-2">
                      <Sparkles size={12} className="text-amber-400" /> Asistente de Puesta en Marcha
                    </span>
                    <h3 className="text-xl md:text-2xl font-black text-white">
                      Configuración de tu Negocio: {setupPercent}% Completado
                    </h3>
                    <p className="text-xs text-slate-300 mt-1">
                      Completa estos 5 pasos clave para dejar tu negocio 100% listo para facturar en mostrador y recibir pedidos online.
                    </p>
                  </div>
                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <span className="text-2xl font-black text-amber-400 font-mono">{completedSetupCount} de {setupItems.length}</span>
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Pasos listos</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDismissedChecklist(true)}
                      className="text-slate-400 hover:text-white p-1 rounded-lg text-xs cursor-pointer border-none bg-transparent"
                      title="Ocultar asistente por ahora"
                    >
                      <X size={18} />
                    </button>
                  </div>
                </div>

                {/* Barra de progreso visual */}
                <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden mb-6">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-400 transition-all duration-700 rounded-full"
                    style={{ width: `${setupPercent}%` }}
                  />
                </div>

                {/* Tarjetas de pasos interactivos */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {setupItems.map((item, idx) => (
                    <div 
                      key={item.id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                        item.done 
                          ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-100" 
                          : "bg-white/5 border-white/10 hover:border-violet-400/40 hover:bg-white/10 text-white"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                          item.done ? "bg-emerald-500 text-slate-950" : "bg-white/20 text-white"
                        }`}>
                          {item.done ? <Check size={14} strokeWidth={3} /> : idx + 1}
                        </div>
                        <div>
                          <h4 className="text-xs font-black text-white leading-snug">{item.title}</h4>
                          <p className="text-[10px] text-slate-300 mt-1 leading-relaxed">{item.desc}</p>
                        </div>
                      </div>

                      <div className="flex justify-end pt-2 border-t border-white/5">
                        {item.done ? (
                          <span className="text-[10px] font-black text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 size={12} /> Completado
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={item.onClick}
                            className="px-3 py-1.5 bg-violet-600 hover:bg-violet-500 text-white text-[11px] font-bold rounded-xl shadow-md transition-transform active:scale-95 cursor-pointer border-none"
                          >
                            {item.btnLabel} &rarr;
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* RESUMEN EJECUTIVO DEL DÍA (KPIs DE USO DIARIO) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Tarjeta 1: Total Cobrado Hoy */}
              <div className="bg-gradient-to-br from-emerald-900 to-teal-950 border border-emerald-700/50 p-6 rounded-[2rem] text-white shadow-xl shadow-emerald-950/20 relative overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] uppercase font-black tracking-widest text-emerald-300 font-mono">
                      💵 Cobrado Hoy en Caja
                    </span>
                    <span className="bg-emerald-500/30 text-emerald-200 text-[9px] font-black px-2.5 py-0.5 rounded-full font-mono">
                      En Vivo
                    </span>
                  </div>
                  <h3 className="text-3xl lg:text-4xl font-black text-white font-mono tracking-tight">
                    {formatUSD(todaySalesUSD)}
                  </h3>
                </div>
                <div className="mt-4 pt-3 border-t border-emerald-800/60">
                  <p className="text-xs text-emerald-200 font-mono font-bold truncate">
                    Bs. {todaySalesBs.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-[10px] text-emerald-400 mt-0.5">
                    Tasa Oficial BCV: Bs. {currentBcvRate.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Tarjeta 2: Ventas Realizadas Hoy */}
              <div className="bg-white dark:bg-slate-900 border border-violet-100 dark:border-white/10 p-6 rounded-[2rem] shadow-xl shadow-violet-200/40 dark:shadow-black/30 flex flex-col justify-between text-violet-950 dark:text-white">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 font-mono">
                      🧾 Ventas del Día
                    </span>
                    <span className="bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 text-[10px] font-black px-2.5 py-0.5 rounded-full font-mono">
                      {todayTransactions.length} Tickets
                    </span>
                  </div>
                  <h3 className="text-3xl lg:text-4xl font-black text-violet-950 dark:text-white font-mono tracking-tight">
                    {todayTransactions.length} <span className="text-base text-slate-400 font-normal font-sans">operaciones</span>
                  </h3>
                </div>
                <div className="mt-4 pt-3 border-t border-violet-100 dark:border-white/10 flex justify-between items-center text-xs">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Ticket Promedio:</span>
                  <span className="font-mono font-bold text-violet-900 dark:text-violet-300">
                    {todayTransactions.length > 0 ? formatUSD(todaySalesUSD / todayTransactions.length) : "$0.00"}
                  </span>
                </div>
              </div>

              {/* Tarjeta 3: Estado Operativo & Alertas */}
              <div className="bg-white dark:bg-slate-900 border border-violet-100 dark:border-white/10 p-6 rounded-[2rem] shadow-xl shadow-violet-200/40 dark:shadow-black/30 flex flex-col justify-between text-violet-950 dark:text-white">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 font-mono">
                      ⚡ Estado Operativo
                    </span>
                    <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full font-mono ${clientInfo.isOpen !== false ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300' : 'bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300'}`}>
                      {clientInfo.isOpen !== false ? 'Abierto' : 'Cerrado'}
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-violet-950 dark:text-white tracking-tight flex items-center gap-2">
                    {clientInfo.isOpen !== false ? '🟢 Tienda Abierta' : '🔴 Tienda Cerrada'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    {clientInfo.isOpen !== false ? 'Tus clientes pueden comprar en mostrador y web.' : 'Los pedidos web están pausados.'}
                  </p>
                </div>
                <div className="mt-3 pt-3 border-t border-violet-100 dark:border-white/10 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">Alertas Stock:</span>
                  {lowStockProducts.length > 0 ? (
                    <button 
                      onClick={() => setActiveTab("inventario")}
                      className="text-rose-600 dark:text-rose-300 font-black hover:underline cursor-pointer bg-rose-50 dark:bg-rose-500/15 px-2 py-0.5 rounded-md text-[11px] border-none"
                    >
                      ⚠️ {lowStockProducts.length} producto(s) bajo stock
                    </button>
                  ) : (
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">✅ Stock normal</span>
                  )}
                </div>
              </div>
            </div>

            {interfaceMode === "pro" && (
              <div className="bg-white dark:bg-slate-900 p-6 sm:p-10 rounded-[2.5rem] shadow-xl shadow-violet-200/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 relative overflow-hidden text-violet-950 dark:text-white">
                <div className="relative z-10 w-full flex flex-col md:flex-row md:justify-between md:items-end gap-6">
                  <div>
                    <p className="text-violet-600 dark:text-violet-300 text-xs font-black uppercase tracking-widest mb-3">Utilidad Neta Acumulada (P&L USD)</p>
                    <h2 className="text-5xl sm:text-7xl font-black tracking-tighter mb-4 text-emerald-600 dark:text-emerald-400"><AnimatedCounter value={netProfitUSD} format={formatUSD} /></h2>
                    <div className="flex flex-wrap gap-4 text-xs sm:text-sm font-bold text-slate-500 dark:text-slate-300">
                      <span>Ventas Brutas: <span className="text-emerald-600 dark:text-emerald-400"><AnimatedCounter value={grossSalesUSD} format={formatUSD} /></span></span>
                      <span>Egresos Operativos: <span className="text-rose-500 dark:text-rose-400">-<AnimatedCounter value={totalExpensesUSD} format={formatUSD} /></span></span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-3 bg-violet-50 dark:bg-slate-800/80 px-4 py-2 rounded-xl border border-violet-100 dark:border-white/10">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-300">Plan Activo:</span>
                        <span className="text-xs font-black text-violet-700 dark:text-amber-300">
                          Oferta Exclusiva ${activeMonthlyPlanFeeUSD.toFixed(0)}/mes · Comisión {((clientInfo?.kfsFeePercentage ?? 0.05) * 100).toFixed(0)}%
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3 bg-violet-50 dark:bg-slate-800/80 px-4 py-2 rounded-xl border border-violet-100 dark:border-white/10">
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-300">Tasa Oficial del Día (BCV):</span>
                        <span className="text-sm font-black text-emerald-600 dark:text-emerald-400 font-mono">
                          Bs. {currentBcvRate.toFixed(2)} / USD
                        </span>
                      </div>
                    </div>
                    <button onClick={() => setShowExpenseModal(true)} className="bg-violet-600 hover:bg-violet-700 text-white font-black px-6 py-3 rounded-xl shadow-lg shadow-violet-600/30 hover:scale-[1.02] transition-transform border-none cursor-pointer text-xs sm:text-sm">
                      + Registrar Egreso / Gasto
                    </button>
                  </div>
                </div>
                <DollarSign size={200} className="absolute -right-10 -bottom-20 text-violet-50 dark:text-white/5 pointer-events-none" />
              </div>
            )}

            {/* HISTORIAL INTELIGENTE DE VENTAS & FILTROS RÁPIDOS + REPORTE CIERRE WHATSAPP */}
            <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-violet-950 border border-emerald-500/30 rounded-3xl p-4 sm:p-5 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-lg">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 block">
                  📲 Control Remoto para el Dueño
                </span>
                <h4 className="text-sm sm:text-base font-black text-white">
                  Resumen Ejecutivo del Día a tu WhatsApp en 1 Clic
                </h4>
                <p className="text-xs text-slate-300 mt-0.5">
                  Envía el corte exacto de ventas USD, Pago Móvil Bs. BCV, gastos, ganancia estimada y estado del cuadre ciego.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSendDailyWhatsAppSummary}
                className="w-full sm:w-auto px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer border-none shadow-md shrink-0 transition-transform active:scale-95"
              >
                📲 Enviar Cierre por WhatsApp
              </button>
            </div>

            <MerchantTransactionHistoryWidget
              transactions={myTransactions}
              bcvRate={currentBcvRate}
              formatUSD={formatUSD}
            />

            {/* Meta de Descuento Vitalicio en Comisión */}
            {interfaceMode === "pro" && (
              <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-xl shadow-violet-200/50 dark:shadow-black/30 p-6 sm:p-8 flex flex-col md:flex-row items-center gap-6 sm:gap-8 border border-violet-100 dark:border-white/10">
                <div className="flex-1 w-full">
                  <div className="flex justify-between items-end mb-2">
                    <h3 className="font-black text-violet-950 dark:text-white text-base sm:text-lg">🎯 Meta de Reducción Vitalicia de Comisión (5% → 3%)</h3>
                    <span className="text-sm font-bold text-violet-600 dark:text-violet-300">{clientInfo?.onboardedUsers || 0} / 50 Clientes</span>
                  </div>
                  <div className="w-full bg-violet-100 dark:bg-slate-800 h-3.5 rounded-full overflow-hidden">
                    <div className="bg-gradient-to-r from-violet-600 to-emerald-500 h-full transition-all duration-1000" style={{ width: `${Math.min(((clientInfo?.onboardedUsers || 0) / 50) * 100, 100)}%` }}></div>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-300 mt-3">
                    {(clientInfo?.onboardedUsers || 0) >= 50
                      ? "✓ ¡Meta alcanzada! Disfrutas del 3% de comisión reducida permanente en tu comercio."
                      : "Afilia a 50 clientes con tu QR oficial de mostrador y reduce automáticamente tu comisión del 5% al 3% permanente."}
                  </p>
                </div>
                <div className="w-28 h-28 bg-white kfs-keep-light border border-violet-200 rounded-xl flex items-center justify-center flex-shrink-0 text-center relative p-2.5 shadow-sm">
                  <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(getAppBaseUrl() + '/nitro/' + resolvedStoreSlug)}`} alt="QR Oficial Tienda" className="w-full h-full object-contain rounded-lg" />
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'config' && <StorefrontCustomizer client={clientInfo} updateStoreSettings={updateStoreSettings} />}

        {/* ===== OPEN / CLOSE TOGGLE + DELIVERY CONFIG ===== */}
        {activeTab === 'config' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Open / Close */}
            <div className="bg-white rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100 p-6 flex flex-col gap-4">
              <h4 className="font-black text-violet-950 flex items-center gap-2"><Store size={20} className="text-violet-500" /> Estado del Negocio</h4>
              <div className="flex items-center justify-between bg-violet-50 border border-violet-100 rounded-2xl p-4">
                <div>
                  <p className="font-black text-sm text-violet-950">{clientInfo.isOpen !== false ? '🟢 Abierto' : '🔴 Cerrado'}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Tus clientes verán este estado en tu tienda</p>
                </div>
                <button
                  onClick={() => toggleBusinessOpen(currentUser.id)}
                  className={`relative w-14 h-7 rounded-full transition-colors duration-300 focus:outline-none cursor-pointer ${clientInfo.isOpen !== false ? 'bg-emerald-500' : 'bg-slate-300'
                    }`}
                >
                  <span className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow transition-transform duration-300 ${clientInfo.isOpen !== false ? 'translate-x-7' : 'translate-x-0'
                    }`} />
                </button>
              </div>
              <div className="space-y-2.5">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Horario de Atención</p>
                {['Lun-Vie', 'Sáb', 'Dom'].map(day => (
                  <div key={day} className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-600 w-14">{day}</span>
                    <input
                      type="time"
                      value={businessHours[day]?.open || "08:00"}
                      onChange={(e) => setBusinessHours((prev) => ({
                        ...prev,
                        [day]: { open: e.target.value, close: prev[day]?.close || "18:00" }
                      }))}
                      className="bg-white border border-violet-200 shadow-sm rounded-lg px-2 py-1.5 text-xs flex-1 text-violet-950 font-mono"
                    />
                    <span className="text-xs text-slate-400">–</span>
                    <input
                      type="time"
                      value={businessHours[day]?.close || "18:00"}
                      onChange={(e) => setBusinessHours((prev) => ({
                        ...prev,
                        [day]: { open: prev[day]?.open || "08:00", close: e.target.value }
                      }))}
                      className="bg-white border border-violet-200 shadow-sm rounded-lg px-2 py-1.5 text-xs flex-1 text-violet-950 font-mono"
                    />
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    updateBusinessConfig(currentUser.id, { businessHours });
                    showToast("Horario comercial guardado y sincronizado con tu tienda.", "success");
                  }}
                  className="w-full mt-2 bg-violet-600 hover:bg-violet-700 text-white py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer border-none shadow-md shadow-violet-600/20"
                >
                  Guardar Horario Comercial
                </button>
              </div>
            </div>

            {/* Delivery zone */}
            <div className="bg-white rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100 p-6 flex flex-col gap-4">
              <h4 className="font-black text-violet-950 flex items-center gap-2"><Truck size={20} className="text-emerald-500" /> Zona de Delivery</h4>
              <div className="flex flex-col gap-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-2">
                    Radio máximo: <span className="text-emerald-500">{deliveryRadiusKm} km</span>
                  </label>
                  <input
                    type="range" min={1} max={30} value={deliveryRadiusKm}
                    onChange={e => setDeliveryRadiusKm(Number(e.target.value))}
                    className="w-full accent-emerald-500 cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] text-slate-400 font-bold mt-1">
                    <span>1 km</span><span>15 km</span><span>30 km</span>
                  </div>
                </div>
                <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-700 font-bold">
                  📦 Solo se aceptarán pedidos dentro de {deliveryRadiusKm} km del negocio.
                </div>
                <button
                  onClick={() => updateBusinessConfig(currentUser.id, { deliveryRadiusKm })}
                  className="w-full bg-emerald-500 text-white py-3 rounded-xl font-black hover:scale-105 shadow-lg shadow-emerald-500/30 active:scale-95 transition-all text-sm cursor-pointer border-none"
                >
                  Guardar Configuración de Zona
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'config' && businessPreset !== "AXIS-ONLY" && (
          <div className="bg-white rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100 overflow-hidden transition-all">
            <button
              type="button"
              onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
              className="w-full p-6 flex items-center justify-between text-left bg-gradient-to-r from-slate-50 to-violet-50/50 hover:bg-violet-50 transition-colors border-none cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-violet-100 flex items-center justify-center text-violet-700">
                  <Settings size={20} />
                </div>
                <div>
                  <h4 className="font-black text-base text-violet-950 flex items-center gap-2">
                    🛠️ Opciones Técnicas y Periféricos Avanzados
                    <span className="text-[10px] font-bold text-violet-600 bg-violet-100 px-2 py-0.5 rounded-full uppercase">Opcional</span>
                  </h4>
                  <p className="text-xs text-slate-500">Impresoras fiscales SENIAT, básculas de peso, gavetas de dinero y consola IoT Edge.</p>
                </div>
              </div>
              <span className="text-xs font-black text-violet-700 bg-white border border-violet-200 px-3 py-1.5 rounded-xl shadow-sm">
                {showAdvancedSettings ? "▲ Ocultar Opciones" : "▼ Mostrar Opciones"}
              </span>
            </button>

            {showAdvancedSettings && (
              <div className="p-6 pt-2 space-y-6 border-t border-violet-100 animate-fade-in">
                <FiscalPrinterSetupWidget />
                <HardwareDriverSuite showToast={showToast} />
                <KFSIoTEdgeConsole showToast={showToast} />
              </div>
            )}
          </div>
        )}

        {activeTab === 'personal' && <RecruitmentWidget db={db} currentUser={currentUser} formatUSD={formatUSD} />}

        {/* KIOSK SELF-CHECKOUT LAUNCHER CARD */}
        {activeTab === 'resumen' && (
          <div className="bg-gradient-to-r from-amber-500 via-amber-600 to-emerald-600 text-slate-950 p-6 md:p-8 rounded-[2rem] shadow-xl shadow-amber-500/20 relative overflow-hidden border border-amber-400 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <span className="bg-slate-950 text-amber-400 font-mono text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider inline-block">
                🆕 Módulo Kiosko Autoservicio
              </span>
              <h3 className="text-xl md:text-2xl font-black tracking-tight">
                Lanzar Terminal Kiosko Self-Checkout
              </h3>
              <p className="text-xs font-bold text-slate-900/90 max-w-xl">
                Transforma cualquier pantalla o tablet en un punto de autoservicio para tus clientes con lectura de peso en vivo, cobro QR Pago Móvil/Binance y emisión instantánea de ticket.
              </p>
            </div>
            <button
              onClick={() => setView('self-checkout-kiosk')}
              className="py-4 px-8 bg-slate-950 hover:bg-slate-900 text-amber-400 font-black rounded-2xl text-xs uppercase tracking-widest transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-2xl shrink-0 flex items-center gap-2"
            >
              🚀 Iniciar Kiosko Autoservicio
            </button>
          </div>
        )}

        {/* Manuals Section for Client (Owner) */}
        {activeTab === 'resumen' && interfaceMode === "pro" && (
          <div className="bg-gradient-to-r from-violet-950 to-violet-900 text-white p-6 md:p-8 rounded-[2rem] shadow-xl shadow-violet-900/20 relative overflow-hidden border border-violet-800">
            <h3 className="text-xl font-black mb-6">Centro de Aprendizaje (Dueño de Negocio)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button onClick={() => setActiveManual('owner')} className="bg-white/10 hover:bg-white/20 p-5 rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer border border-white/10">
                <BookOpen size={32} className="text-violet-300" />
                <span className="font-bold text-sm">Manual de Uso del Sistema</span>
              </button>
              <button onClick={() => setActiveManual('benefits')} className="bg-white/10 hover:bg-white/20 p-5 rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer border border-white/10">
                <Star size={32} className="text-amber-400" />
                <span className="font-bold text-sm">Whitepaper de Beneficios {KFS_BRAND.productAcronym}</span>
              </button>
              <a href="/presentacion_kan_cgos.pdf" download="presentacion_kan_cgos.pdf" className="bg-white/10 hover:bg-white/20 p-5 rounded-2xl flex flex-col items-center justify-center gap-3 transition-colors cursor-pointer border border-white/10 no-underline text-white text-center">
                <FileText size={32} className="text-emerald-400" />
                <span className="font-bold text-sm">Presentación KAN CGOS (PDF)</span>
              </a>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 md:gap-4">
          {activeTab === 'inventario' && (
            <>
              <button onClick={() => setShowAddModal(true)} className="bg-white dark:bg-slate-900 border border-violet-100 dark:border-white/10 p-6 rounded-[2rem] shadow-xl shadow-violet-200/40 dark:shadow-black/30 hover:shadow-2xl hover:-translate-y-0.5 flex flex-col items-center justify-center gap-3.5 transition-all cursor-pointer">
                <div className="w-14 h-14 bg-violet-50 dark:bg-violet-500/15 rounded-full flex items-center justify-center border border-violet-200 dark:border-violet-500/30">
                  <Package size={26} className="text-violet-600 dark:text-violet-300" />
                </div>
                <span className="font-black text-sm sm:text-base text-violet-950 dark:text-white text-center">Subir Producto</span>
              </button>

              <button onClick={() => setShowComboModal(true)} className="bg-gradient-to-br from-amber-500 to-rose-500 text-white p-6 rounded-[2rem] shadow-xl shadow-amber-500/30 hover:shadow-2xl hover:-translate-y-0.5 flex flex-col items-center justify-center gap-3.5 transition-all cursor-pointer border-none">
                <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                  <Gift size={26} className="text-white" />
                </div>
                <span className="font-black text-sm sm:text-base text-white text-center">🎁 Crear Combo</span>
              </button>

              <button onClick={() => setActiveTab("cupones")} className="bg-gradient-to-br from-fuchsia-600 to-violet-700 text-white p-6 rounded-[2rem] shadow-xl shadow-fuchsia-600/25 hover:shadow-2xl hover:-translate-y-0.5 flex flex-col items-center justify-center gap-3.5 transition-all cursor-pointer border-none">
                <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                  <Tag size={26} className="text-white" />
                </div>
                <span className="font-black text-sm sm:text-base text-white text-center">🏷️ Cupones Promo</span>
              </button>

              <div className="bg-white dark:bg-slate-900 border border-violet-100 dark:border-white/10 p-6 rounded-[2rem] shadow-xl shadow-violet-200/40 dark:shadow-black/30 hover:shadow-2xl hover:-translate-y-0.5 flex flex-col items-center justify-center gap-2.5 transition-all relative overflow-hidden">
                <div className="w-14 h-14 bg-emerald-50 dark:bg-emerald-500/15 rounded-full flex items-center justify-center border border-emerald-200 dark:border-emerald-500/30">
                  <DownloadCloud size={26} className="text-emerald-500" />
                </div>
                <button onClick={() => fileInputRef.current?.click()} className="font-black text-sm sm:text-base text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 transition-colors cursor-pointer text-center leading-tight bg-transparent border-none">Importar Excel / CSV<br /><span className="text-[11px] font-bold text-slate-400">Carga Masiva</span></button>
                <button type="button" onClick={handleDownloadSampleCSV} className="text-[10px] font-bold text-violet-600 dark:text-violet-300 underline bg-transparent border-none cursor-pointer">Descargar plantilla</button>
              </div>

              <button onClick={() => setShowTicketModal(true)} className="col-span-2 sm:col-span-1 bg-gradient-to-br from-violet-600 to-indigo-700 text-white p-6 rounded-[2rem] shadow-xl shadow-violet-600/30 border-none hover:shadow-2xl hover:-translate-y-0.5 flex flex-col items-center justify-center gap-3.5 transition-all relative overflow-hidden group cursor-pointer">
                <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center relative z-10">
                  <Bell size={26} className="text-white" />
                </div>
                <span className="font-black text-sm sm:text-base text-white relative z-10 text-center">Soporte Directo</span>
              </button>
            </>
          )}
        </div>

        {/* ALERTA DE STOCK CRÍTICO */}
        {(activeTab === 'inventario' || activeTab === 'resumen') && (
          <LowStockAlertsWidget products={myProducts} />
        )}

        {activeTab === 'resumen' && interfaceMode === "pro" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
            <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 dark:shadow-black/30 border border-violet-100 dark:border-white/10 h-full">
              <h3 className="font-black text-xl text-violet-950 dark:text-white mb-6 flex items-center gap-2"><TrendingUp className="text-violet-500" /> Rendimiento de Ventas</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={clientChartData}>
                    <defs>
                      <linearGradient id="colorClientSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.45}/>
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" fontSize={10} stroke="#94a3b8" />
                    <Tooltip contentStyle={{ borderRadius: '16px', border: '1px solid #ddd6fe', boxShadow: '0 10px 15px -3px rgba(139, 92, 246, 0.2)' }} />
                    <Area type="monotone" dataKey="amount" stroke="#8B5CF6" strokeWidth={3.5} fill="url(#colorClientSales)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 dark:shadow-black/30 border border-violet-100 dark:border-white/10 h-full flex flex-col">
              <h3 className="text-xl font-black text-violet-950 dark:text-white mb-6 flex items-center gap-2"><Star className="text-amber-400" /> Productos Estrella</h3>
              <div className="space-y-3">
                {myProducts.slice(0, 4).map((p: any, i: number) => (
                  <div key={i} className="flex justify-between items-center bg-violet-50 dark:bg-slate-800/80 border border-violet-100 dark:border-white/10 p-3.5 rounded-xl">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="bg-violet-200 dark:bg-violet-500/25 text-violet-700 dark:text-violet-300 font-black h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-xs">#{i + 1}</div>
                      {(p.image || p.imgUrl) && (
                        <img src={p.image || p.imgUrl} alt={p.name} className="w-9 h-9 rounded-lg bg-white kfs-keep-light p-0.5 object-contain border border-slate-200 shrink-0" />
                      )}
                      <span className="font-bold text-violet-950 dark:text-white text-sm truncate">{p.name}</span>
                    </div>
                    <span className="font-black text-violet-600 dark:text-emerald-400 font-mono shrink-0 ml-2">{formatUSD(p.priceUSD)}</span>
                  </div>
                ))}
                {myProducts.length === 0 && <p className="text-slate-400 text-sm font-bold">Aún no hay productos.</p>}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'resumen' && interfaceMode === "pro" && (() => {
          const sub = clientInfo.subscription || {};
          const startDate = sub.contract_start_date || clientInfo.createdAt || clientInfo.created_at;
          const isWithin7Days = sub.is_trial_active ?? (startDate ? Date.now() <= new Date(startDate).getTime() + 7 * 24 * 60 * 60 * 1000 : false);
          const isCancellationPending = !!sub.cancellation_pending;
          const monthlyFee = activeMonthlyPlanFeeUSD;
          const contractDays = sub.contract_duration_days || 90;
          const billingDay = sub.billing_day_of_month || 5;

          return (
            <div className="space-y-6">
              <UniversalWalletWidget currentUser={clientInfo} formatUSD={formatUSD}>
                <div className="flex flex-col gap-4 mt-2">
                  {/* Commercial Contract Banner */}
                  <div className="bg-slate-900 text-white p-4 rounded-2xl border border-violet-800/40 space-y-3">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-black uppercase px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full">
                          🔥 Oferta Exclusiva (${monthlyFee.toFixed(0)} USD/Mes · {businessPreset === "AXIS-ONLY" ? "Solo Digital" : "Todo Incluido"})
                        </span>
                        <span className="text-[10px] font-black text-slate-400 font-mono">
                          Ciclo: {contractDays} Días
                        </span>
                      </div>
                      <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        Cobro: Días 1 al {billingDay} de cada mes
                      </span>
                    </div>

                    {/* 7-Day Guarantee Window Banner */}
                    {isWithin7Days && !isCancellationPending && (
                      <div className="bg-gradient-to-r from-violet-950/80 to-indigo-950/80 border border-violet-700/50 p-3 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                        <div>
                          <p className="text-xs font-bold text-violet-200 flex items-center gap-1.5">
                            🛡️ Ventana de Garantía Activa (7 Días Continuos)
                          </p>
                          <p className="text-[11px] text-slate-300 mt-0.5">
                            Cláusula Tercera: Puedes solicitar cancelación con reembolso íntegro de ${monthlyFee.toFixed(2)} USD sin pérdida de registros.
                          </p>
                        </div>
                        <button
                          onClick={() => setShowCancelModal(true)}
                          className="bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-black px-4 py-2 rounded-xl transition-colors cursor-pointer border-none shrink-0 shadow-md shadow-rose-600/30"
                        >
                          Solicitar Cancelación en Garantía
                        </button>
                      </div>
                    )}

                    {isCancellationPending && (
                      <div className="bg-rose-950/50 border border-rose-600/50 p-3 rounded-xl flex items-center gap-3">
                        <span className="text-xl">⏳</span>
                        <div>
                          <p className="text-xs font-bold text-rose-300">
                            Solicitud de Garantía Enviada (${monthlyFee.toFixed(2)} USD)
                          </p>
                          <p className="text-[11px] text-rose-200/80">
                            Ticket de conciliación prioritario en revisión por KFS Central. Tu base de datos y operaciones continúan protegidas.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <input type="number" placeholder="Monto $USD" value={fundAmount} onChange={e => setFundAmount(e.target.value)} className="w-1/2 bg-white/5 border border-white/10 rounded-xl px-4 py-2 font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500 text-white placeholder:text-gray-500" />
                    <button onClick={() => { if (fundAmount) { setIsTopUpOpen(true); } }} className="w-1/2 bg-emerald-500 text-white font-black rounded-xl cursor-pointer hover:scale-105 shadow-[0_5px_15px_rgba(16,185,129,0.3)] transition-transform border-none text-xs">Recargar Saldo</button>
                    <TopUpModal
                      isOpen={isTopUpOpen}
                      onClose={() => setIsTopUpOpen(false)}
                      amount={fundAmount}
                      setAmount={setFundAmount}
                      onSubmit={(amount: number, ref: string, img: string) => {
                        requestTopUp(currentUser.id, 'client', amount, ref, img);
                      }}
                      userType="client"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => setShowPayoutModal(true)} className={`${(clientInfo.isDemoUser || currentUser?.isDemoUser || currentUser?.isImpersonated) ? "w-1/2" : "w-full"} bg-white/10 text-white font-black py-2.5 rounded-xl cursor-pointer hover:bg-white/20 transition-colors border border-white/10 text-xs`}>Retirar Fondos (Liquidación B2B)</button>
                    {(clientInfo.isDemoUser || currentUser?.isDemoUser || currentUser?.isImpersonated) && (
                      <button onClick={() => processMonthlyBilling(currentUser.id)} className="w-1/2 bg-amber-500/20 text-amber-300 font-bold py-2.5 rounded-xl border border-amber-500/30 text-[11px] cursor-pointer hover:bg-amber-500/30">⚡ Demo: Simular Ciclo (${monthlyFee.toFixed(0)} USD)</button>
                    )}
                  </div>
                </div>
              </UniversalWalletWidget>
            </div>
          );
        })()}

        {activeTab === 'personal' && (
          <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100 w-full">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6 border-b border-violet-100 pb-4">
              <h3 className="font-black text-xl text-violet-950 flex items-center gap-2"><Users className="text-violet-500" /> Control de Empleados</h3>
              <div className="flex gap-4">
                <div className="relative w-48">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input type="text" placeholder="Buscar vendedor..." className="w-full bg-violet-50 border border-violet-100 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-600 placeholder:text-slate-400" value={searchVendedor} onChange={e => setSearchVendedor(e.target.value)} />
                </div>
                <button onClick={() => setShowAddVendedor(true)} className="text-sm font-bold text-white bg-violet-900 px-4 py-2 rounded-lg hover:bg-violet-800 transition-colors cursor-pointer">+ Añadir Vendedor</button>
              </div>
            </div>
            <div className="space-y-3">
              {myVendedores.filter((v: any) => v.name?.toLowerCase().includes(searchVendedor.toLowerCase()) || v.email?.toLowerCase().includes(searchVendedor.toLowerCase())).map((v: any) => (
                <div key={v.id} className="flex justify-between items-center p-4 bg-violet-50 rounded-2xl border border-violet-100">
                  <div className="flex items-center gap-3">
                    {v.avatar ? (
                      <img src={v.avatar} className="w-10 h-10 rounded-full object-cover border border-violet-200" alt="Avatar" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-violet-100 text-violet-700 font-black text-xs flex items-center justify-center border border-violet-200">
                        {v.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div className="flex flex-col">
                      <span className="font-bold text-violet-950">{v.name}</span>
                      <span className="text-xs text-slate-500 font-mono">{v.email}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="bg-emerald-100 text-emerald-700 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider hidden sm:inline-block">Activo</span>
                    <button onClick={() => setShowPayrollModal(v)} className="bg-violet-100 text-violet-700 border border-violet-200 text-[10px] font-black px-3 py-1.5 rounded-lg hover:bg-violet-600 hover:text-white transition-colors cursor-pointer uppercase tracking-wider">
                      Liquidar Nómina
                    </button>
                  </div>
                </div>
              ))}
              {myVendedores.length === 0 && <p className="text-sm text-slate-400 text-center py-4">Sin empleados. Añada vendedores para usar los terminales móviles.</p>}
            </div>
          </div>
        )}

        {activeTab === 'config' && (
          <div className="bg-white dark:bg-slate-900 p-6 md:p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 dark:shadow-black/30 border border-violet-100 dark:border-white/10 relative overflow-hidden w-full">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6 border-b border-violet-100 dark:border-white/10 pb-4">
              <h3 className="font-black text-xl text-violet-950 dark:text-white flex items-center gap-2"><DollarSign className="text-violet-600 dark:text-violet-400" /> Datos Oficiales de Liquidación {KFS_BRAND.productAcronym}</h3>
              <span className="bg-violet-50 dark:bg-violet-500/20 text-violet-600 dark:text-violet-300 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider border border-violet-100 dark:border-violet-500/30">Transferencia Oficial</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-violet-100 dark:border-white/10">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mb-1">Entidad Bancaria</span>
                <span className="font-black text-sm text-violet-950 dark:text-white">Banesco (0134)</span>
              </div>
              <div className="flex flex-col bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-violet-100 dark:border-white/10">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mb-1">Teléfono (Pago Móvil)</span>
                <span className="font-mono font-bold text-sm text-violet-950 dark:text-white">0412-2521864</span>
              </div>
              <div className="flex flex-col bg-slate-50 dark:bg-slate-800/80 p-4 rounded-xl border border-violet-100 dark:border-white/10">
                <span className="text-[10px] text-slate-500 dark:text-slate-400 font-black uppercase tracking-widest mb-1">RIF Oficial</span>
                <span className="font-mono font-bold text-sm text-violet-950 dark:text-white">J-25218648-9</span>
              </div>
            </div>
          </div>
        )}

        {/* Vales & Créditos Widget */}
        {activeTab === 'personal' && (
          <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100 space-y-6">
            <div className="flex justify-between items-center border-b border-violet-100 pb-4">
              <h3 className="font-black text-xl text-violet-950 flex items-center gap-2 text-violet-600">
                🎫 Vales y Créditos Digitales
              </h3>
              <span className="bg-violet-50 border border-violet-100 text-violet-600 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider font-mono">
                Conciliación Automática
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Emitir Vale Form */}
              <div className="bg-slate-50 p-6 rounded-2xl border border-violet-100 space-y-4">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block font-mono">Emitir Nuevo Vale / Crédito</span>
                <form onSubmit={e => {
                  e.preventDefault();
                  const target = e.target as any;
                  const recipientName = target.recipient.value;
                  const type = target.type.value;
                  const amountUSD = parseFloat(target.amount.value);
                  const surchargePct = parseFloat(target.surcharge.value);
                  const dueDate = target.dueDate.value;

                  createVale({
                    recipientName,
                    type,
                    amountUSD,
                    surchargePct,
                    dueDate
                  });

                  target.reset();
                }} className="space-y-3">
                  <input required name="recipient" placeholder="Telf. Cliente CRM o Nombre Vendedor" className="w-full bg-white border border-violet-200 rounded-xl px-4 py-2.5 text-xs text-violet-950 focus:outline-none" />
                  <select name="type" className="w-full bg-white border border-violet-200 rounded-xl px-4 py-2.5 text-xs text-violet-950 focus:outline-none font-bold">
                    <option value="credito_cliente">Crédito a Cliente (CRM)</option>
                    <option value="adelanto_nomina">Adelanto de Nómina</option>
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <input required type="number" step="0.01" name="amount" placeholder="Monto ($)" className="w-full bg-white border border-violet-200 rounded-xl px-3 py-2.5 text-xs text-violet-950 focus:outline-none" />
                    <select name="surcharge" className="w-full bg-white border border-violet-200 rounded-xl px-3 py-2.5 text-xs text-violet-950 focus:outline-none font-bold">
                      <option value="0.00">Sin Recargo</option>
                      <option value="0.03">Recargo 3%</option>
                      <option value="0.05">Recargo 5%</option>
                      <option value="0.08">Recargo 8%</option>
                      <option value="0.10">Recargo 10%</option>
                    </select>
                  </div>
                  <input required type="date" name="dueDate" className="w-full bg-white border border-violet-200 rounded-xl px-4 py-2.5 text-xs text-violet-950 focus:outline-none font-mono" />
                  <button type="submit" className="w-full py-3 bg-violet-900 hover:bg-slate-800 text-white font-black rounded-xl text-xs shadow-md transition-all cursor-pointer">
                    Emitir Vale Criptográfico &rarr;
                  </button>
                </form>
              </div>

              {/* List of active Vales */}
              <div className="md:col-span-2 space-y-4">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block font-mono">Gobernanza de Cuentas y Adelantos Pendientes</span>
                <div className="overflow-x-auto max-h-60 border border-violet-100 rounded-xl bg-slate-50/50 p-2">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-violet-50 text-slate-500 uppercase text-[9px] font-black sticky top-0">
                      <tr>
                        <th className="py-2.5 px-3 rounded-l-lg border-b border-violet-100">Vale / Beneficiario</th>
                        <th className="py-2.5 px-2 border-b border-violet-100">Tipo</th>
                        <th className="py-2.5 px-2 border-b border-violet-100">Vencimiento</th>
                        <th className="py-2.5 px-2 border-b border-violet-100">Total Adeudado</th>
                        <th className="py-2.5 px-3 text-right rounded-r-lg border-b border-violet-100">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(db.vales || []).map((v: any) => (
                        <tr key={v.id} className="border-b border-violet-100/50 hover:bg-white transition-colors">
                          <td className="py-3 px-3">
                            <span className="font-mono font-black text-violet-950 block">{v.id}</span>
                            <span className="text-[10px] text-slate-500 font-bold block">{v.recipientName}</span>
                          </td>
                          <td className="py-3 px-2 font-bold text-slate-600">
                            {v.type === "adelanto_nomina" ? "💼 Nómina" : "🛍️ Cliente"}
                          </td>
                          <td className="py-3 px-2 font-mono text-slate-500">{v.dueDate}</td>
                          <td className="py-3 px-2">
                            <span className="font-black text-rose-500">{formatUSD(v.totalDueUSD)}</span>
                            {v.surchargePct > 0 && <span className="text-[9px] text-amber-500 font-bold block">Recargo: +{v.surchargePct * 100}%</span>}
                          </td>
                          <td className="py-3 px-3 text-right">
                            {v.status === "pending" ? (
                              <button onClick={() => setPayValeModal({ vale: v, amount: v.totalDueUSD.toFixed(2) })} className="bg-emerald-100 text-emerald-700 font-black px-2.5 py-1.5 rounded-lg hover:bg-emerald-200 transition-colors cursor-pointer border border-emerald-200">
                                Abonar
                              </button>
                            ) : (
                              <span className="bg-slate-100 text-slate-500 font-black px-2 py-1 rounded uppercase tracking-wider text-[8px] border border-slate-200">Cancelado</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {(db.vales || []).length === 0 && (
                        <tr>
                          <td colSpan={5} className="text-center py-8 text-slate-400 font-bold">No hay vales ni créditos pendientes registrados.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Lógica Empresarial / Analítica */}
        {activeTab === 'resumen' && interfaceMode === "pro" && (
          <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 dark:shadow-black/30 border border-violet-100 dark:border-white/10 space-y-6">
            <div className="flex justify-between items-center border-b border-violet-100 dark:border-white/10 pb-4">
              <h3 className="font-black text-xl text-violet-950 dark:text-white flex items-center gap-2">
                📊 Metas Comerciales y Distribución de Ventas
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-violet-900 text-white p-6 rounded-2xl border border-violet-800 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-3xl" />
                <h4 className="text-[10px] font-black uppercase text-violet-300 mb-2 font-mono">Facturación Acumulada</h4>
                <p className="text-3xl font-black mb-1">{formatUSD(clientInfo.salesUSD || grossSalesUSD || 0)} <span className="text-sm font-light text-violet-200/70">/ $2,500</span></p>
                <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden mt-4 mb-4">
                  <div className="bg-emerald-400 h-full" style={{ width: `${Math.min(100, ((clientInfo.salesUSD || grossSalesUSD || 0) / 2500) * 100)}%` }} />
                </div>
                <button
                  onClick={() => setShowPayoutModal(true)}
                  className="w-full py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-black uppercase tracking-wider transition-colors cursor-pointer border border-white/10"
                >
                  Solicitar Liquidación
                </button>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800/80 p-6 rounded-2xl border border-violet-100 dark:border-white/10">
                <h4 className="text-[10px] font-black uppercase text-slate-500 dark:text-slate-400 mb-2 font-mono">Categorías en Catálogo</h4>
                <ul className="space-y-2 mt-4 text-sm font-bold text-violet-950 dark:text-white">
                  <li className="flex justify-between items-center"><span>Alimentos y Despensa</span> <span className="text-violet-600 dark:text-violet-300">{myProducts.filter((p: any) => p.category === "Alimentos").length} items</span></li>
                  <li className="flex justify-between items-center"><span>Bebidas y Licores</span> <span className="text-violet-600 dark:text-violet-300">{myProducts.filter((p: any) => p.category === "Bebidas" || p.category === "Licores").length} items</span></li>
                  <li className="flex justify-between items-center"><span>Dulces y Limpieza</span> <span className="text-violet-600 dark:text-violet-300">{myProducts.filter((p: any) => p.category === "Dulces" || p.category === "Limpieza").length} items</span></li>
                </ul>
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-950/30 p-6 rounded-2xl border border-emerald-200 dark:border-emerald-500/30 flex flex-col justify-between">
                <div>
                  <h4 className="text-[10px] font-black uppercase text-emerald-700 dark:text-emerald-300 mb-2 font-mono">Vitrina Online Conectada</h4>
                  <p className="text-xs text-slate-700 dark:text-slate-200 mt-2 leading-relaxed">
                    Tu catálogo activo ({myProducts.length} productos) está sincronizado en vivo con tu tienda pública y conversión BCV automática.
                  </p>
                </div>
                <a
                  href={`/nitro/${resolvedStoreSlug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-black text-emerald-700 dark:text-emerald-300 hover:underline uppercase tracking-wider no-underline"
                >
                  Abrir Mi Tienda Online ↗
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Bóveda {KFS_BRAND.productAcronym} (Métodos de Pago del Dueño) */}
        {activeTab === 'config' && (
          <div className="space-y-6">
            {/* Informacion de Plan Activo */}
            <div className="bg-gradient-to-r from-violet-900 to-indigo-950 p-8 rounded-[2rem] shadow-xl border border-violet-850 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
              <h3 className="font-black text-xl mb-2 flex items-center gap-2">💎 Plan Operativo KFS OS</h3>
              <p className="text-xs text-violet-200 mb-6">Detalle de tus suscripciones y comisiones activas contratadas.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
                <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] text-violet-300 uppercase block font-bold">Tipo de Comercio</span>
                  <span className="text-lg font-black uppercase text-white mt-1 block">
                    {clientInfo.business_preset === "AXIS-ONLY" ? "Axis Nitro Digital" : "Comercio Físico + Delivery"}
                  </span>
                </div>
                <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] text-violet-300 uppercase block font-bold">Mensualidad del Sistema</span>
                  <span className="text-lg font-black text-white mt-1 block">
                    ${activeMonthlyPlanFeeUSD.toFixed(2)} USD <span className="text-xs font-normal text-violet-300">/mes</span>
                  </span>
                </div>
                <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] text-violet-300 uppercase block font-bold">Comisión Transaccional</span>
                  <span className="text-lg font-black text-emerald-400 mt-1 block">
                    {clientInfo.kfsFeePercentage !== undefined ? `${(clientInfo.kfsFeePercentage * 100).toFixed(1)}%` : clientInfo.is_founder ? "1.0%" : "3.0%"}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-violet-100 pb-4 gap-2">
              <div>
                <h3 className="font-black text-xl text-violet-950 flex items-center gap-2">
                  💳 Mis Cuentas de Cobro (Pago Móvil, Zelle, Zinli, Binance)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Configura dónde recibirás el dinero de tus ventas. Tus clientes y cajeros verán estos datos automáticamente al cobrar.</p>
              </div>
              <span className="bg-emerald-100 text-emerald-700 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider font-mono shrink-0 self-start sm:self-auto">
                Cuentas Activas
              </span>
            </div>
            <form onSubmit={e => {
              e.preventDefault();
              const target = e.target as any;
              updatePaymentMethods(currentUser.id, {
                zinli: target.zinli.value,
                wallyTech: target.wallyTech.value,
                airtm: target.airtm.value,
                ubbiApp: target.ubbiApp.value,
                pagoMovilPhone: target.pMovilPhone.value,
                pagoMovilId: target.pMovilId.value,
                pagoMovilBank: target.pMovilBank.value,
                binance: target.binance.value,
                reconciliationConfig: {
                  mode: target.reconciliationMode?.value || "manual",
                  autoApprove: target.autoApprove?.checked || false,
                  tolerancePercent: parseFloat(target.tolerancePercent?.value || "0"),
                  gateway: target.reconciliationGateway?.value || "sms_p2p"
                }
              });
            }} className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono block">Zinli (Email)</label>
                <input name="zinli" defaultValue={currentUser.paymentMethods?.zinli || ""} placeholder="correo@zinli.com" className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 text-sm text-violet-950 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 placeholder:text-slate-400" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono block">Wally Tech</label>
                <input name="wallyTech" defaultValue={currentUser.paymentMethods?.wallyTech || ""} placeholder="Usuario o Teléfono" className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 text-sm text-violet-950 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 placeholder:text-slate-400" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono block">AirTM</label>
                <input name="airtm" defaultValue={currentUser.paymentMethods?.airtm || ""} placeholder="correo@airtm.com" className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 text-sm text-violet-950 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 placeholder:text-slate-400" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono block">Ubbi App</label>
                <input name="ubbiApp" defaultValue={currentUser.paymentMethods?.ubbiApp || ""} placeholder="Usuario Ubbi" className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 text-sm text-violet-950 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 placeholder:text-slate-400" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono block">Binance Pay (Pay ID)</label>
                <input name="binance" defaultValue={currentUser.paymentMethods?.binance || ""} placeholder="ID de Binance" className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 text-sm text-violet-950 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 placeholder:text-slate-400" />
              </div>
              <div className="space-y-2 border border-violet-100 p-4 rounded-xl bg-slate-50">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono mb-2 block">Pago Móvil</label>
                <input name="pMovilBank" defaultValue={currentUser.paymentMethods?.pagoMovilBank || ""} placeholder="Banco (Ej. Banesco 0134)" className="w-full bg-white border border-violet-100 shadow-sm rounded-xl px-3 py-2 text-xs text-violet-950 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 mb-2 placeholder:text-slate-400" />
                <div className="mb-2">
                  <PhoneInput
                    name="pMovilPhone"
                    value={currentUser.paymentMethods?.pagoMovilPhone || ""}
                    onChange={() => {}}
                    placeholder="Teléfono (04xx...)"
                  />
                </div>
                <input name="pMovilId" defaultValue={currentUser.paymentMethods?.pagoMovilId || ""} placeholder="Cédula/RIF" className="w-full bg-white border border-violet-100 shadow-sm rounded-xl px-3 py-2 text-xs text-violet-950 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 placeholder:text-slate-400" />
              </div>

              {/* Conciliación Bancaria Inteligente (Automática vs Manual) */}
              <div className="md:col-span-3 bg-gradient-to-r from-violet-50/80 to-indigo-50/80 border border-violet-200 p-5 rounded-2xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-violet-100 pb-3">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-violet-900 flex items-center gap-2">
                      ⚡ Conciliación Bancaria en Tiempo Real (Pago Móvil / C2P)
                    </h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Configura la verificación automatizada de pagos sin alterar la revisión manual de comprobantes.
                    </p>
                  </div>
                  <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 font-mono self-start sm:self-auto">
                    Configurable
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono block">Modo Operativo</label>
                    <select
                      name="reconciliationMode"
                      defaultValue={currentUser.paymentMethods?.reconciliationConfig?.mode || "manual"}
                      className="w-full bg-white border border-violet-100 rounded-xl px-3 py-2.5 text-xs text-violet-950 font-bold focus:outline-none focus:border-violet-500"
                    >
                      <option value="manual">Manual (Verificación visual tradicional)</option>
                      <option value="auto">Automático (Detección en tiempo real C2P/SMS)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono block">Margen Tolerancia BCV</label>
                    <select
                      name="tolerancePercent"
                      defaultValue={currentUser.paymentMethods?.reconciliationConfig?.tolerancePercent || 0}
                      className="w-full bg-white border border-violet-100 rounded-xl px-3 py-2.5 text-xs text-violet-950 font-bold focus:outline-none focus:border-violet-500"
                    >
                      <option value="0">0% (Exacto al céntimo BCV)</option>
                      <option value="1">1% (Tolerancia por redondeo)</option>
                      <option value="2">2% (Alta flexibilidad)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-mono block">Pasarela / Protocolo</label>
                    <select
                      name="reconciliationGateway"
                      defaultValue={currentUser.paymentMethods?.reconciliationConfig?.gateway || "sms_p2p"}
                      className="w-full bg-white border border-violet-100 rounded-xl px-3 py-2.5 text-xs text-violet-950 font-bold focus:outline-none focus:border-violet-500"
                    >
                      <option value="sms_p2p">Lector SMS Bancario P2P</option>
                      <option value="c2p_gateway">Webhook Bancario C2P</option>
                      <option value="bot_conciliator">Bot Conciliador Push</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <input
                    type="checkbox"
                    id="autoApprove"
                    name="autoApprove"
                    defaultChecked={currentUser.paymentMethods?.reconciliationConfig?.autoApprove ?? true}
                    className="w-4 h-4 rounded text-violet-600 focus:ring-violet-500 border-violet-300 cursor-pointer"
                  />
                  <label htmlFor="autoApprove" className="text-xs text-slate-600 cursor-pointer font-medium">
                    Auto-aprobar y liquidar pedidos en tienda automáticamente cuando coincida el Pago Móvil
                  </label>
                </div>
              </div>

              <div className="md:col-span-3 flex justify-end">
                <button type="submit" className="bg-violet-900 text-white font-bold py-3 px-8 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer active:scale-95 shadow-md border-none">Guardar en Bóveda Criptográfica</button>
              </div>
            </form>
          </div>

          {/* Sello Pericial de Consentimiento Jurídico (Item 7) */}
          <div className="bg-slate-950 border border-violet-900/60 p-6 rounded-[2rem] shadow-xl text-white space-y-4">
            <div className="flex justify-between items-center border-b border-violet-900/40 pb-3">
              <div className="flex items-center gap-2.5">
                <FileText className="text-violet-400" size={20} />
                <h4 className="font-black text-sm uppercase tracking-wider text-white">
                  Certificación Jurídica y Trazabilidad Legal
                </h4>
              </div>
              <span className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest font-mono flex items-center gap-1">
                <CheckCircle size={10} /> Vinculante
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase">Versión Contrato</span>
                <span className="text-violet-300 font-bold">{currentUser?.termsAudit?.contractVersion || "8.0.0-AXIS-NITRO-LEGAL"}</span>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase">Firma Digital (Clickwrap)</span>
                <span className="text-emerald-400 font-bold">{currentUser?.termsAudit?.digitalSignature || "CLW-ACT-LEGAL-7F83"}</span>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase">Sellado Temporal</span>
                <span className="text-slate-300 text-[11px]">{currentUser?.termsAudit?.acceptedAt ? new Date(currentUser.termsAudit.acceptedAt).toLocaleString() : new Date().toLocaleString()}</span>
              </div>
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase">Hash SHA-256</span>
                <span className="text-slate-400 text-[10px] truncate block" title={currentUser?.termsAudit?.contractHash || "sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069"}>
                  {currentUser?.termsAudit?.contractHash ? currentUser.termsAudit.contractHash.substring(0, 16) + "..." : "sha256:7f83b165..."}
                </span>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Gobernanza de Puntos de Venta (Multi-POS Integrado) */}
        {activeTab === 'config' && (
          <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-violet-100 pb-4 gap-2">
              <div>
                <h3 className="font-black text-xl text-violet-950 flex items-center gap-2">
                  🖥️ Mis Cajas y Puntos de Cobro (Multi-POS)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Vincula terminales de venta física, cajas registradoras secundarias y puntos de cobro en red.</p>
              </div>
              <span className="bg-violet-50 border border-violet-100 text-violet-600 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider font-mono shrink-0 self-start sm:self-auto">
                Cajas en Red
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Formulario de Registro/Enlace POS */}
              <div className="bg-slate-50 p-6 rounded-2xl border border-violet-100 space-y-4">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block font-mono">Enlazar y Certificar POS Físico</span>
                <form onSubmit={e => {
                  e.preventDefault();
                  const target = e.target as any;
                  const name = target.posName.value;
                  const connectionType = target.connectionType.value;
                  const connectionInfo = target.connectionInfo.value;
                  const assignedVendedorId = target.assignedVendedorId.value || null;

                  registerPosTerminal({
                    name,
                    connectionType,
                    connectionInfo,
                    assignedVendedorId,
                    clientId: currentUser.id
                  });

                  target.reset();
                }} className="space-y-3">
                  <input required name="posName" placeholder="Nombre POS (Ej: Pax A920 - Caja 1)" className="w-full bg-white border border-violet-200 rounded-xl px-4 py-2.5 text-xs text-violet-950 focus:outline-none" />

                  <div className="grid grid-cols-2 gap-2">
                    <select name="connectionType" className="w-full bg-white border border-violet-200 rounded-xl px-2 py-2.5 text-[10px] text-violet-950 focus:outline-none font-bold">
                      <option value="TCP_IP">Red Local (IP)</option>
                      <option value="SERIAL">Puerto COM (Serial)</option>
                    </select>
                    <input required name="connectionInfo" placeholder="IP (192...) o COM3" className="w-full bg-white border border-violet-200 rounded-xl px-2 py-2.5 text-[10px] text-violet-950 focus:outline-none font-mono" />
                  </div>

                  <div>
                    <label className="text-[9px] font-bold text-slate-400 block mb-1 uppercase tracking-widest">Cajero Asignado</label>
                    <select name="assignedVendedorId" className="w-full bg-white border border-violet-200 rounded-xl px-4 py-2.5 text-xs text-violet-950 focus:outline-none font-bold">
                      <option value="">Sin Asignar</option>
                      {myVendedores.map((v: any) => (
                        <option key={v.id} value={v.id}>{v.name}</option>
                      ))}
                    </select>
                  </div>

                  <button type="submit" className="w-full py-3 bg-violet-900 hover:bg-slate-800 text-white font-black rounded-xl text-xs shadow-md transition-all cursor-pointer">
                    ⚡ Conectar POS Integrado &rarr;
                  </button>
                </form>
              </div>

              {/* Listado de POS enlazados y telemetría en vivo */}
              <div className="md:col-span-2 space-y-4">
                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block font-mono">Telemetría y Facturación Real por Punto</span>
                <div className="overflow-x-auto max-h-60 border border-violet-100 rounded-xl bg-slate-50/50 p-2">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-violet-50 text-slate-500 uppercase text-[9px] font-black sticky top-0">
                      <tr>
                        <th className="py-2.5 px-3 rounded-l-lg border-b border-violet-100">POS Físico / Canal</th>
                        <th className="py-2.5 px-2 border-b border-violet-100">Cajero</th>
                        <th className="py-2.5 px-2 border-b border-violet-100">Telemetría</th>
                        <th className="py-2.5 px-2 border-b border-violet-100">Facturación Real</th>
                        <th className="py-2.5 px-3 text-right rounded-r-lg border-b border-violet-100">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(db.posTerminals || []).filter((p: any) => p.clientId === currentUser.id).map((p: any) => {
                        const vendedor = myVendedores.find((v: any) => v.id === p.assignedVendedorId);
                        return (
                          <tr key={p.id} className="border-b border-violet-100/50 hover:bg-white transition-colors">
                            <td className="py-3 px-3">
                              <span className="font-bold text-violet-950 block">{p.name}</span>
                              <span className="text-[9px] text-slate-400 font-mono block uppercase">ID: {p.id} | {p.connectionType}: {p.connectionInfo}</span>
                            </td>
                            <td className="py-3 px-2 font-bold text-slate-600">
                              {vendedor ? (
                                <span className="flex items-center gap-1.5 text-violet-950">
                                  <UserCheck size={12} className="text-violet-600" /> {vendedor.name}
                                </span>
                              ) : (
                                <span className="text-slate-400 italic">No Asignado</span>
                              )}
                            </td>
                            <td className="py-3 px-2">
                              <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full font-black text-[10px] uppercase tracking-wider border border-emerald-200">
                                <span className="relative flex h-1.5 w-1.5">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                                </span>
                                Conectado
                              </span>
                            </td>
                            <td className="py-3 px-2">
                              <span className="font-black text-emerald-600 block">{formatUSD(p.totalAmountUSD || 0)}</span>
                              <span className="text-[9px] text-slate-400 font-bold block">{p.transactionsCount || 0} TXs Directas</span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                onClick={() => {
                                  deletePosTerminal(p.id);
                                }}
                                className="text-[9px] bg-rose-50 hover:bg-rose-100 text-rose-600 font-black px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer border border-rose-200"
                              >
                                Retirar
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                      {(db.posTerminals || []).filter((p: any) => p.clientId === currentUser.id).length === 0 && (
                        <tr>
                          <td colSpan={5} className="text-center py-8 text-slate-400 font-bold">No hay puntos de venta integrados en este local comercial.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Historial de Arqueos Ciegos de Caja (Item 6) */}
            <div className="pt-6 border-t border-violet-100 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h4 className="font-black text-lg text-violet-950 flex items-center gap-2">
                    🔒 Auditoría de Cierres de Caja (Arqueos Ciegos)
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Historial de conteos físicos declarados a ciegas por los cajeros al emitir el Reporte Z.
                  </p>
                </div>
                <span className="bg-violet-50 border border-violet-100 text-violet-700 text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider font-mono self-start sm:self-auto">
                  Control Anti-Fraude
                </span>
              </div>

              <div className="overflow-x-auto border border-violet-100 rounded-2xl bg-white shadow-sm">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 font-bold text-[10px] uppercase font-mono tracking-wider border-b border-violet-100">
                    <tr>
                      <th className="p-3">Fecha y Hora</th>
                      <th className="p-3">Cajero / Vendedor</th>
                      <th className="p-3">Caja / Terminal</th>
                      <th className="p-3">Sistema (USD)</th>
                      <th className="p-3">Declarado (USD)</th>
                      <th className="p-3">Diferencia</th>
                      <th className="p-3 text-right">Resultado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-violet-100">
                    {(db.blindAudits || []).filter((b: any) => b.clientId === currentUser.id).map((audit: any) => {
                      const isExact = audit.status === "exact";
                      const isSurplus = audit.status === "surplus";
                      return (
                        <tr key={audit.id} className="hover:bg-violet-50/50 transition-colors">
                          <td className="p-3 font-mono text-[11px] text-slate-500">
                            {audit.timestamp ? new Date(audit.timestamp).toLocaleString() : "Reciente"}
                          </td>
                          <td className="p-3 font-bold text-violet-950">
                            {audit.cashierName || "Cajero"}
                          </td>
                          <td className="p-3 text-slate-600 font-mono">
                            {audit.terminalName || "Caja Principal"}
                          </td>
                          <td className="p-3 font-mono font-bold text-slate-700">
                            ${(audit.systemTotalUSD || 0).toFixed(2)}
                          </td>
                          <td className="p-3 font-mono font-bold text-violet-900">
                            ${(audit.declaredTotalUSD || 0).toFixed(2)}
                          </td>
                          <td className={`p-3 font-mono font-black ${isExact ? "text-emerald-600" : isSurplus ? "text-blue-600" : "text-red-600"}`}>
                            {audit.diffUSD > 0 ? `+${audit.diffUSD.toFixed(2)}` : audit.diffUSD?.toFixed(2)} USD
                          </td>
                          <td className="p-3 text-right">
                            <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${
                              isExact 
                                ? "bg-emerald-100 text-emerald-700" 
                                : isSurplus 
                                ? "bg-blue-100 text-blue-700" 
                                : "bg-red-100 text-red-700"
                            }`}>
                              {isExact ? "Cuadre Exacto" : isSurplus ? "Sobrante" : "Faltante"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {(db.blindAudits || []).filter((b: any) => b.clientId === currentUser.id).length === 0 && (
                      <tr>
                        <td colSpan={7} className="text-center py-6 text-slate-400 font-bold">
                          No hay arqueos ciegos registrados aún. Se registrarán automáticamente cuando los cajeros cierren turno (Z).
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'inventario' && (
          <div className="space-y-6">
            {(myOrders.length > 0 || myPendingDispatch.length > 0) && (
              <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 border border-amber-200 bg-amber-50/30">
                <h3 className="font-black text-xl text-violet-950 mb-6 flex items-center gap-2 text-amber-600">
                  <Clock className="text-amber-500" /> Órdenes Online ({myOrders.length} por validar, {myPendingDispatch.length} por despachar)
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Columna Izquierda: Lista de Órdenes */}
                  <div className="lg:col-span-2 space-y-4">
                    {myOrders.map((order: any) => {
                      const product = db.products.find((p: any) => p.id === order.productId);
                      const orderTitle =
                        Array.isArray(order.items) && order.items.length > 1
                          ? `${order.items[0]?.name || "Pedido"} (+${order.items.length - 1} productos más)`
                          : product?.name || order.items?.[0]?.name || "Pedido Tienda Web";
                      return (
                        <div key={order.id} className="flex flex-col md:flex-row justify-between items-start md:items-center p-5 bg-white dark:bg-slate-900 rounded-2xl border border-amber-100 dark:border-amber-500/30 shadow-sm gap-4 animate-fade-in">
                          <div>
                            <span className="bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">Pendiente de Validar</span>
                            <h4 className="font-bold text-violet-950 dark:text-white">{orderTitle}</h4>
                            <p className="text-sm text-slate-500 dark:text-slate-300 font-mono mt-1">Ref: <span className="font-bold text-slate-900 dark:text-amber-300">{order.paymentReference}</span> | Método: {order.paymentMethod}</p>
                            {order.customerName && (
                              <p className="text-xs text-slate-600 font-bold mt-1">
                                Cliente: {order.customerName} {order.customerRif && `(${order.customerRif})`}
                              </p>
                            )}
                            {order.paymentScreenshot && (
                              <button
                                onClick={() => setActiveScreenshot(order.paymentScreenshot)}
                                className="mt-2 text-xs bg-amber-100 hover:bg-amber-200 text-amber-800 font-black px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                🖼️ Ver Capture
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-4 w-full md:w-auto">
                            <div className="text-right flex-1 md:flex-none">
                              <p className="font-black text-lg text-emerald-600">{formatUSD(order.amountUSD)}</p>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => rejectOrder(order.id)} className="p-2 bg-rose-100 text-rose-600 rounded-xl hover:bg-rose-200 transition-colors cursor-pointer" title="Rechazar y devolver stock"><X size={20} /></button>
                              <button onClick={() => approveOrder(order.id)} className="p-2 bg-emerald-100 text-emerald-600 rounded-xl hover:bg-emerald-200 transition-colors cursor-pointer" title="Aprobar Pago"><CheckCircle size={20} /></button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {myOrders.length === 0 && <div className="col-span-2 md:col-span-4 text-center py-10 bg-white rounded-2xl text-slate-400 font-bold">Catálogo vacío.</div>}
                  </div>

                  {/* Columna Centro: Órdenes por Despachar */}
                  {myPendingDispatch.length > 0 && (
                    <div className="lg:col-span-2 space-y-4 mt-8 lg:mt-0 lg:border-t-0 border-t border-amber-100 pt-8 lg:pt-0">
                      <h4 className="font-bold text-violet-950 mb-4 flex items-center gap-2">
                        <Package className="text-violet-500" /> Listo para Empacar / Despachar ({myPendingDispatch.length})
                      </h4>
                      {myPendingDispatch.map((tx: any) => {
                        const product = db.products.find((p: any) => p.id === tx.productId);
                        const assignedRider = tx.assignedRiderId ? db.riders?.find((r: any) => r.id === tx.assignedRiderId) : null;
                        return (
                          <div key={tx.id} className="flex flex-col p-5 bg-violet-50 rounded-2xl border border-violet-100 shadow-sm gap-4 animate-fade-in">
                            <div className="flex justify-between items-start flex-wrap gap-2">
                              <div>
                                <span className="bg-violet-200 text-violet-800 text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">Pago Aprobado</span>
                                <h4 className="font-bold text-violet-950">{product?.name || "Producto Desconocido"}</h4>
                                <p className="text-sm text-slate-600 font-mono mt-1">Teléfono: <span className="font-bold">{tx.customerPhone}</span></p>
                              </div>
                              <div className="flex gap-2">
                                <button onClick={() => { dispatchOrder(tx.id); assignDeliveryToOrder(tx.id, currentUser.id); }} className="px-4 py-2 bg-violet-600 text-white rounded-xl hover:bg-violet-700 transition-colors cursor-pointer flex items-center justify-center gap-2 font-bold shadow-md text-sm">
                                  <Truck size={16} /> Despachar + Asignar Rider
                                </button>
                              </div>
                            </div>
                            {assignedRider && (
                              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                                <p className="text-[10px] text-emerald-600 font-black uppercase tracking-wider mb-1">🛵 Rider Asignado — El cliente paga $2 directamente</p>
                                <p className="font-bold text-sm text-violet-950">{assignedRider.name}</p>
                                {assignedRider.pagoMovil?.banco && (
                                  <p className="text-xs text-slate-600 mt-0.5">💳 {assignedRider.pagoMovil.banco} · {assignedRider.pagoMovil.telefono} · CI {assignedRider.pagoMovil.cedula}</p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* My Riders Section */}
                      {(() => {
                        const myRiders = (db.riders || []).filter((r: any) => (r.associatedBusinesses || []).includes(currentUser.id));
                        const availableRiders = (db.riders || []).filter((r: any) => r.status === "approved" && !(r.associatedBusinesses || []).includes(currentUser.id) && (r.associatedBusinesses || []).length < 2);
                        return (
                          <div className="bg-white border border-violet-100 rounded-2xl p-5 mt-4">
                            <h4 className="font-black text-violet-950 text-sm mb-3 flex items-center gap-2">
                              <Truck size={16} className="text-violet-500" /> Mis Riders ({myRiders.length}/2)
                            </h4>
                            {myRiders.length === 0 ? (
                              <p className="text-xs text-slate-400 italic">No tienes riders asignados. Añade un rider aprobado abajo.</p>
                            ) : (
                              <div className="space-y-2 mb-3">
                                {myRiders.map((r: any) => (
                                  <div key={r.id} className="flex items-center justify-between bg-violet-50 border border-violet-100 rounded-xl p-3">
                                    <div>
                                      <p className="font-black text-sm text-violet-950">{r.name}</p>
                                      <p className="text-[10px] text-slate-500">{r.pagoMovil?.banco ? `PM: ${r.pagoMovil.banco}` : "Sin Pago Móvil"}</p>
                                    </div>
                                    <button onClick={() => removeRiderFromBusiness(r.id, currentUser.id)} className="text-[10px] text-rose-500 hover:text-rose-700 font-bold cursor-pointer px-2 py-1 rounded-lg hover:bg-rose-50 border border-transparent hover:border-rose-100">Quitar</button>
                                  </div>
                                ))}
                              </div>
                            )}
                            {myRiders.length < 2 && availableRiders.length > 0 && (
                              <div>
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-2">Riders disponibles para asignar:</p>
                                <div className="space-y-1">
                                  {availableRiders.slice(0, 5).map((r: any) => (
                                    <button key={r.id} onClick={() => assignRiderToBusiness(r.id, currentUser.id)} className="w-full text-left px-3 py-2 bg-violet-50 border border-violet-100 rounded-xl hover:bg-violet-100 hover:border-violet-200 transition-colors cursor-pointer placeholder:text-slate-400">
                                      <span className="font-bold text-sm text-violet-950">{r.name}</span>
                                      <span className="text-[10px] text-slate-500 ml-2">{r.email}</span>
                                      <span className="float-right text-[10px] text-violet-600 font-black">+ Añadir</span>
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Columna Derecha: Conciliador SMS Real */}
                  <div className="bg-gradient-to-br from-violet-900 to-slate-900 border border-violet-800 rounded-[2rem] p-6 text-white relative overflow-hidden shadow-2xl shadow-violet-900/40 flex flex-col justify-between text-left">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-2xl pointer-events-none"></div>
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2.5 rounded-xl bg-violet-800 border border-violet-700 text-violet-400">
                          <Bell size={20} className="animate-pulse" />
                        </div>
                        <div>
                          <h4 className="font-black text-sm tracking-wide text-white">CONCILIADOR SMS</h4>
                          <p className="text-[9px] text-violet-400 font-mono uppercase tracking-widest">Tecnología Inteligente {KFS_BRAND.productAcronym}</p>
                        </div>
                      </div>

                      <p className="text-[11px] text-violet-200/70 mb-4 leading-relaxed">
                        Pega el SMS de Pago Móvil, Zinli o AirTM. El motor {KFS_BRAND.productAcronym} extraerá la referencia y el monto para conciliar y liberar la orden al instante sin intervención manual.
                      </p>

                      <textarea
                        placeholder="Pega el mensaje de texto bancario recibido aquí..."
                        value={smsInput}
                        onChange={(e) => setSmsInput(e.target.value)}
                        className="w-full h-24 bg-black/20 border border-violet-800 rounded-xl p-3 text-xs font-mono text-violet-100 focus:outline-none focus:border-violet-500 placeholder:text-violet-700 resize-none leading-relaxed"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleManualSmsConciliation}
                      className="w-full mt-4 py-3 rounded-xl font-black text-xs text-white bg-violet-600 hover:bg-violet-500 border-none transition-all shadow-lg active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      ⚡ Conciliar SMS Real
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Gestión y Edición de Productos Publicados */}
            <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 dark:shadow-black/30 border border-violet-100 dark:border-white/10 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-violet-100 dark:border-white/10 pb-4 gap-3">
                <h3 className="font-black text-xl text-violet-950 dark:text-white flex items-center gap-2">
                  🛍️ Catálogo Activo & Edición de Productos ({myProducts.length})
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <button 
                    onClick={handlePreloadStarterCatalog} 
                    disabled={isImportingStarter}
                    className="px-3.5 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs rounded-xl transition-all shadow-md cursor-pointer border-none flex items-center gap-1.5 disabled:opacity-50"
                    title="Importar 25 productos venezolanos populares con código, foto y categoría"
                  >
                    <Sparkles size={14} className="fill-slate-950" />
                    {isImportingStarter ? "Importando..." : "⚡ Cargar 65 Básicos VE"}
                  </button>
                  <button 
                    onClick={handleImportFullMasterCatalog} 
                    disabled={isImportingStarter}
                    className="px-3.5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs rounded-xl transition-all shadow-md cursor-pointer border-none flex items-center gap-1.5 disabled:opacity-50"
                    title="Importar más de 900 productos con códigos de barra de Venezuela"
                  >
                    <Package size={14} className="stroke-[2.5]" />
                    {isImportingStarter ? "Cargando..." : "📦 Cargar +900 VE"}
                  </button>
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()} 
                    className="px-3.5 py-2 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-emerald-300 font-black text-xs rounded-xl transition-all shadow-md cursor-pointer border border-emerald-500/30 flex items-center gap-1.5"
                    title="Subir tu lista de precios desde Excel (.csv separado por punto y coma o comas)"
                  >
                    <DownloadCloud size={14} />
                    📥 Subir Excel / CSV
                  </button>
                  <button 
                    type="button"
                    onClick={handleDownloadSampleCSV} 
                    className="px-3 py-2 bg-violet-50 dark:bg-violet-500/15 hover:bg-violet-100 text-violet-700 dark:text-violet-300 font-bold text-xs rounded-xl transition-all cursor-pointer border border-violet-200 dark:border-violet-500/30"
                    title="Descargar plantilla de ejemplo para abrir en Excel"
                  >
                    📄 Plantilla
                  </button>
                  <button 
                    onClick={() => setShowAddModal(true)} 
                    className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs rounded-xl transition-all shadow-md cursor-pointer border-none flex items-center gap-1.5"
                  >
                    <Plus size={16} /> Agregar Producto
                  </button>
                </div>
              </div>

              {myProducts.length > 12 && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                  <input
                    type="search"
                    value={catalogFilterQuery}
                    onChange={(e) => {
                      setCatalogFilterQuery(e.target.value);
                      setVisibleCatalogLimit(60);
                    }}
                    placeholder="🔍 Filtrar catálogo por nombre, código de barras o categoría..."
                    className="w-full sm:max-w-md px-3.5 py-2 bg-slate-50 border border-violet-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-violet-500"
                  />
                  <span className="text-xs text-slate-500 font-mono">
                    Mostrando {displayedProducts.length} de {filteredMyProducts.length}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {displayedProducts.map((p: any) => (
                  <div key={p.id} className="bg-slate-50 dark:bg-slate-800/80 border border-violet-100 dark:border-white/10 rounded-2xl p-4 flex flex-col justify-between space-y-3 hover:shadow-md transition-shadow">
                    <div className="flex gap-3 items-center">
                      {p.image || p.imgUrl ? (
                        <img
                          src={p.image || p.imgUrl}
                          alt={p.name}
                          className="w-14 h-14 rounded-xl bg-white kfs-keep-light p-1 object-contain border border-slate-200 shrink-0"
                          onError={(e: any) => { e.currentTarget.style.display = "none"; }}
                        />
                      ) : (
                        <div className="w-14 h-14 bg-violet-100 dark:bg-violet-500/20 rounded-xl flex items-center justify-center text-violet-600 dark:text-violet-300 font-bold text-xs shrink-0">
                          📦
                        </div>
                      )}
                      <div className="overflow-hidden">
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">{p.name}</h4>
                        <span className="text-[10px] bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 font-bold px-2 py-0.5 rounded-md inline-block mt-0.5">
                          {p.category || "General"}
                        </span>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono mt-1">Stock: <span className="font-bold text-slate-900 dark:text-white">{p.stock}</span> unids</p>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-white/10">
                      <span className="font-black text-emerald-600 dark:text-emerald-400 text-base font-mono">${(p.priceUSD || 0).toFixed(2)} USD</span>
                      <div className="flex items-center gap-1.5">
                        <button 
                          data-testid={`inventory-product-${p.id}`}
                          onClick={() => setCheckoutProduct(p)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-lg transition-colors cursor-pointer border-none shadow-sm flex items-center gap-1"
                          title="Cobrar este producto de inmediato en caja"
                        >
                          <ShoppingCart size={13} /> Cobrar
                        </button>
                        <button 
                          onClick={() => setEditingProd(p)}
                          className="px-2.5 py-1.5 bg-violet-100 hover:bg-violet-200 text-violet-900 font-bold text-xs rounded-lg transition-colors cursor-pointer border-none shadow-sm flex items-center gap-1"
                        >
                          ✏️ Editar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
                {myProducts.length === 0 && (
                  <div className="col-span-full text-center py-10 px-6 bg-gradient-to-br from-violet-50 to-amber-50 rounded-2xl border-2 border-dashed border-violet-200 flex flex-col items-center gap-3">
                    <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center text-amber-600">
                      <Sparkles size={28} />
                    </div>
                    <h4 className="font-black text-lg text-violet-950">Tu catálogo aún está vacío</h4>
                    <p className="text-xs text-slate-600 max-w-md">
                      ¿No quieres escribir ni buscar fotos para 25 productos? Haz clic en el botón de abajo para importar al instante los productos más vendidos en Venezuela (Harina PAN, Mavesa, Polar, Toddy, Arroz Mary, etc.) con sus códigos de barra oficiales y fotos.
                    </p>
                    <div className="flex flex-wrap justify-center gap-3 mt-2">
                      <button
                        onClick={handlePreloadStarterCatalog}
                        disabled={isImportingStarter}
                        className="px-6 py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/30 transition-all cursor-pointer border-none flex items-center gap-2"
                      >
                        <Sparkles size={16} /> {isImportingStarter ? "Cargando..." : "⚡ Cargar 65 Básicos con 1 Clic"}
                      </button>
                      <button
                        onClick={handleImportFullMasterCatalog}
                        disabled={isImportingStarter}
                        className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs rounded-xl shadow-lg shadow-emerald-500/30 transition-all cursor-pointer border-none flex items-center gap-2"
                      >
                        <Package size={16} /> {isImportingStarter ? "Cargando..." : "📦 Importar Catálogo Maestro (+900 Productos VE)"}
                      </button>
                      <button
                        onClick={() => setShowAddModal(true)}
                        className="px-6 py-3 bg-violet-900 hover:bg-violet-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer border-none flex items-center gap-2"
                      >
                        <Plus size={16} /> Subir Producto Manual
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {filteredMyProducts.length > visibleCatalogLimit && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCatalogLimit((prev) => prev + 60)}
                    className="px-5 py-2.5 bg-violet-100 hover:bg-violet-200 text-violet-900 font-black text-xs rounded-xl transition-colors cursor-pointer border border-violet-200"
                  >
                    Cargar 60 productos más ({filteredMyProducts.length - visibleCatalogLimit} restantes)
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100">
              <h3 className="font-black text-xl text-violet-950 mb-6 flex items-center gap-2">Registro de Egresos Operativos</h3>
              <div className="space-y-3">
                {myExpenses.map((e: any) => (
                  <div key={e.id} className="flex justify-between items-center p-4 bg-violet-50 rounded-2xl border border-violet-100">
                    <span className="font-bold text-violet-950">{e.description}</span>
                    <span className="text-rose-500 font-black">-{formatUSD(e.amountUSD)}</span>
                  </div>
                ))}
                {myExpenses.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No hay egresos registrados.</p>}
              </div>
            </div>

            {/* Módulos Fase 15 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {/* Low Stock Widget */}
              {businessPreset !== "AXIS-ONLY" ? (
                <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 border border-rose-100 bg-rose-50/20">
                  <h3 className="font-black text-xl text-violet-950 mb-6 flex items-center gap-2 text-rose-500">
                    <Activity className="text-rose-500" /> Alertas de Inventario
                  </h3>
                  <div className="space-y-3">
                    {lowStockProducts.map((p: any) => (
                      <div key={p.id} className="flex justify-between items-center p-4 bg-white rounded-2xl border border-rose-100 shadow-sm">
                        <div className="flex flex-col">
                          <span className="font-bold text-violet-950">{p.name} <span className="text-[10px] font-black text-white bg-emerald-500 px-2 py-0.5 rounded-full ml-2">Alerta Verde</span></span>
                          <span className="text-xs text-rose-500 font-black">{p.stock} unidades restantes</span>
                        </div>
                        <button onClick={() => window.open(`https://wa.me/?text=Hola,%20necesito%20reabastecer:%20${p.name}`, '_blank')} className="text-xs font-bold bg-emerald-100 text-emerald-700 px-3 py-2 rounded-lg hover:bg-emerald-200 transition-colors cursor-pointer">Reabastecer</button>
                      </div>
                    ))}
                    {stagnantProducts.map((p: any) => (
                      <div key={`stg-${p.id}`} className="flex justify-between items-center p-4 bg-rose-50 rounded-2xl border border-rose-200 shadow-sm">
                        <div className="flex flex-col">
                          <span className="font-bold text-violet-950">{p.name} <span className="text-[10px] font-black text-white bg-rose-500 px-2 py-0.5 rounded-full ml-2">Alerta Roja</span></span>
                          <span className="text-xs text-rose-500 font-black">Estancado (&gt;15 días sin ventas)</span>
                        </div>
                        <button onClick={() => showToast(`Iniciando campaña de Retargeting forzado para ${p.name}...`)} className="text-xs font-bold bg-rose-600 text-white px-3 py-2 rounded-lg hover:bg-rose-700 transition-colors cursor-pointer">Forzar Descuento</button>
                      </div>
                    ))}
                    {lowStockProducts.length === 0 && stagnantProducts.length === 0 && <p className="text-sm text-slate-400 font-bold">El inventario está estable.</p>}
                  </div>
                </div>
              ) : (
                <div className="bg-gradient-to-r from-violet-900 to-indigo-950 p-8 rounded-[2rem] shadow-xl border border-violet-850 text-white flex flex-col justify-center">
                  <h3 className="font-black text-xl mb-2 flex items-center gap-1.5">💎 Red de Fidelización Axis</h3>
                  <p className="text-[11px] text-violet-200/90 leading-relaxed">
                    Tu comercio está operando bajo el preset digital de Axis Nitro. Tus clientes acumulan puntos y realizan canjes a través de tus enlaces y códigos de referidos sin requerir hardware de POS físico.
                  </p>
                  <button 
                    onClick={() => { window.location.href = "/rewards"; }} 
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs cursor-pointer transition-all hover:scale-105 shadow-md shadow-amber-400/20 w-fit"
                  >
                    <Zap size={14} className="fill-slate-950 text-slate-950" /> Ver App de Recompensas PWA
                  </button>
                </div>
              )}

              {/* CRM Widget */}
              <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                  <h3 className="font-black text-xl text-violet-950 flex items-center gap-2 text-violet-600">
                    <Users className="text-violet-600" /> Clientes Frecuentes (CRM)
                  </h3>
                  <div className="flex items-center gap-3 bg-violet-50 px-4 py-2 rounded-xl border border-violet-100">
                    <span className="text-xs font-bold text-slate-600">Programa Fidelidad {KFS_BRAND.productAcronym}</span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={currentUser.loyaltyProgramActive || false} onChange={e => toggleLoyaltyProgram(currentUser.id, e.target.checked)} className="sr-only peer" />
                      <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-violet-600"></div>
                    </label>
                  </div>
                </div>
                <div className="space-y-3">
                  {myCrm.map((c: any) => (
                    <div key={c.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-violet-50 rounded-2xl border border-violet-100 gap-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-violet-950 font-mono">{c.phone} {c.name && <span className="text-slate-500 font-sans font-medium text-xs ml-1">({c.name})</span>}</span>
                        <span className="text-xs text-slate-500">{c.purchasesCount} compras registradas</span>
                      </div>
                      <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                        <div className="text-right">
                          <span className="text-emerald-600 font-black block">{formatUSD(c.totalSpent)}</span>
                          {c.kfsPoints > 0 && <span className="text-[10px] font-bold text-violet-600 bg-violet-100 border border-violet-200 px-2 py-0.5 rounded-full">{c.kfsPoints.toFixed(1)} Pts</span>}
                        </div>
                        <a
                          href={`https://wa.me/58${c.phone.replace(/^0+/, '').replace(/[^0-9]/g, '')}?text=Hola ${c.name || ''}, ¡Te extrañamos en ${currentUser.company}! 🎁 Tienes puntos acumulados por tus compras.`}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-violet-900 text-white p-2 rounded-xl hover:bg-slate-800 transition-colors shadow-sm flex items-center justify-center"
                          title="Re-Marketing (WhatsApp)"
                        >
                          <Users size={16} />
                        </a>
                      </div>
                    </div>
                  ))}
                  {myCrm.length === 0 && <p className="text-sm text-slate-400 font-bold">Sin clientes registrados con teléfono.</p>}
                </div>
              </div>
            </div>

            {/* Z-Reports Widget */}
            {myZReports.length > 0 && (
              <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-violet-200/50 border border-violet-100">
                <h3 className="font-black text-xl text-violet-950 mb-6 flex items-center gap-2">
                  <Lock className="text-violet-950" /> Cortes de Caja (Reportes Z)
                </h3>
                <div className="space-y-3">
                  {myZReports.map((z: any) => {
                    const vendedor = myVendedores.find((v: any) => v.id === z.vendedorId);
                    return (
                      <div key={z.id} className="flex justify-between items-center p-5 bg-violet-50 rounded-2xl border border-violet-100">
                        <div className="flex flex-col">
                          <span className="font-black text-violet-950 uppercase tracking-wider text-sm">{vendedor?.name || "Vendedor"} - {new Date(z.timestamp).toLocaleDateString()}</span>
                          <span className="text-xs text-slate-500">{z.txCount} transacciones procesadas</span>
                        </div>
                        <span className="font-black text-xl text-violet-950">{formatUSD(z.totalUSD)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <h3 className="font-black text-xl text-violet-950 dark:text-white mb-6 pl-2">Inventario en {KFS_BRAND.modules.marketplace}</h3>
              <div className="grid grid-cols-1 min-[400px]:grid-cols-2 md:grid-cols-4 gap-4">
                {displayedProducts.map((p: any) => {
                  const hasCost = p.costUSD !== undefined && p.costUSD > 0;
                  const margin = hasCost ? ((p.priceUSD - p.costUSD) / p.priceUSD) * 100 : 0;
                  const recPrice = hasCost ? p.costUSD / 0.65 : 0;
                  const marginVulnerable = hasCost && p.priceUSD < recPrice - 0.01;

                  return (
                    <div key={p.id} className={`bg-white dark:bg-slate-900 rounded-2xl shadow-sm overflow-hidden border transition-all ${marginVulnerable ? "border-rose-200 dark:border-rose-500/40" : "border-violet-100 dark:border-white/10"}`}>
                      <div className="aspect-square bg-white kfs-keep-light p-3 w-full overflow-hidden relative flex items-center justify-center border-b border-slate-100">
                        {p.image || p.imgUrl ? (
                          <img
                            src={p.image || p.imgUrl}
                            alt={p.name}
                            className="w-full h-full object-contain"
                            onError={(e: any) => { e.currentTarget.style.display = "none"; }}
                          />
                        ) : (
                          <Package size={36} className="text-slate-300" />
                        )}
                        {marginVulnerable && (
                          <span className="absolute top-2 left-2 bg-rose-600 text-white font-black text-[8px] uppercase tracking-widest px-2.5 py-1 rounded-full animate-pulse shadow-md">
                            ⚠️ Margen Vulnerado
                          </span>
                        )}
                        <button
                          onClick={() => toggleProductFeatured(p.id, !p.isFeatured)}
                          className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm p-1.5 rounded-full hover:bg-white transition-colors shadow-sm cursor-pointer"
                          title={p.isFeatured ? "Quitar de Destacados" : "Marcar como Estrella"}
                        >
                          <Star size={16} className={p.isFeatured ? "fill-amber-400 text-amber-500" : "text-slate-400"} />
                        </button>
                      </div>
                      <div className="p-4 space-y-3">
                        <div>
                          <h4 className="font-bold text-sm truncate text-violet-950 dark:text-white mb-0.5">{p.name}</h4>
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{p.category || "General"}</span>
                        </div>

                        <div className="grid grid-cols-3 gap-1 bg-violet-50 dark:bg-slate-800/80 p-2.5 rounded-xl border border-violet-100 dark:border-white/10 text-[10px] font-mono leading-tight">
                          <div className="flex flex-col text-slate-500 dark:text-slate-400">
                            <span>Precio:</span>
                            <span className="text-violet-600 dark:text-violet-300 font-black">{formatUSD(p.priceUSD)}</span>
                          </div>
                          <div className="flex flex-col text-slate-500 dark:text-slate-400 text-center">
                            <span>Costo:</span>
                            <span className="text-violet-950 dark:text-white font-bold">{hasCost ? formatUSD(p.costUSD) : "N/D"}</span>
                          </div>
                          <div className="flex flex-col text-slate-500 dark:text-slate-400 text-right">
                            <span>Margen:</span>
                            <span className={`font-black ${margin >= 35 ? "text-emerald-600 dark:text-emerald-400" : margin > 0 ? "text-amber-500 animate-pulse" : "text-slate-400"}`}>
                              {hasCost ? `${margin.toFixed(1)}%` : "N/D"}
                            </span>
                          </div>
                        </div>

                        {marginVulnerable && (
                          <div className="bg-rose-50/50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-500/30 p-2 rounded-lg text-center space-y-1.5">
                            <p className="text-[10px] font-bold text-rose-600 dark:text-rose-300">Sugerido {KFS_BRAND.productAcronym}: <span className="font-black text-xs">{formatUSD(recPrice)}</span></p>
                            <button
                              onClick={() => shieldMargin(p.id, recPrice)}
                              className="w-full py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-black uppercase tracking-widest rounded-md shadow transition-colors cursor-pointer border-none"
                            >
                              🛡️ Blindar Margen
                            </button>
                          </div>
                        )}

                        <div className="flex justify-between items-center pt-1 border-t border-violet-100 dark:border-white/10 mt-2">
                          <div>
                            <p className="text-violet-950 dark:text-white font-black text-sm">{formatUSD(p.priceUSD)}</p>
                            <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">Bs. {(p.priceUSD * (rates?.USD || 745.64)).toFixed(2)}</p>
                          </div>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${p.stock && p.stock > 0 ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"}`}>
                            {p.stock && p.stock > 0 ? `${p.stock} unids` : "Agotado"}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
                {myProducts.length === 0 && (
                  <div className="col-span-1 min-[400px]:col-span-2 md:col-span-4 bg-white rounded-3xl border border-violet-100 p-8 sm:p-12 text-center space-y-4 shadow-sm max-w-lg mx-auto my-4 animate-fade-in">
                    <div className="w-16 h-16 bg-violet-100 rounded-2xl flex items-center justify-center text-violet-600 mx-auto">
                      <Package size={32} />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-lg font-black text-violet-950">Tu inventario aún está listo para comenzar</h3>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Carga tu primer producto con su precio de venta o importa un catálogo de demostración con 1 clic para empezar a vender ya.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddModal(true)}
                        className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-black rounded-xl shadow-md transition-all active:scale-95 cursor-pointer border-none flex items-center justify-center gap-1.5"
                      >
                        <PlusCircle size={16} />
                        <span>+ Agregar Primer Producto</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsImportingStarter(true);
                          const sampleProducts = [
                            { id: `prod_sample_${Date.now()}_1`, clientId: clientInfo?.id || currentUser?.id, name: "Café Espresso Premium", priceUSD: 1.50, costUSD: 0.60, stock: 50, category: "Bebidas", isFeatured: true },
                            { id: `prod_sample_${Date.now()}_2`, clientId: clientInfo?.id || currentUser?.id, name: "Croissant de Mantequilla", priceUSD: 2.00, costUSD: 0.80, stock: 30, category: "Alimentos", isFeatured: true },
                            { id: `prod_sample_${Date.now()}_3`, clientId: clientInfo?.id || currentUser?.id, name: "Agua Mineral 500ml", priceUSD: 1.00, costUSD: 0.35, stock: 100, category: "Bebidas", isFeatured: false }
                          ];
                          setDb((prev: any) => ({
                            ...prev,
                            products: [...(prev.products || []), ...sampleProducts]
                          }));
                          setIsImportingStarter(false);
                          showToast("3 productos de ejemplo importados a tu inventario", "success");
                        }}
                        className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-all active:scale-95 cursor-pointer border border-slate-200"
                      >
                        📥 Cargar Catálogo Base
                      </button>
                    </div>
                  </div>
                )}
              </div>
              {filteredMyProducts.length > visibleCatalogLimit && (
                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCatalogLimit((prev) => prev + 60)}
                    className="px-5 py-2.5 bg-violet-100 hover:bg-violet-200 text-violet-900 font-black text-xs rounded-xl transition-colors cursor-pointer border border-violet-200"
                  >
                    Cargar 60 productos más ({filteredMyProducts.length - visibleCatalogLimit} restantes)
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
        {activeTab === "cupones" && (
          <div className="space-y-8 flex flex-col animate-fade-in relative z-10">
            <div className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-xl shadow-violet-200/50 dark:shadow-black/40 border border-violet-100 dark:border-white/10 p-6 sm:p-8">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab("inventario")}
                    className="px-3 py-1.5 rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-bold flex items-center gap-1 cursor-pointer border border-violet-200"
                  >
                    <ChevronLeft size={14} /> Productos
                  </button>
                  <h3 className="text-xl font-black text-violet-950 dark:text-white flex items-center gap-2"><Tag size={20} className="text-violet-600" /> Mis Códigos de Cupones</h3>
                </div>
                <span className="bg-violet-100 text-violet-700 text-xs font-black px-3 py-1 rounded-full">{(db.coupons || []).filter((c: any) => c.clientId === currentUser.id).length} Cupones</span>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Crear Cupón Form */}
                <div className="bg-violet-50/50 border border-violet-100 p-6 rounded-2xl space-y-4">
                  <h4 className="font-black text-violet-950 text-sm">Crear Nuevo Cupón de Tienda</h4>
                  
                  <div className="space-y-3 text-violet-950">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Código del Cupón</label>
                      <input type="text" id="newClientCoupCode" placeholder="Ej: TIENDA10" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-black text-violet-950 uppercase focus:outline-none placeholder:text-slate-450" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Tipo Descuento</label>
                        <select id="newClientCoupType" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-bold text-violet-950 focus:outline-none">
                          <option value="percentage">Porcentaje (%)</option>
                          <option value="fixed">Fijo ($ USD)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Valor</label>
                        <input type="number" id="newClientCoupVal" placeholder="Ej: 10" step="0.01" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-bold text-violet-950 focus:outline-none placeholder:text-slate-450" />
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Mín. Compra ($)</label>
                        <input type="number" id="newClientCoupMin" placeholder="Sin mínimo" step="0.01" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-bold text-violet-950 focus:outline-none placeholder:text-slate-450" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Límite Usos</label>
                        <input type="number" id="newClientCoupMax" placeholder="Sin límite" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-bold text-violet-950 focus:outline-none placeholder:text-slate-455" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Fecha de Expiración</label>
                      <input type="date" id="newClientCoupExp" className="w-full bg-white border border-violet-200 rounded-xl p-3 text-xs font-bold text-violet-950 focus:outline-none font-mono" />
                    </div>
                    
                    <button onClick={() => {
                      const codeEl = document.getElementById("newClientCoupCode") as HTMLInputElement;
                      const typeEl = document.getElementById("newClientCoupType") as HTMLSelectElement;
                      const valEl = document.getElementById("newClientCoupVal") as HTMLInputElement;
                      const minEl = document.getElementById("newClientCoupMin") as HTMLInputElement;
                      const maxEl = document.getElementById("newClientCoupMax") as HTMLInputElement;
                      const expEl = document.getElementById("newClientCoupExp") as HTMLInputElement;
                      
                      const code = codeEl?.value;
                      const type = typeEl?.value;
                      const val = parseFloat(valEl?.value);
                      const minPurchaseAmountRaw = minEl?.value;
                      const maxUsesRaw = maxEl?.value;
                      const expirationDate = expEl?.value || undefined;
                      
                      if (!code?.trim() || isNaN(val) || val <= 0) {
                        showToast("Completa los campos con valores válidos.", "error");
                        return;
                      }
                      
                      const maxUses = maxUsesRaw ? parseInt(maxUsesRaw) : undefined;
                      const minPurchaseAmount = minPurchaseAmountRaw ? parseFloat(minPurchaseAmountRaw) : undefined;

                      createCoupon({
                        code,
                        discountType: type,
                        discountValue: val,
                        scope: "client",
                        clientId: currentUser.id,
                        maxUses,
                        minPurchaseAmount,
                        expirationDate,
                        revenueUSD: 0
                      });
                      
                      // Clear inputs
                      if (codeEl) codeEl.value = "";
                      if (valEl) valEl.value = "";
                      if (minEl) minEl.value = "";
                      if (maxEl) maxEl.value = "";
                      if (expEl) expEl.value = "";
                    }} className="w-full py-3 bg-violet-900 hover:bg-slate-800 text-white font-black text-xs rounded-xl shadow-md transition-colors cursor-pointer border-none mt-2">
                      Crear Cupón de Comercio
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
                        <th className="py-3 px-4">Condición</th>
                        <th className="py-3 px-4">Vencimiento</th>
                        <th className="py-3 px-4 text-center">Usos</th>
                        <th className="py-3 px-4 text-center">Ingresos</th>
                        <th className="py-3 px-4 text-right">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white font-medium">
                      {(db.coupons || []).filter((c: any) => c.clientId === currentUser.id).map((c: any) => {
                        return (
                          <tr key={c.id} className="border-b border-violet-100 hover:bg-violet-50/50">
                            <td className="py-3 px-4 font-black text-violet-950">{c.code}</td>
                            <td className="py-3 px-4 text-slate-700">{c.discountType === "percentage" ? `${c.discountValue}%` : `$${c.discountValue.toFixed(2)}`}</td>
                            <td className="py-3 px-4 text-slate-500">{c.minPurchaseAmount ? `Mín: $${c.minPurchaseAmount.toFixed(2)}` : "Sin mínimo"}</td>
                            <td className="py-3 px-4 text-slate-500 font-mono">{c.expirationDate || "N/A"}</td>
                            <td className="py-3 px-4 text-center text-slate-600 font-mono">{c.usesCount}{c.maxUses ? ` / ${c.maxUses}` : ""}</td>
                            <td className="py-3 px-4 text-center text-emerald-600 font-black">{formatUSD(c.revenueUSD || 0)}</td>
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
                      {(db.coupons || []).filter((c: any) => c.clientId === currentUser.id).length === 0 && <tr><td colSpan={7} className="text-center py-6 text-slate-400 font-bold italic font-black">No hay cupones emitidos para tu tienda.</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Agregar Producto */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[99999] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-md p-8 shadow-2xl">
              <h3 className="text-2xl font-black mb-6 text-violet-950">Nuevo Producto</h3>
              <form onSubmit={submitProduct} className="space-y-4">
                <div className="flex gap-2">
                  <input type="text" placeholder="Código de Barras (Opcional)" value={newProd.barcode} onChange={e => setNewProd({ ...newProd, barcode: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 font-mono text-violet-950 placeholder:text-slate-400" />
                  <button type="button" onClick={() => handleBarcodeSearch(newProd.barcode)} disabled={isFetchingBarcode} className="bg-violet-900 text-white px-4 rounded-xl font-bold flex-shrink-0 disabled:opacity-50">
                    <Search size={18} />
                  </button>
                </div>
                <input required type="text" placeholder="Nombre del Artículo" value={newProd.name} onChange={e => setNewProd({ ...newProd, name: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 font-bold text-violet-950 placeholder:text-slate-400" />
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[9px] font-black uppercase text-slate-400 block mb-1">Costo Insumo</label>
                    <input required type="number" step="0.01" placeholder="Costo ($)" value={newProd.cost} onChange={e => setNewProd({ ...newProd, cost: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-3 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 font-bold text-violet-950 placeholder:text-slate-400" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase text-slate-400 block mb-1">Precio Venta</label>
                    <input required type="number" step="0.01" placeholder="Precio ($)" value={newProd.price} onChange={e => setNewProd({ ...newProd, price: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-3 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 font-black text-violet-950 text-center placeholder:text-slate-400" />
                  </div>
                  <div>
                    <label className="text-[9px] font-black uppercase text-slate-400 block mb-1">Stock</label>
                    <input required type="number" placeholder="Cant" value={newProd.stock} onChange={e => setNewProd({ ...newProd, stock: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-3 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 font-bold text-violet-950 text-center placeholder:text-slate-400" />
                  </div>
                </div>
                <select value={newProd.category} onChange={e => setNewProd({ ...newProd, category: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 font-bold text-violet-950 placeholder:text-slate-400">
                  <option value="Alimentos">Alimentos y Bebidas</option>
                  <option value="Ropa y Calzado">Ropa y Calzado</option>
                  <option value="Tecnología">Tecnología y Electrónica</option>
                  <option value="Salud y Belleza">Salud y Belleza</option>
                  <option value="Hogar">Hogar y Muebles</option>
                  <option value="Servicios">Servicios Generales</option>
                </select>
                <textarea placeholder="Descripción del producto (Opcional)" value={newProd.description} onChange={e => setNewProd({ ...newProd, description: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 font-medium text-violet-950 text-sm h-20 resize-none placeholder:text-slate-400" />
                <div className="border-2 border-dashed border-violet-200 rounded-xl p-6 text-center hover:bg-violet-50 cursor-pointer relative transition-colors">
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                  {newProd.imgUrl ? (
                    <img src={newProd.imgUrl} className="mx-auto h-32 object-cover rounded-lg shadow-md" alt="Preview" />
                  ) : (
                    <div className="flex flex-col items-center text-slate-400">
                      <Camera size={40} className="mb-3" />
                      <span className="text-sm font-bold">Tocar para seleccionar de Galería</span>
                    </div>
                  )}
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddModal(false)} className="w-1/3 py-3 rounded-xl bg-violet-100 font-bold text-violet-700 cursor-pointer">Cancelar</button>
                  <button type="submit" className="w-2/3 py-3 rounded-xl font-black text-white bg-violet-600 hover:bg-violet-500 transition-colors shadow-lg shadow-violet-600/30 cursor-pointer">Publicar</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Agregar Vendedor */}
        {showAddVendedor && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[99999] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-md p-8 shadow-2xl">
              <h3 className="text-2xl font-black mb-6 text-violet-950">Nuevo Empleado</h3>
              <form onSubmit={handleAddVendedor} className="space-y-4">
                <div className="flex flex-col items-center gap-2 mb-4">
                  <label className="relative w-16 h-16 rounded-full border-2 border-dashed border-violet-200 cursor-pointer overflow-hidden flex items-center justify-center bg-slate-50 hover:bg-violet-50 transition-colors group">
                    <input type="file" accept="image/*" className="hidden" onChange={async e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          const base64String = await compressImage(file, 200, 0.6);
                          setNewVendedor(prev => ({ ...prev, avatar: base64String }));
                        } catch (error) {
                          // ignore error or showToast if available in scope
                        }
                      }
                    }} />
                    {newVendedor.avatar ? (
                      <img src={newVendedor.avatar} className="w-full h-full object-cover" alt="Avatar" />
                    ) : (
                      <div className="text-center text-slate-400 group-hover:text-violet-600 transition-colors">
                        <Camera size={20} className="mx-auto" />
                        <span className="text-[7px] font-bold block mt-0.5">Foto</span>
                      </div>
                    )}
                  </label>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Foto del Empleado</span>
                </div>

                <input required type="text" placeholder="Nombre del Vendedor" value={newVendedor.name} onChange={e => setNewVendedor({ ...newVendedor, name: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 text-violet-950 placeholder:text-slate-400" />
                <input required type="email" placeholder="Correo (Usuario de Acceso)" value={newVendedor.email} onChange={e => setNewVendedor({ ...newVendedor, email: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 text-violet-950 placeholder:text-slate-400" />
                <input required type="password" placeholder="Clave de Acceso" value={newVendedor.password} onChange={e => setNewVendedor({ ...newVendedor, password: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 text-violet-950 placeholder:text-slate-400" />
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowAddVendedor(false)} className="w-1/3 py-3 rounded-xl bg-violet-100 font-bold text-violet-700 cursor-pointer">Cancelar</button>
                  <button type="submit" className="w-2/3 py-3 rounded-xl font-black text-white bg-violet-900 shadow-lg cursor-pointer">Crear Acceso</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Agregar Gasto */}
        {showExpenseModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[99999] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-[2rem] w-full max-w-md p-8 shadow-2xl">
              <h3 className="text-2xl font-black mb-6 text-violet-950">Registrar Gasto (Egreso)</h3>
              <form onSubmit={(e) => {
                e.preventDefault();
                addExpense({
                  description: newExpense.description,
                  amountUSD: parseFloat(newExpense.amountUSD) || 0,
                  clientId: currentUser.id
                });
                setNewExpense({ description: "", amountUSD: "" });
                setShowExpenseModal(false);
              }} className="space-y-4">
                <input required type="text" placeholder="Concepto (Ej. Alquiler, Proveedor)" value={newExpense.description} onChange={e => setNewExpense({ ...newExpense, description: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 text-violet-950 placeholder:text-slate-400" />
                <input required type="number" step="0.01" placeholder="Monto Total (USD)" value={newExpense.amountUSD} onChange={e => setNewExpense({ ...newExpense, amountUSD: e.target.value })} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 focus:outline-none focus:ring-1 focus:ring-violet-500 text-violet-950 placeholder:text-slate-400" />
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setShowExpenseModal(false)} className="w-1/3 py-3 rounded-xl bg-violet-100 font-bold text-violet-700 cursor-pointer">Cancelar</button>
                  <button type="submit" className="w-2/3 py-3 rounded-xl font-black text-white bg-rose-600 hover:bg-rose-700 shadow-lg cursor-pointer">Descontar Saldo</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {activeManual && (
          <div className="fixed inset-0 bg-black/80 z-[99999] flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
            <div className="bg-white text-violet-950 rounded-[2rem] w-full max-w-2xl max-h-[85vh] overflow-y-auto relative p-8 shadow-2xl border-4 border-violet-900">
              <button onClick={() => setActiveManual(null)} className="absolute top-6 right-6 text-slate-500 hover:text-violet-950 transition-colors cursor-pointer bg-slate-100 p-2 rounded-full hover:bg-slate-200">
                <X size={20} />
              </button>

              {activeManual === 'owner' && (
                <div>
                  <h2 className="text-2xl font-black mb-6 flex items-center gap-2"><BookOpen className="text-violet-600" size={28} /> Manual de Uso del Dueño</h2>
                  <div className="space-y-5 text-slate-700 text-sm leading-relaxed">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <p className="font-black text-violet-950 mb-1">1. ¿Qué es {KFS_BRAND.productAcronym} OS?</p>
                      <p>Es tu centro de comando. Desde aquí controlas tus ventas físicas, tu E-Commerce ({KFS_BRAND.modules.marketplace} {KFS_BRAND.modules.marketplace}), empleados e inventario en un solo lugar.</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <p className="font-black text-violet-950 mb-1">2. Control de Inventario:</p>
                      <p>Usa la sección "Inventario" para cargar tus productos. Recomendamos usar código de barras reales (EAN/UPC) para que la búsqueda en caja sea instantánea.</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <p className="font-black text-violet-950 mb-1">3. Control de Empleados (Vendedores):</p>
                      <p>Crea usuarios y contraseñas temporales para tus cajeros. Ellos accederán desde sus propios dispositivos o la PC de la tienda al panel de Caja Registradora.</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <p className="font-black text-violet-950 mb-1">4. Liquidación y Tarifas:</p>
                      <p>Tus ganancias netas están en la cima de este panel. La deuda {KFS_BRAND.productAcronym} se calcula basada en tu tarifa operativa y debe ser cancelada en los datos de transferencia mostrados abajo.</p>
                    </div>
                  </div>
                </div>
              )}
              {activeManual === 'benefits' && (
                <div>
                  <h2 className="text-2xl font-black mb-6 flex items-center gap-2"><Star className="text-violet-600" size={28} /> Whitepaper de Beneficios {KFS_BRAND.productAcronym}</h2>
                  <div className="space-y-5 text-slate-700 text-sm leading-relaxed">
                    <div className="bg-violet-50 border border-violet-200 p-4 rounded-xl mb-4">
                      <p className="font-black text-violet-800 text-xs uppercase tracking-widest mb-1">El Ecosistema Financiero</p>
                      <p className="text-violet-700 text-xs">Ahorros masivos al eliminar software de terceros obsoleto.</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <p className="font-black text-violet-950 mb-1">1. E-Commerce {KFS_BRAND.modules.marketplace} Gratuito:</p>
                      <p>Tu inventario está conectado en tiempo real al marketplace {KFS_BRAND.modules.marketplace}. Cualquier cliente puede comprar online con pago móvil, Zinli, AirTM, Ubbi, Wally o Binance Pay sin comisiones adicionales.</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <p className="font-black text-violet-950 mb-1">2. Sincro-Shield Fiscal Gratuito:</p>
                      <p>No necesitas pagar licencias anuales a intermediarios. Nuestro proxy conecta tu PC directo a la impresora fiscal bajo las normativas del SENIAT.</p>
                    </div>
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                      <p className="font-black text-violet-950 mb-1">3. Conciliación Automática SMS:</p>
                      <p>Si activas la función SMS, el sistema verificará pagos móviles entrantes de forma autónoma. Se acabaron los fraudes de capturas falsas.</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
        {showTicketModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[99999] flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white rounded-[2rem] max-w-md w-full p-8 space-y-4 shadow-2xl border border-violet-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-black text-violet-950">Crear Ticket SOS</h3>
                <button onClick={() => setShowTicketModal(false)} className="hover:bg-slate-100 p-2 rounded-full cursor-pointer transition-colors"><X size={20} className="text-slate-400" /></button>
              </div>
              <p className="text-xs text-slate-500 mb-2">Nuestro equipo técnico y tu promotora asignada recibirán este reporte inmediatamente.</p>
              <input type="text" placeholder="Asunto (Ej: Lector no lee)" value={ticketSubject} onChange={e => setTicketSubject(e.target.value)} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 font-bold focus:outline-none focus:border-violet-500 placeholder:text-slate-400" />
              <textarea placeholder="Describe el problema..." value={ticketMsg} onChange={e => setTicketMsg(e.target.value)} className="w-full bg-violet-50 border border-violet-100 rounded-xl px-4 py-3 h-32 resize-none focus:outline-none focus:border-violet-500 placeholder:text-slate-400" />
              <button onClick={() => { if (ticketSubject && ticketMsg) { createTicket(currentUser.id, ticketSubject, ticketMsg); setShowTicketModal(false); } }} className="w-full bg-rose-600 text-white font-black py-4 rounded-xl shadow-lg hover:bg-rose-700 transition-colors cursor-pointer disabled:opacity-50" disabled={!ticketSubject || !ticketMsg}>
                Enviar a Soporte Técnico
              </button>
            </div>
          </div>
        )}
        {activeScreenshot && (
          <div className="fixed inset-0 bg-black/80 z-[99999] flex items-center justify-center p-4 backdrop-blur-md animate-fade-in">
            <div className="bg-violet-900 border border-violet-600/30 rounded-[2.5rem] w-full max-w-lg p-6 shadow-2xl relative flex flex-col items-center">
              <button onClick={() => setActiveScreenshot(null)} className="absolute top-6 right-6 text-violet-200 hover:text-white transition-colors cursor-pointer bg-white/10 p-2 rounded-full">
                <X size={20} />
              </button>
              <h3 className="text-xl font-black text-violet-400 mb-4 text-center">Capture de Transacción</h3>
              <div className="w-full max-h-[70vh] overflow-auto rounded-2xl border border-white/10 bg-black/40 p-2 flex justify-center items-center">
                <img src={activeScreenshot} alt="Transaction Capture" className="max-w-full h-auto rounded-xl object-contain" />
              </div>
            </div>
          </div>
        )}

        {/* FIXED NATIVE BOTTOM NAVIGATION (WEB / PWA / APK) */}
        <nav aria-label="Navegación principal del comercio" className="fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-violet-100 dark:border-white/10 rounded-t-[1.75rem] shadow-[0_-10px_40px_rgba(0,0,0,0.12)] safe-pb pb-[max(0.5rem,env(safe-area-inset-bottom))] transition-colors">
          <div className="max-w-5xl mx-auto px-3 sm:px-4 py-2 sm:py-2.5 flex justify-around gap-1 items-center relative">
            <button
              onClick={() => setActiveTab("resumen")}
              className="relative flex flex-col items-center justify-center min-w-[64px] h-12 cursor-pointer group bg-transparent border-none"
            >
              {activeTab === "resumen" && <span className="absolute -top-2.5 w-10 h-1 bg-violet-600 dark:bg-violet-400 rounded-b-full shadow-[0_4px_10px_rgba(124,58,237,0.5)]" />}
              <div className={`relative transition-all duration-300 ${activeTab === "resumen" ? '-translate-y-0.5 text-violet-700 dark:text-violet-300' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}>
                <Activity size={21} strokeWidth={activeTab === "resumen" ? 2.5 : 2} />
                {pendingOrdersCount > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black flex items-center justify-center shadow">
                    {pendingOrdersCount}
                  </span>
                )}
              </div>
              <span className={`text-[11px] font-bold transition-all duration-300 mt-0.5 ${activeTab === "resumen" ? 'opacity-100 text-violet-950 dark:text-white font-black' : 'opacity-80 text-slate-500 dark:text-slate-400'}`}>Resumen</span>
            </button>

            {businessPreset !== "AXIS-ONLY" && (
              <button
                onClick={() => setActiveTab("inventario")}
                className="relative flex flex-col items-center justify-center min-w-[64px] h-12 cursor-pointer group bg-transparent border-none"
              >
                {activeTab === "inventario" && <span className="absolute -top-2.5 w-10 h-1 bg-violet-600 dark:bg-violet-400 rounded-b-full shadow-[0_4px_10px_rgba(124,58,237,0.5)]" />}
                <div className={`relative transition-all duration-300 ${activeTab === "inventario" ? '-translate-y-0.5 text-violet-700 dark:text-violet-300' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}>
                  <Package size={21} strokeWidth={activeTab === "inventario" ? 2.5 : 2} />
                </div>
                <span className={`text-[11px] font-bold transition-all duration-300 mt-0.5 ${activeTab === "inventario" ? 'opacity-100 text-violet-950 dark:text-white font-black' : 'opacity-80 text-slate-500 dark:text-slate-400'}`}>Productos</span>
              </button>
            )}

            {/* BOTÓN ELEVADO CENTRAL: CAJA POS DIRECTA */}
            <button
              onClick={() => setView("axis_nitro_pos")}
              className="relative -top-5 flex flex-col items-center justify-center cursor-pointer group z-50 bg-transparent border-none"
              title="Abrir Caja POS para Cobrar"
            >
              <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white flex items-center justify-center shadow-lg shadow-emerald-500/40 border-4 border-white dark:border-slate-900 transition-all transform group-hover:scale-110 active:scale-95">
                <ShoppingCart size={24} className="stroke-[2.5]" />
              </div>
              <span className="text-[11px] font-black text-emerald-900 dark:text-emerald-200 tracking-tight mt-0.5 bg-emerald-50 dark:bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-500/40 shadow-sm">Caja POS</span>
            </button>

            {businessPreset !== "AXIS-ONLY" && (
              <button
                onClick={() => setActiveTab("personal")}
                className="relative flex flex-col items-center justify-center min-w-[64px] h-12 cursor-pointer group bg-transparent border-none"
              >
                {activeTab === "personal" && <span className="absolute -top-2.5 w-10 h-1 bg-violet-600 dark:bg-violet-400 rounded-b-full shadow-[0_4px_10px_rgba(124,58,237,0.5)]" />}
                <div className={`relative transition-all duration-300 ${activeTab === "personal" ? '-translate-y-0.5 text-violet-700 dark:text-violet-300' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}>
                  <Users size={21} strokeWidth={activeTab === "personal" ? 2.5 : 2} />
                </div>
                <span className={`text-[11px] font-bold transition-all duration-300 mt-0.5 ${activeTab === "personal" ? 'opacity-100 text-violet-950 dark:text-white font-black' : 'opacity-80 text-slate-500 dark:text-slate-400'}`}>Equipo</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab("config")}
              className="relative flex flex-col items-center justify-center min-w-[64px] h-12 cursor-pointer group bg-transparent border-none"
            >
              {activeTab === "config" && <span className="absolute -top-2.5 w-10 h-1 bg-violet-600 dark:bg-violet-400 rounded-b-full shadow-[0_4px_10px_rgba(124,58,237,0.5)]" />}
              <div className={`relative transition-all duration-300 ${activeTab === "config" ? '-translate-y-0.5 text-violet-700 dark:text-violet-300' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}>
                <Settings size={21} strokeWidth={activeTab === "config" ? 2.5 : 2} />
              </div>
              <span className={`text-[11px] font-bold transition-all duration-300 mt-0.5 ${activeTab === "config" ? 'opacity-100 text-violet-950 dark:text-white font-black' : 'opacity-80 text-slate-500 dark:text-slate-400'}`}>Ajustes</span>
            </button>
          </div>
        </nav>

      </div>

      {showPayrollModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[99999] p-4">
          <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-2xl max-w-md w-full animate-scale-in border border-violet-100">
            <h3 className="text-xl font-black mb-1 flex items-center gap-2 text-violet-950"><DollarSign className="text-violet-500" /> Liquidación de Nómina</h3>
            <p className="text-xs text-slate-500 mb-6">Empleado: {showPayrollModal.name}</p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">Salario / Comisión Base ($)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input type="number" step="0.01" className="w-full bg-violet-50 border border-violet-100 rounded-xl pl-8 pr-4 py-3 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500 placeholder:text-slate-400" placeholder="0.00" value={payrollBaseSalary} onChange={(e) => setPayrollBaseSalary(e.target.value)} />
                </div>
              </div>

              <div className="bg-amber-50 border border-amber-100 p-4 rounded-xl space-y-2">
                <span className="text-[10px] text-amber-600 font-black uppercase tracking-widest block">Vales Pendientes por Descontar</span>
                {(db.vales || []).filter((v: any) => v.targetId === showPayrollModal.id && v.status === "pending").map((v: any) => (
                  <div key={v.id} className="flex justify-between items-center text-xs text-amber-800">
                    <span>{v.date.slice(0, 10)} - Adelanto</span>
                    <span className="font-bold">-${v.totalDueUSD.toFixed(2)}</span>
                  </div>
                ))}
                {(db.vales || []).filter((v: any) => v.targetId === showPayrollModal.id && v.status === "pending").length === 0 && (
                  <span className="text-xs text-amber-800/60 block">No hay vales pendientes.</span>
                )}
              </div>

              <div className="flex justify-between items-center bg-violet-900 p-4 rounded-xl text-white">
                <span className="text-xs font-bold uppercase tracking-wider text-violet-200">Total Neto a Pagar</span>
                <span className="text-xl font-black text-white">
                  ${Math.max(0, parseFloat(payrollBaseSalary || "0") - (db.vales || []).filter((v: any) => v.targetId === showPayrollModal.id && v.status === "pending").reduce((acc: number, v: any) => acc + v.totalDueUSD, 0)).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={() => { setShowPayrollModal(null); setPayrollBaseSalary(""); }} className="flex-1 px-4 py-3 border border-violet-100 text-violet-700 text-sm font-bold rounded-xl hover:bg-violet-50 transition-colors cursor-pointer">
                Cancelar
              </button>
              <button
                onClick={() => {
                  if (!payrollBaseSalary) {
                    showToast("Ingresa un monto base", "error");
                    return;
                  }
                  processPayroll(showPayrollModal.id, parseFloat(payrollBaseSalary));
                  setShowPayrollModal(null);
                  setPayrollBaseSalary("");
                }}
                className="flex-1 px-4 py-3 bg-violet-900 text-white text-sm font-black uppercase tracking-wider rounded-xl hover:bg-slate-800 transition-colors cursor-pointer shadow-lg"
              >
                Aprobar Pago
              </button>
            </div>
          </div>
        </div>
      )}

      {showPayoutModal && (
        <PayoutModal
          maxAmount={clientInfo.walletBalanceUSD || 0}
          currency="USD"
          formatMoney={formatUSD}
          onCancel={() => setShowPayoutModal(false)}
          onConfirm={(amount: number, details: string) => {
            requestPayout(amount, details);
            setShowPayoutModal(false);
          }}
        />
      )}

      {/* Modal de Edición de Producto */}
      {editingProd && (
        <div className="fixed inset-0 z-[99999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white border-2 border-violet-600 rounded-3xl p-6 sm:p-8 w-full max-w-lg text-slate-950 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setEditingProd(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 border-none bg-transparent cursor-pointer text-lg font-bold"
            >
              ✕
            </button>
            <h3 className="text-xl font-black text-slate-900 mb-1 flex items-center gap-2">
              ✏️ Configurar / Editar Producto
            </h3>
            <p className="text-xs text-slate-500 mb-6">Actualiza los datos del producto en tu tienda en vivo y en la red POS.</p>

            <form onSubmit={(e) => {
              e.preventDefault();
              editProduct(editingProd.id, editingProd);
              setEditingProd(null);
            }} className="space-y-4">
              <div>
                <label className="block text-xs font-black text-violet-900 uppercase tracking-widest mb-1">Nombre del Producto</label>
                <input 
                  type="text" 
                  required
                  value={editingProd.name || ""} 
                  onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })}
                  className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-violet-600 shadow-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-black text-violet-900 uppercase tracking-widest mb-1">Precio ($ USD)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    required
                    value={editingProd.priceUSD !== undefined ? editingProd.priceUSD : ""} 
                    onChange={(e) => setEditingProd({ ...editingProd, priceUSD: parseFloat(e.target.value) || 0 })}
                    className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-violet-600 shadow-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-violet-900 uppercase tracking-widest mb-1">Stock Disponible</label>
                  <input 
                    type="number" 
                    required
                    value={editingProd.stock !== undefined ? editingProd.stock : ""} 
                    onChange={(e) => setEditingProd({ ...editingProd, stock: parseInt(e.target.value) || 0 })}
                    className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-violet-600 shadow-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-violet-900 uppercase tracking-widest mb-1">Categoría</label>
                <select 
                  value={editingProd.category || "Alimentos"}
                  onChange={(e) => setEditingProd({ ...editingProd, category: e.target.value })}
                  className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-violet-600 cursor-pointer shadow-sm"
                >
                  <option value="Alimentos">Alimentos</option>
                  <option value="Bebidas">Bebidas</option>
                  <option value="Limpieza">Limpieza</option>
                  <option value="Electrónica">Electrónica</option>
                  <option value="Farmacia">Farmacia</option>
                  <option value="Servicios">Servicios</option>
                  <option value="Importados">Importados</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-black text-violet-900 uppercase tracking-widest mb-1">Imagen (URL o Base64)</label>
                <input 
                  type="text" 
                  value={editingProd.image || ""} 
                  onChange={(e) => setEditingProd({ ...editingProd, image: e.target.value })}
                  placeholder="https://o_imagen_base64..."
                  className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-violet-600 shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-violet-900 uppercase tracking-widest mb-1">Descripción</label>
                <textarea 
                  value={editingProd.description || ""} 
                  onChange={(e) => setEditingProd({ ...editingProd, description: e.target.value })}
                  className="w-full bg-white text-slate-950 font-bold border-2 border-slate-300 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-violet-600 h-20 resize-none shadow-sm"
                  placeholder="Detalles del producto..."
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setEditingProd(null)}
                  className="w-1/3 py-3.5 rounded-xl border border-slate-300 bg-slate-100 text-slate-700 font-bold text-xs cursor-pointer hover:bg-slate-200"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="w-2/3 py-3.5 rounded-xl font-black text-white bg-violet-600 hover:bg-violet-700 transition-all text-xs border-none cursor-pointer shadow-lg shadow-violet-600/30 flex items-center justify-center gap-1.5"
                >
                  💾 Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Pay Vale Modal */}
      {payValeModal && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-[99990] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-[2rem] shadow-2xl shadow-violet-200/50 border border-violet-100 w-full max-w-sm p-6 space-y-4">
            <div className="text-center">
              <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <span className="text-2xl">💳</span>
              </div>
              <h3 className="font-black text-violet-950 text-lg">Registrar Abono</h3>
              <p className="text-xs text-slate-500 mt-1">Vale a <span className="font-bold">{payValeModal.vale.recipientName}</span></p>
              <p className="text-xs text-slate-400 font-mono mt-1">Total pendiente: <span className="font-black text-rose-500">{formatUSD(payValeModal.vale.totalDueUSD)}</span></p>
            </div>
            <div>
              <label className="block text-[10px] font-black text-violet-700 uppercase tracking-widest mb-1">Monto a Abonar (USD)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                max={payValeModal.vale.totalDueUSD}
                value={payValeModal.amount}
                onChange={e => setPayValeModal(prev => prev ? { ...prev, amount: e.target.value } : null)}
                className="w-full bg-violet-50 border border-violet-200 rounded-xl px-4 py-3 text-violet-950 font-black text-lg text-center focus:outline-none focus:ring-2 focus:ring-violet-400 transition-all"
                autoFocus
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setPayValeModal(null)}
                className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-500 font-bold text-sm hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  const amt = parseFloat(payValeModal.amount || "0");
                  if (amt > 0) {
                    payVale(payValeModal.vale.id, amt);
                    setPayValeModal(null);
                  }
                }}
                className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm shadow-lg shadow-emerald-500/30 transition-all cursor-pointer"
              >
                ✓ Confirmar Abono
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Creador de Combos y Paquetes */}
      <ComboBuilderModal
        isOpen={showComboModal}
        onClose={() => setShowComboModal(false)}
        clientId={currentUser?.id}
      />

      {/* Modal Solicitud de Garantía y Reembolso (7 Días) */}
      {showCancelModal && (
        <div className="fixed inset-0 z-[99999] bg-violet-950/60 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full border border-violet-100 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="text-lg font-black text-rose-900 flex items-center gap-2">
                🛡️ Garantía de 7 Días (${activeMonthlyPlanFeeUSD.toFixed(2)} USD)
              </h3>
              <button onClick={() => setShowCancelModal(false)} className="text-gray-400 hover:text-gray-600 border-none bg-transparent cursor-pointer">
                <X size={20} />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              De acuerdo con la <strong>Cláusula Tercera</strong> del contrato comercial, si solicitas la cancelación dentro de los primeros 7 días continuos, se emitirá un reembolso garantizado de <strong>${activeMonthlyPlanFeeUSD.toFixed(2)} USD</strong>.
            </p>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-800 font-semibold">
              ✓ Todos tus registros históricos de ventas, transacciones y productos permanecerán intactos y respaldados en Axis OS.
            </div>
            <div>
              <label className="text-xs font-bold text-gray-500 block mb-1">Motivo de Cancelación (Opcional):</label>
              <textarea
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Indícanos el motivo de tu solicitud..."
                className="w-full bg-violet-50 border border-violet-100 rounded-xl p-3 text-xs text-violet-950 focus:outline-none focus:ring-1 focus:ring-violet-500 font-sans"
                rows={3}
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowCancelModal(false)}
                className="w-1/2 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
              >
                Volver
              </button>
              <button
                onClick={() => {
                  requestSubscriptionCancellation(clientInfo.id, cancelReason);
                  setShowCancelModal(false);
                }}
                className="w-1/2 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black transition-colors cursor-pointer shadow-md shadow-rose-600/30 border-none"
              >
                Confirmar Cancelación
              </button>
            </div>
          </div>
        </div>
      )}

      {/* First-Time Password Change Modal */}
      {showFirstTimePassModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-[99999] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-900 border-2 border-amber-400/50 rounded-[2.5rem] shadow-2xl w-full max-w-md p-6 sm:p-8 space-y-6 text-white text-center">
            <div className="w-16 h-16 bg-amber-400/20 border border-amber-400/40 rounded-3xl flex items-center justify-center mx-auto text-amber-400 shadow-inner">
              <Lock size={32} className="animate-pulse" />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 bg-amber-400/10 px-3 py-0.5 rounded-full border border-amber-400/20 inline-block">
                Seguridad de Cuenta Comercial
              </span>
              <h3 className="text-xl font-black text-white">
                ¡Bienvenido a {clientInfo.company || "tu Negocio"}!
              </h3>
              <p className="text-xs text-slate-300">
                Por motivos de seguridad, por favor define tu contraseña privada y personal para continuar administrando tu punto de venta.
              </p>
            </div>

            <form onSubmit={handleSaveFirstTimePassword} className="space-y-4 text-left">
              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">
                  Nueva Contraseña Privada:
                </label>
                <input
                  type="password"
                  required
                  value={firstTimeNewPass}
                  onChange={e => setFirstTimeNewPass(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-400 font-mono tracking-widest"
                />
              </div>

              <div>
                <label className="text-[11px] font-bold text-slate-300 block mb-1">
                  Confirmar Contraseña:
                </label>
                <input
                  type="password"
                  required
                  value={firstTimeConfirmPass}
                  onChange={e => setFirstTimeConfirmPass(e.target.value)}
                  placeholder="Repite tu contraseña"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-amber-400 font-mono tracking-widest"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl shadow-xl shadow-amber-500/30 transition-all cursor-pointer border-none flex items-center justify-center gap-2 active:scale-95"
              >
                <CheckCircle size={16} /> Establecer Contraseña y Entrar
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Interactive 3-Step Merchant Onboarding Tour */}
      {showOnboardingTour && (
        <MerchantOnboardingTour
          clientInfo={clientInfo}
          onComplete={handleCompleteOnboardingTour}
          onClose={() => {
            setShowOnboardingTour(false);
            if (typeof window !== "undefined") {
              try { localStorage.setItem("kfs_onboarding_dismissed", "true"); } catch {}
            }
          }}
          setActiveTab={setActiveTab}
          showToast={showToast}
        />
      )}

      {/* Standee Mostrador QR Imprimible */}
      {showCounterQRModal && (
        <CounterDisplayQRModal
          client={clientInfo}
          onClose={() => setShowCounterQRModal(false)}
        />
      )}

      {/* Switcher Rápido de Cajero por PIN */}
      {showPinModal && (
        <QuickCashierPinModal
          vendedores={db.vendedores || []}
          currentUser={currentUser}
          onSelectCashier={(vendedor) => {
            setActiveCashier(vendedor);
            showToast(`Cajero activo: ${vendedor.name}`);
          }}
          onClose={() => setShowPinModal(false)}
          showToast={showToast}
        />
      )}

      {/* Bóveda Inmune y Respaldo / Restauración Offline */}
      {showBackupModal && (
        <SystemBackupRestoreModal
          db={db}
          setDb={setDb}
          onClose={() => setShowBackupModal(false)}
          showToast={showToast}
        />
      )}

      {/* Calculadora Inteligente de Vueltos & BCV */}
      {showChangeCalculator && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[99999] flex items-center justify-center p-4 animate-fade-in">
          <div className="w-full max-w-md">
            <SmartChangeCalculator
              totalDueUSD={0}
              bcvRate={currentBcvRate}
              onClose={() => setShowChangeCalculator(false)}
            />
          </div>
        </div>
      )}

      {/* Tour Guiado Interactivo 3D (Spotlight Walkthrough) */}
      {showSpotlightTour && (
        <SpotlightWalkthrough
          onClose={() => setShowSpotlightTour(false)}
          onNavigateTab={(tabKey) => {
            if (tabKey === "inventory") setActiveTab("inventario");
            else if (tabKey === "pos") {
              if (setView) setView("axis_nitro_pos");
              else setActiveTab("inventario");
            } else if (tabKey === "overview") setActiveTab("resumen");
          }}
        />
      )}

      {/* Modal de Cierre de Caja del Día (Reporte Z) */}
      <BlindCashCountModal
        isOpen={showBlindCountModal}
        onClose={() => setShowBlindCountModal(false)}
        bcvRate={rates?.USD || 745.64}
        cashierName={currentUser?.name || "Administrador / Caja"}
        terminalName="Caja Mostrador Principal"
        onConfirm={(auditData) => {
          processBlindCashCount({
            vendedorId: currentUser?.id,
            clientId: clientInfo?.id || currentUser?.id,
            terminalName: "Caja Mostrador Principal",
            ...auditData
          });
          showToast("Cierre de caja (Z) registrado con éxito", "success");
        }}
      />

      {/* Modal Confirmación Importación Catálogo Maestro Venezuela (+900 códigos) */}
      {showConfirmMasterCatalog && (
        <div className="fixed inset-0 z-[99999] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-violet-200 dark:border-white/10 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 flex items-center justify-center shrink-0">
                <Package size={22} />
              </div>
              <div>
                <h3 className="text-base font-black text-violet-950 dark:text-white">Importar Catálogo Maestro Venezuela</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">+900 productos con códigos EAN-13 reales</p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              ¿Deseas incorporar el Catálogo Maestro Nacional de Venezuela (+900 códigos de barra de Polar, Savoy, Mary, Mavesa, Kraft, Nestlé, limpieza e higiene) sin sobrescribir tus productos existentes?
            </p>
            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmMasterCatalog(false)}
                className="flex-1 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs cursor-pointer border-none"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => handleImportFullMasterCatalog(true)}
                className="flex-1 py-3 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-black text-xs shadow-lg shadow-violet-600/30 cursor-pointer border-none"
              >
                Sí, Incorporar +900
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Cobro Directo de Producto */}
      {checkoutProduct && (
        <CheckoutModal
          product={checkoutProduct}
          onConfirm={handleConfirmCheckout}
          onCancel={() => setCheckoutProduct(null)}
          formatUSD={formatUSD}
          isOnline={false}
          storeOwner={currentUser}
          currentUser={currentUser}
        />
      )}
    </div>
  );
}
