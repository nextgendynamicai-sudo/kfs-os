import { KFS_BRAND } from "../config/brandConfig";
import React, { useState, useRef } from "react";
import { ShieldCheck, CreditCard, ArrowRight, Download, Printer, CheckCircle, Copy, Check } from "lucide-react";
import { QRCodeCanvas } from "qrcode.react";
import { useKFS } from "../context/KFSContext";
import { PhoneInput } from "./PhoneInput";
import { KreatekLogo } from "./KreatekLogo";

interface B2BSelfOnboardingProps {
  setView: (view: string) => void;
}

export function B2BSelfOnboarding({ setView }: B2BSelfOnboardingProps) {
  const { registerClient, showToast, rates, setCurrentUser } = useKFS() as any;
  const liveBcvRate = Number(rates?.USD) > 0 ? Number(rates.USD) : 948.46;

  const [step, setStep] = useState<number>(1);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [registeredClientObj, setRegisteredClientObj] = useState<any | null>(null);
  const [formData, setFormData] = useState({
    company: "",
    email: "",
    password: "",
    phone: "",
    rif: "",
    address: ""
  });
  const [promoterId, setPromoterId] = useState<string>("");
  const [selectedPlan, setSelectedPlan] = useState<"full" | "digital">(() => {
    if (typeof window !== "undefined") {
      const urlPlan = new URLSearchParams(window.location.search).get("plan");
      if (urlPlan === "digital" || urlPlan === "full") return urlPlan;
      try {
        const saved = localStorage.getItem("kfs_selected_plan");
        if (saved === "digital" || saved === "full") return saved;
      } catch {}
    }
    return "full";
  });

  const copyValue = (text: string, key: string, label: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedField(key);
    showToast(`${label} copiado al portapapeles.`, "success");
    setTimeout(() => setCopiedField(null), 2000);
  };
  const [agreedToContract, setAgreedToContract] = useState<boolean>(false);
  const [paymentRef, setPaymentRef] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("binance");
  const [newMerchantId, setNewMerchantId] = useState<string>("");
  const qrWrapperRef = useRef<HTMLDivElement | null>(null);

  const storeSlug = (formData.company || newMerchantId || "tienda")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const storePublicUrl = typeof window !== "undefined"
    ? `${window.location.origin}/nitro/${storeSlug}`
    : `https://axisnitro.store/nitro/${storeSlug}`;

  const handleDownloadQr = () => {
    const canvas = qrWrapperRef.current?.querySelector("canvas");
    if (!canvas) {
      showToast("No se pudo generar el lienzo QR.", "error");
      return;
    }
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `qr-${storeSlug || newMerchantId}.png`;
    link.href = url;
    link.click();
    showToast("Imagen QR oficial descargada.", "success");
  };

  const handlePrintQr = () => {
    window.print();
  };

  const activeMonthlyFeeUSD = selectedPlan === "digital"
    ? KFS_BRAND.pricing.digitalMonthlyUSD
    : KFS_BRAND.pricing.fullMonthlyUSD;
  const activeSetupFeeUSD = activeMonthlyFeeUSD;

  const handleNextStep = () => {
    if (step === 1) {
      if (!formData.company || !formData.email || !formData.password || !formData.phone || !formData.rif) {
        showToast("Por favor completa todos los campos de registro.", "error");
        return;
      }
      setStep(2);
    }
  };

  const handleOnboardSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedToContract) {
      showToast("Debes aceptar el acuerdo de suscripción y regalías para continuar.", "error");
      return;
    }
    if (!paymentRef) {
      showToast(`Por favor ingresa la referencia de pago del 1er mes ($${activeMonthlyFeeUSD.toFixed(2)} USD).`, "error");
      return;
    }

    const merchantId = `c${Date.now()}`;
    const isDigital = selectedPlan === "digital";
    const clientData = {
      ...formData,
      id: merchantId,
      slug: (formData.company || merchantId).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""),
      business_preset: isDigital ? "AXIS-ONLY" : "RETAIL-QUICK",
      kfsTier: isDigital ? "digital" : "full",
      is_founder: true,
      isOnboarded: true,
      fee_tier: "5%",
      setupPaymentStatus: "pending_verification",
      setupPaymentRef: paymentRef.trim(),
      setupPaymentMethod: paymentMethod,
      setupAmountUSD: activeMonthlyFeeUSD,
      subscriptionPlan: isDigital ? "exclusive_digital_20" : "exclusive_full_30",
      subscriptionCost: activeMonthlyFeeUSD,
      subscription: {
        status: "pending_verification",
        lastPaymentRef: paymentRef.trim(),
        plan: isDigital ? "exclusive_digital_20" : "exclusive_full_30",
        plan_type: isDigital ? "exclusive_digital_20" : "exclusive_full_30",
        monthly_fee_usd: activeMonthlyFeeUSD,
        costUSD: activeMonthlyFeeUSD
      },
      onboardedAt: new Date().toISOString()
    };

    // Register merchant in DB using KFSContext handler
    const result = await registerClient(clientData, promoterId.trim() || "core-self", 0.05);

    // If registration returned an existing user (login redirect), don't show step 3
    if (result && result.id) {
      setNewMerchantId(result.id);
      setRegisteredClientObj(result);
      setStep(3);
      showToast("¡Comercio registrado! Ya puedes acceder a tu panel mientras verificamos tu referencia.", "success");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-[#1e1b4b] dark:text-slate-100 font-sans flex flex-col justify-between selection:bg-[#7c3aed] selection:text-white">
      {/* Header navbar */}
      <nav className="py-4 px-6 sm:px-10 flex justify-between items-center bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border-b border-[#e2e8f0] dark:border-white/10 sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <KreatekLogo className="h-7 w-auto" />
          <span className="font-black tracking-tight text-lg text-[#1e1b4b] dark:text-white">{KFS_BRAND.productName} · Afiliación</span>
        </div>
        <button
          onClick={() => setView("landing")}
          className="text-xs font-bold text-[#64748b] dark:text-slate-300 hover:text-[#1e293b] dark:hover:text-white transition-colors cursor-pointer"
        >
          Volver al Inicio
        </button>
      </nav>

      {/* Main Container */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-12 flex flex-col justify-center">
        {/* Step Indicator */}
        <div className="flex justify-between items-center mb-8 px-4 sm:px-6">
          {[
            { label: "1. Datos", num: 1 },
            { label: "2. Plan & Pago", num: 2 },
            { label: "3. QR Activo", num: 3 }
          ].map((s) => (
            <div key={s.num} className="flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                  step >= s.num
                    ? "bg-[#7c3aed] text-white hover:bg-violet-700 shadow-lg shadow-violet-600/20"
                    : "bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
                }`}
              >
                {s.num}
              </div>
              <span className={`text-xs font-bold ${step >= s.num ? "text-slate-900 dark:text-white" : "text-slate-400 dark:text-slate-500"}`}>
                {s.label}
              </span>
            </div>
          ))}
        </div>

        {/* Step 1: Registration Form */}
        {step === 1 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-[2.5rem] p-6 sm:p-8 space-y-6 shadow-2xl">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-[11px] font-black text-emerald-800 dark:text-emerald-300">
                <ShieldCheck size={13} /> Garantía 7 Días · Sin Costos de Instalación Ocultos
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#1e1b4b] dark:text-white flex items-center gap-2">
                Afiliación Comercial Nacional
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed">
                Activa tu cuenta oficial en {KFS_BRAND.productAcronym} OS ($30/mes Todo Incluido o $20/mes Solo Digital). Completa los datos primarios de tu negocio.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">Nombre Comercial de la Empresa</label>
                <input
                  type="text"
                  placeholder="Ej: Bodegón Chacao, C.A."
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#7c3aed] transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">Correo Electrónico Corporativo</label>
                  <input
                    type="email"
                    placeholder="empresa@kfs.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#7c3aed] transition-colors"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">Contraseña de Acceso</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#7c3aed] transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">Teléfono Móvil (WhatsApp)</label>
                  <PhoneInput
                    value={formData.phone}
                    onChange={(val) => setFormData({ ...formData, phone: val })}
                    placeholder="04121234567"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">Registro de Información Fiscal (RIF o Cédula)</label>
                  <input
                    type="text"
                    placeholder="Ej: J-12345678-9"
                    value={formData.rif}
                    onChange={(e) => setFormData({ ...formData, rif: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#7c3aed] transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">Dirección Física de Local / Ciudad</label>
                <textarea
                  rows={2}
                  placeholder="Calle, Edificio, Local, Chacao, Caracas"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#7c3aed] transition-colors resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">ID de Promotora Aliada (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ej: p1 (dejar vacío si no aplica)"
                  value={promoterId}
                  onChange={(e) => setPromoterId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#7c3aed] transition-colors"
                />
              </div>
            </div>

            <button
              onClick={handleNextStep}
              className="w-full bg-[#7c3aed] text-white hover:bg-violet-700 shadow-lg shadow-violet-600/20 font-black py-4 rounded-xl mt-6 cursor-pointer hover:scale-[1.02] active:scale-95 transition-transform flex items-center justify-center gap-2 border-none"
            >
              Continuar a Selección de Plan ($30 / $20) <ArrowRight size={16} />
            </button>
          </div>
        )}

        {/* Step 2: Contract and Setup payment */}
        {step === 2 && (
          <form
            onSubmit={handleOnboardSubmit}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-[2.5rem] p-6 sm:p-8 space-y-6 shadow-2xl"
          >
            <div className="space-y-2">
              <h2 className="text-2xl font-black text-[#1e1b4b] dark:text-white flex items-center gap-2">
                Oferta Exclusiva Mensual & Activación
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-300">
                Selecciona tu modalidad mensual sin costos de instalación ocultos y activa tu comercio de inmediato.
              </p>
            </div>

            {/* Plan Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedPlan("full")}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedPlan === "full"
                    ? "bg-violet-50 dark:bg-violet-500/15 border-[#7c3aed] ring-2 ring-[#7c3aed]/25"
                    : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-white/10 hover:border-slate-300"
                }`}
              >
                <span className="text-[10px] font-black uppercase tracking-wider text-[#7c3aed] dark:text-amber-300 block">🔥 Oferta Exclusiva · Todo Incluido</span>
                <span className="text-base font-black text-[#1e1b4b] dark:text-white block mt-0.5">$30.00 USD / mes</span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block mt-1">
                  POS Físico BCV + Kiosko + Tienda Web + Inventario + Delivery + Fiscal
                </span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedPlan("digital")}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  selectedPlan === "digital"
                    ? "bg-violet-50 dark:bg-violet-500/15 border-[#7c3aed] ring-2 ring-[#7c3aed]/25"
                    : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-white/10 hover:border-slate-300"
                }`}
              >
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-violet-300 block">🌐 Oferta Exclusiva · Solo Digital</span>
                <span className="text-base font-black text-[#1e1b4b] dark:text-white block mt-0.5">$20.00 USD / mes</span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 block mt-1">
                  Tienda Virtual + Tarjeta NFC + Fidelización Axis Points + CRM
                </span>
              </button>
            </div>

            {/* Contract terms card */}
            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-black text-[#7c3aed] dark:text-violet-300 flex items-center gap-1.5">
                <ShieldCheck size={16} /> Condiciones Claras de tu Suscripción Mensual
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-2">
                  <span className="text-[#7c3aed] dark:text-amber-400 font-black">•</span>
                  <span><strong>Tus ventas directas en mostrador local son 0% comisión:</strong> La comisión del <strong>5%</strong> aplica únicamente sobre ventas procesadas por la red digital / canje de Axis Points.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#7c3aed] dark:text-amber-400 font-black">•</span>
                  <span><strong>Baja automática al 3% permanente:</strong> Al afiliar 50 clientes con tu QR oficial de mostrador, la comisión de red baja al <strong>3%</strong> de por vida.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-[#7c3aed] dark:text-amber-400 font-black">•</span>
                  <span><strong>Tarifa Plana Mensual:</strong> Solo <strong>${activeMonthlyFeeUSD.toFixed(2)} USD/mes</strong> ({selectedPlan === "digital" ? "Modalidad Solo Digital" : "Todo el Ecosistema Incluido"}) con acceso inmediato, hosting SSL y garantía de satisfacción de 7 días.</span>
                </li>
              </ul>

              <label className="flex items-center gap-3 pt-3 border-t border-slate-200 dark:border-white/10 mt-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedToContract}
                  onChange={(e) => setAgreedToContract(e.target.checked)}
                  className="rounded border-slate-300 dark:border-white/20 text-[#7c3aed] focus:ring-violet-500 cursor-pointer h-4 w-4"
                />
                <span className="text-xs text-slate-900 dark:text-white font-bold select-none">
                  Acepto la suscripción mensual (${activeMonthlyFeeUSD.toFixed(2)} USD/mes y comisión de red 5% → 3%).
                </span>
              </label>
            </div>

            {/* Setup Fee Payment */}
            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                  <CreditCard size={16} /> Pago del 1er Mes (${activeMonthlyFeeUSD.toFixed(2)} USD)
                </h3>
                <span className="text-[11px] font-mono font-black text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-500/15 px-2.5 py-1 rounded-lg border border-emerald-200 dark:border-emerald-500/30">
                  Bs. {(activeMonthlyFeeUSD * liveBcvRate).toLocaleString("es-VE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (BCV {liveBcvRate.toFixed(2)})
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-300">
                Transfiere el 1er mes a una de nuestras cuentas oficiales e ingresa la referencia. Tendrás acceso inmediato a tu panel y Caja POS mientras conciliamos el pago.
              </p>

              <div className="grid grid-cols-3 gap-2">
                {["pago_movil", "binance", "zinli"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`py-2.5 px-1 text-center font-bold text-xs rounded-xl border transition-all cursor-pointer ${
                      paymentMethod === m
                        ? "bg-[#7c3aed] border-[#7c3aed] text-white shadow-md shadow-violet-600/30"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {m === "binance" ? "Binance Pay" : m === "zinli" ? "Zinli" : "Pago Móvil BCV"}
                  </button>
                ))}
              </div>

              {/* Instructions with 1-Tap Copy */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-3.5 rounded-xl text-xs text-slate-700 dark:text-slate-200 space-y-2 font-mono">
                {paymentMethod === "pago_movil" && (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span>Banco: <strong>Banesco (0134)</strong></span>
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-sans font-bold">Tasa Oficial BCV</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span>Teléfono: <strong>04122521864</strong></span>
                      <button
                        type="button"
                        onClick={() => copyValue("04122521864", "pm_phone", "Teléfono")}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 text-[10px] font-sans font-bold border border-violet-200 dark:border-violet-500/30 cursor-pointer"
                      >
                        {copiedField === "pm_phone" ? <Check size={11} /> : <Copy size={11} />} Copiar
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span>RIF: <strong>J252186489</strong></span>
                      <button
                        type="button"
                        onClick={() => copyValue("J252186489", "pm_rif", "RIF")}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 text-[10px] font-sans font-bold border border-violet-200 dark:border-violet-500/30 cursor-pointer"
                      >
                        {copiedField === "pm_rif" ? <Check size={11} /> : <Copy size={11} />} Copiar
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100 dark:border-white/10">
                      <span>Monto Bs.: <strong className="text-violet-700 dark:text-amber-300">{(activeMonthlyFeeUSD * liveBcvRate).toFixed(2)}</strong></span>
                      <button
                        type="button"
                        onClick={() => copyValue((activeMonthlyFeeUSD * liveBcvRate).toFixed(2), "pm_bs", "Monto en Bs.")}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-sans font-bold border border-amber-200 dark:border-amber-500/30 cursor-pointer"
                      >
                        {copiedField === "pm_bs" ? <Check size={11} /> : <Copy size={11} />} Copiar Monto
                      </button>
                    </div>
                  </>
                )}
                {paymentMethod === "binance" && (
                  <div className="flex items-center justify-between gap-2">
                    <span>Binance Pay ID: <strong>252186489</strong> (Kreatek)</span>
                    <button
                      type="button"
                      onClick={() => copyValue("252186489", "bin_id", "Binance Pay ID")}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 text-[10px] font-sans font-bold border border-violet-200 dark:border-violet-500/30 cursor-pointer"
                    >
                      {copiedField === "bin_id" ? <Check size={11} /> : <Copy size={11} />} Copiar ID
                    </button>
                  </div>
                )}
                {paymentMethod === "zinli" && (
                  <div className="flex items-center justify-between gap-2">
                    <span>Zinli: <strong>corporativo@kreatek.com</strong></span>
                    <button
                      type="button"
                      onClick={() => copyValue("corporativo@kreatek.com", "zinli_mail", "Correo Zinli")}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 text-[10px] font-sans font-bold border border-violet-200 dark:border-violet-500/30 cursor-pointer"
                    >
                      {copiedField === "zinli_mail" ? <Check size={11} /> : <Copy size={11} />} Copiar
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-200 block mb-1">Referencia del Pago</label>
                <input
                  type="text"
                  placeholder="Ingresa los últimos 6 u 8 dígitos"
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-3 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#7c3aed] transition-colors"
                />
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-1/3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-white/10 hover:border-slate-300 text-slate-700 dark:text-slate-200 font-bold py-4 rounded-xl cursor-pointer transition-colors"
              >
                Atrás
              </button>
              <button
                type="submit"
                className="w-2/3 bg-[#7c3aed] text-white hover:bg-violet-700 shadow-lg shadow-violet-600/20 font-black py-4 rounded-xl cursor-pointer hover:scale-[1.02] active:scale-95 transition-transform flex items-center justify-center gap-1.5 border-none"
              >
                Pagar y Activar Comercio
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Success & Download QR Code Card */}
        {step === 3 && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-[2.5rem] p-6 sm:p-8 shadow-2xl text-center space-y-6 animate-fade-in">
            <div className="w-16 h-16 bg-emerald-500/15 rounded-full border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-500">
              <CheckCircle size={32} />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-black text-[#1e1b4b] dark:text-white">¡Comercio Activado! Acceso Inmediato Listo</h2>
              <p className="text-xs text-slate-500 dark:text-slate-300 max-w-sm mx-auto">
                Tu referencia <strong>#{paymentRef}</strong> quedó registrada para conciliación y ya puedes entrar ahora mismo a cargar tu inventario, personalizar tu tienda y usar tu Caja POS.
              </p>
            </div>

            {/* Virtual QR Code Card */}
            <div className="bg-slate-50 dark:bg-slate-800/80 border border-[#7c3aed]/30 rounded-3xl p-6 max-w-sm mx-auto space-y-4 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#7c3aed]/5 rounded-full blur-xl -z-1"></div>
              
              <div className="flex justify-between items-center text-left border-b border-slate-200 dark:border-white/10 pb-3">
                <div>
                  <h4 className="text-xs font-black tracking-tight text-slate-900 dark:text-white truncate max-w-[150px]">
                    {formData.company}
                  </h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">RIF: {formData.rif}</p>
                </div>
                <span className="bg-[#7c3aed]/15 border border-[#7c3aed]/35 text-[#7c3aed] dark:text-violet-300 text-[10px] font-mono px-2 py-0.5 rounded">
                  ID: {newMerchantId}
                </span>
              </div>

              {/* Real Scannable QR Code */}
              <div ref={qrWrapperRef} className="bg-white p-3 rounded-2xl w-44 h-44 mx-auto flex items-center justify-center relative shadow-lg border border-slate-100">
                <QRCodeCanvas
                  value={storePublicUrl}
                  size={152}
                  level="H"
                  includeMargin={false}
                />
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-300 leading-normal text-center font-mono break-all">
                {storePublicUrl}
              </p>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handlePrintQr}
                  className="flex-1 bg-white dark:bg-slate-900 hover:bg-slate-100 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-white/10 text-xs font-bold py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                >
                  <Printer size={12} /> Imprimir QR
                </button>
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="flex-1 bg-[#7c3aed]/15 hover:bg-[#7c3aed]/25 text-[#7c3aed] dark:text-violet-300 text-xs font-bold py-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 border border-[#7c3aed]/30"
                >
                  <Download size={12} /> Descargar QR
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 dark:border-white/10 flex flex-col gap-2">
              <button
                onClick={() => {
                  if (registeredClientObj && setCurrentUser) {
                    setCurrentUser({ ...registeredClientObj, role: "dueño" });
                    setView("client");
                  } else {
                    setView("login");
                  }
                }}
                className="w-full bg-[#7c3aed] text-white hover:bg-violet-700 shadow-lg shadow-violet-600/20 font-black text-sm py-4 rounded-xl cursor-pointer hover:scale-[1.02] active:scale-95 transition-transform border-none"
              >
                Entrar Ahora a Mi Panel y Caja POS →
              </button>
              <button
                onClick={() => setView("landing")}
                className="text-xs text-slate-500 dark:text-slate-400 hover:text-violet-600 dark:hover:text-white font-bold transition-colors cursor-pointer bg-transparent border-none py-1"
              >
                Volver al Portal de Inicio
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-white/10 py-4 px-6 text-center text-[10px] text-slate-500 dark:text-slate-400">
        {KFS_BRAND.productAcronym} OS · Todos los derechos reservados. Afiliación B2B cifrada.
      </footer>
    </div>
  );
}
