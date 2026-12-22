"use client";

import { KFS_BRAND } from "../config/brandConfig";
import React, { useState, useEffect } from "react";
import { CreditCard, QrCode, Shield, X } from "lucide-react";
import { useKFS } from "../context/KFSContext";
import { compressImage } from "../lib/utils";
import { motion } from "framer-motion";
import { ModalPortal } from "./ModalPortal";
import { PhoneInput } from "./PhoneInput";

export const CheckoutModal = ({ product, onConfirm, onCancel, formatUSD, isOnline = false, storeOwner, currentUser }: any) => {
  const { db, rates, showToast } = useKFS() as any;
  const [paymentMethod, setPaymentMethod] = useState("cash_bs");
  const [applyIva, setApplyIva] = useState(false);
  const [paymentReference, setPaymentReference] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerRif, setCustomerRif] = useState("");
  const [paymentScreenshot, setPaymentScreenshot] = useState("");
  const [kPointsToBurn, setKPointsToBurn] = useState(0);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isScanningOCR, setIsScanningOCR] = useState(false);
  const ocrFileInputRef = React.useRef<HTMLInputElement>(null);

  const handleScanReceiptOCR = async (imageSource?: string) => {
    const targetImg = imageSource || paymentScreenshot;
    if (!targetImg) {
      ocrFileInputRef.current?.click();
      return;
    }

    setIsScanningOCR(true);
    showToast("🔍 Analizando comprobante bancario con Visión AI...", "info");

    try {
      const res = await fetch("/api/ocr/receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: targetImg }),
      });

      const data = await res.json();

      if (data.isValidReceipt && data.reference) {
        setPaymentReference(data.reference);

        if (data.amount && data.amount > 0) {
          const expectedAmount = (paymentMethod === "pago_movil" || paymentMethod === "cash_bs") ? totalBs : total;
          const diff = Math.abs(data.amount - expectedAmount);
          const tolerance = expectedAmount * 0.05;

          if (diff <= tolerance) {
            showToast(`✅ Comprobante conciliado: Ref. ${data.reference} (${data.bank || "Banco"}) por ${data.amount} ${data.currency}.`, "success");
          } else {
            showToast(`⚠️ Ref. ${data.reference} extraída, pero el monto leído (${data.amount} ${data.currency}) difiere del total esperado (${expectedAmount.toFixed(2)}).`, "warning");
          }
        } else {
          showToast(`✅ Referencia bancaria detectada: ${data.reference}`, "success");
        }
      } else {
        showToast(data.error || "No se detectó un comprobante bancario nítido. Digite la referencia manual.", "error");
      }
    } catch (err: any) {
      showToast("Fallo al conectar con el motor de visión OCR.", "error");
    } finally {
      setIsScanningOCR(false);
    }
  };
  
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [couponError, setCouponError] = useState("");
  
  const handleApplyCoupon = () => {
    setCouponError("");
    if (!couponCode.trim()) {
      setAppliedCoupon(null);
      return;
    }
    const code = couponCode.toUpperCase().trim();
    const c = db.coupons?.find((coupon: any) => coupon.code.toUpperCase() === code);
    if (!c) {
      setCouponError("El cupón no existe.");
      setAppliedCoupon(null);
      return;
    }
    if (!c.isActive) {
      setCouponError("El cupón está inactivo.");
      setAppliedCoupon(null);
      return;
    }
    if (c.maxUses && c.usesCount >= c.maxUses) {
      setCouponError("El cupón ha alcanzado el límite de usos.");
      setAppliedCoupon(null);
      return;
    }
    if (c.scope === "client" && c.clientId !== product.clientId) {
      setCouponError("Este cupón no es válido para esta tienda.");
      setAppliedCoupon(null);
      return;
    }
    if (c.minPurchaseAmount && product.priceUSD < c.minPurchaseAmount) {
      setCouponError(`Compra mínima requerida: $${c.minPurchaseAmount.toFixed(2)} USD.`);
      setAppliedCoupon(null);
      return;
    }
    if (c.expirationDate) {
      const todayStr = new Date().toISOString().slice(0, 10);
      if (todayStr > c.expirationDate) {
        setCouponError(`El cupón expiró el ${c.expirationDate}.`);
        setAppliedCoupon(null);
        return;
      }
    }
    setAppliedCoupon(c);
    showToast("Cupón aplicado con éxito", "success");
  };

  const [splitMethod1, setSplitMethod1] = useState("cash_usd");
  const [splitAmount1, setSplitAmount1] = useState("");
  const [splitMethod2, setSplitMethod2] = useState("cash_bs");

  const [isProcessingPos, setIsProcessingPos] = useState(false);
  const [posStep, setPosStep] = useState(0);
  const [receivedCashUSD, setReceivedCashUSD] = useState<string>("");

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onCancel && !isProcessingPos) {
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onCancel, isProcessingPos]);

  const handlePasteClipboard = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        const text = await navigator.clipboard.readText();
        if (text) {
          const match = text.match(/\b\d{4,12}\b/);
          const refToSet = match ? match[0] : text.trim().slice(0, 20);
          setPaymentReference(refToSet);
          showToast(`Referencia pegada: ${refToSet}`, "success");
        } else {
          showToast("El portapapeles está vacío.", "warning");
        }
      } else {
        showToast("Pegado automático no soportado. Escribe la referencia.", "info");
      }
    } catch (e) {
      showToast("Pega la referencia manualmente en el campo.", "info");
    }
  };

  // Real-time validations
  const validatePhone = (phone: string, prefix: string) => {
    if (!phone) return false;
    const clean = phone.replace(/[^0-9]/g, "");
    let rawBody = clean;
    if (rawBody.startsWith('0')) {
      rawBody = rawBody.slice(1);
    }
    if (prefix === "+58") {
      return /^(412|414|424|416|426|415|425)\d{7}$/.test(rawBody);
    }
    return rawBody.length >= 7 && rawBody.length <= 12;
  };

  const validateRif = (rif: string) => {
    if (!rif) return false;
    return /^[VJGvjgEep]-[0-9]{8}-[0-9]$/.test(rif);
  };

  const handleRifChange = (val: string) => {
    const clean = val.toUpperCase().replace(/[^VGEJP0-9-]/g, "");
    const stripped = clean.replace(/-/g, "");
    if (stripped.length > 0) {
      const letter = stripped[0];
      if (/[VGEJP]/.test(letter)) {
        const body = stripped.slice(1, 9).replace(/[^0-9]/g, "");
        const verifier = stripped.slice(9, 10).replace(/[^0-9]/g, "");
        let formatted = letter;
        if (body.length > 0) formatted += "-" + body;
        if (verifier.length > 0) formatted += "-" + verifier;
        setCustomerRif(formatted);
      } else {
        setCustomerRif(clean);
      }
    } else {
      setCustomerRif("");
    }
  };

  const getLoadingMessage = (method: string) => {
    switch (method) {
      case "cash_usd":
      case "cash_eur":
        return "Registrando efectivo en caja de seguridad...";
      case "vale_credit":
        return "Validando y quemando código de vale...";
      case "split_currency":
        return "Conciliando desglose de pago mixto...";
      default:
        return "Enviando transacción al KFS SMS Conciliator...";
    }
  };

  const isForeign = ['zinli', 'wally_tech', 'airtm', 'ubbi_app', 'cash_usd', 'cash_eur', 'binance', 'nfc_web'].includes(paymentMethod);
  
  // Aritmética de precisión en centavos enteros (erradica IEEE 754)
  const priceCents = Math.round((Number(product.priceUSD) || 0) * 100);
  
  let couponDiscountCents = 0;
  if (appliedCoupon) {
    if (appliedCoupon.discountType === "percentage") {
      couponDiscountCents = Math.round(priceCents * (Number(appliedCoupon.discountValue) / 100));
    } else {
      couponDiscountCents = Math.min(priceCents, Math.round(Number(appliedCoupon.discountValue) * 100));
    }
  }
  const priceAfterCouponCents = Math.max(0, priceCents - couponDiscountCents);
  const ivaCents = applyIva ? Math.round(priceAfterCouponCents * 0.16) : 0;
  const igtfCents = isForeign ? Math.round((priceAfterCouponCents + ivaCents) * 0.03) : 0;
  
  // SUDEBAN & Tokenomics Invariant: Puntos subsidian hasta max 50% de la orden (1,000 pts = $1.00 USD = 100 centavos)
  const orderGrossCents = priceAfterCouponCents + ivaCents + igtfCents;
  const maxOrderPointsAllowed = Math.floor((orderGrossCents * 0.5) / 0.1);
  const effectiveKPointsToBurn = Math.min(kPointsToBurn, maxOrderPointsAllowed);
  const discountCents = Math.round(effectiveKPointsToBurn * 0.1);
  const totalCents = Math.max(Math.round(orderGrossCents * 0.5), orderGrossCents - discountCents);
  
  const price = priceCents / 100;
  const couponDiscountUSD = couponDiscountCents / 100;
  const priceAfterCoupon = priceAfterCouponCents / 100;
  const iva = ivaCents / 100;
  const igtf = igtfCents / 100;
  const discountUSD = discountCents / 100;
  const total = totalCents / 100;
  
  const currentBcvRate = rates?.USD || 745.64;
  const currentEurRate = rates?.EUR || Number((currentBcvRate * 1.08).toFixed(2));
  const usdToEurRatio = currentBcvRate / currentEurRate;
  const totalEur = Number((total * usdToEurRatio).toFixed(2));
  const totalBsCents = Math.round(total * currentBcvRate * 100);
  const totalBs = totalBsCents / 100;
  const resolvedStoreOwner = storeOwner || db.clients?.find((c: any) => c.id === product?.clientId);
  const foundCustomer = db.customers?.find((c: any) => c.phone === customerPhone);
  const availableKPoints = foundCustomer?.k_points_balance || 0;

  const handleConfirm = async () => {
    if (isProcessingPayment) return;
    if (currentUser?.id === product?.clientId) {
      showToast("Operación inválida: No puedes comprar tus propios productos.", "error");
      return;
    }
    
    if (isOnline && !paymentReference) {
      showToast("Debes ingresar el número de referencia del pago para validar tu orden.", "error");
      return;
    }
    if (paymentMethod === "vale_credit") {
      if (!customerPhone) {
        showToast("Debes ingresar el Código del Vale (Ej. VALE-1234) o Teléfono del Cliente para validar el crédito.", "error");
        return;
      }
      const activeVale: any = db.vales?.find((v: any) => (v.recipientName === customerPhone || v.id === customerPhone) && v.status === "pending");
      if (!activeVale) {
        showToast(`No se encontró ningún Vale de Crédito PENDIENTE asociado a: "${customerPhone}".`, "error");
        return;
      }
      if (activeVale.totalDueUSD < total) {
        showToast(`El saldo del Vale (${formatUSD(activeVale.totalDueUSD)}) es insuficiente para cubrir la compra de ${formatUSD(total)}.`, "error");
        return;
      }
    }

    if (paymentMethod === "nfc_web" || paymentMethod === "pos_integrated") {
      if (!paymentReference || paymentReference.trim().length < 4) {
        showToast("Ingresa el número de lote, aprobación o referencia real del voucher del Punto Bancario / NFC (mín. 4 dígitos).", "error");
        return;
      }
      setIsProcessingPayment(true);
      onConfirm(paymentMethod, applyIva, paymentReference.trim(), customerPhone, customerName, customerRif, undefined, kPointsToBurn, appliedCoupon?.code || "");
      return;
    }

    const effectiveReference = paymentMethod === "split_currency"
      ? `MIXTO(${splitMethod1}:${(parseFloat(splitAmount1) || 0).toFixed(2)}USD + ${splitMethod2}:Bs.${((total - (parseFloat(splitAmount1) || 0)) * currentBcvRate).toFixed(2)}) ${paymentReference || ""}`.trim()
      : paymentReference;

    setIsProcessingPayment(true);
    onConfirm(paymentMethod, applyIva, effectiveReference, customerPhone, customerName, customerRif, paymentScreenshot, kPointsToBurn, appliedCoupon?.code || "");
  };

  if (isProcessingPos) {
    return (
      <ModalPortal>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[99999] flex items-center justify-center p-4 animate-fade-in font-sans">
        <div className="bg-white/95 backdrop-blur-xl text-violet-950 rounded-[2rem] w-full max-w-md p-8 shadow-2xl border border-violet-100 relative overflow-hidden text-center space-y-6">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-violet-600 via-indigo-400 to-violet-600 animate-pulse"></div>
          
          <div className="flex justify-center">
            {posStep === 4 ? (
              <div className="flex justify-center my-2">
                <motion.svg
                  width="80"
                  height="80"
                  viewBox="0 0 100 100"
                  initial="hidden"
                  animate="visible"
                  className="text-emerald-500"
                >
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="42"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="transparent"
                    variants={{
                      hidden: { pathLength: 0 },
                      visible: { pathLength: 1, transition: { duration: 0.8 } }
                    }}
                  />
                  <motion.path
                    d="M32 50 L45 63 L68 36"
                    stroke="currentColor"
                    strokeWidth="7"
                    strokeLinecap="round"
                    fill="transparent"
                    variants={{
                      hidden: { pathLength: 0 },
                      visible: { pathLength: 1, transition: { delay: 0.4, duration: 0.4 } }
                    }}
                  />
                </motion.svg>
              </div>
            ) : (
              <div className="w-20 h-20 bg-violet-100 rounded-full flex items-center justify-center animate-spin border-4 border-violet-100 border-t-violet-600">
                {paymentMethod === "nfc_web" ? <CreditCard size={32} className="text-violet-600 animate-pulse" /> : <QrCode size={32} className="text-violet-600 animate-pulse" />}
              </div>
            )}
          </div>

          <h3 className="text-xl font-black uppercase tracking-widest text-violet-900">
            {posStep === 4 ? "¡Procesado!" : paymentMethod === "nfc_web" ? "Acerca tu Tarjeta (NFC)" : paymentMethod === "pos_integrated" ? "Enlace Pinpad POS" : "Procesando Pago"}
          </h3>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 text-left font-mono text-[10px] text-slate-600 space-y-2 leading-relaxed shadow-[inset_2px_2px_5px_#d1d9e6,inset_-2px_-2px_5px_#ffffff]">
            {paymentMethod === "pos_integrated" ? (
              <>
                <p className={`${posStep >= 1 ? "text-emerald-600 font-bold" : "opacity-35"}`}>
                  &gt; [IoT Edge] Abriendo socket local con puerto POS...
                </p>
                <p className={`${posStep >= 2 ? "text-emerald-600 font-bold" : "opacity-35"}`}>
                  &gt; [COM-RS232] Transmitiendo cobro SPDH por {formatUSD(total)} (Bs. {totalBs.toFixed(2)})
                </p>
              </>
            ) : paymentMethod === "nfc_web" ? (
              <>
                <p className={`${posStep >= 3 ? "text-amber-600 font-bold animate-pulse" : "opacity-35"}`}>
                  &gt; [WebNFC] Escaneando frecuencia 13.56 MHz (Contactless)...
                </p>
              </>
            ) : (
              <>
                <p className="text-emerald-600 font-bold">&gt; {getLoadingMessage(paymentMethod)}</p>
              </>
            )}
            {posStep >= 4 && (
              <p className="text-emerald-600 font-black animate-bounce pt-1">
                &gt; [Ledger] ¡Transacción verificada! Lote: {paymentReference || "CONFIRMADO"}
              </p>
            )}
          </div>

          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            {posStep === 4 ? "Sincronizando ledger..." : "No desconecte el terminal. Enlace criptográfico activo."}
          </p>
        </div>
      </div>
      </ModalPortal>
    );
  }

  if (!product) return null;

  return (
    <ModalPortal>
      <div className="fixed inset-0 bg-violet-950/70 backdrop-blur-xl z-[99999] flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-hidden animate-in fade-in duration-200 font-sans">
        <motion.div 
          initial={{ y: 50, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-t-[2.5rem] sm:rounded-[2rem] w-full max-w-lg p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-slate-200 dark:border-white/10 max-h-[92vh] overflow-y-auto"
        >
          {/* Mobile drag handle for native bottom sheet feel */}
          <div className="w-12 h-1.5 bg-slate-300 dark:bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />

          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-2xl font-black text-[#0A1128] dark:text-white">{isOnline ? "Comprar Online" : "Caja Registradora"}</h3>
              <p className="text-sm text-gray-500 dark:text-slate-400">{product.name}</p>
            </div>
            <button
              type="button"
              onClick={onCancel}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full bg-slate-100 dark:bg-white/10 cursor-pointer border-none"
            >
              <X size={18} />
            </button>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Método de Pago</label>
              <select value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-xl px-4 py-3 font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-500 cursor-pointer">
                <option value="cash_bs">Pago Móvil / Transferencia (Bs)</option>
                <option value="zinli">Zinli</option>
                <option value="wally_tech">Wally Tech</option>
                <option value="airtm">AirTM</option>
                <option value="ubbi_app">Ubbi App</option>
                <option value="binance">Binance Pay</option>
                {!isOnline && (
                  <>
                    <option value="pos_integrated">⚡ Tarjeta (POS Integrado {KFS_BRAND.productAcronym})</option>
                    <option value="nfc_web">💳 Tarjeta (NFC Contactless)</option>
                    <option value="cash_usd">Efectivo (USD)</option>
                    <option value="cash_eur">Efectivo (EUR)</option>
                    <option value="vale_credit">🎫 Vale / Crédito de {KFS_BRAND.modules.marketplace}</option>
                    <option value="split_currency">🔀 Pago Mixto Coercitivo (USD + Bs)</option>
                  </>
                )}
              </select>
            </div>

            {/* SECCIÓN EFECTIVO: BILLETES RÁPIDOS Y CÁLCULO DE VUELTO INSTANTÁNEO */}
            {(paymentMethod === "cash_usd" || paymentMethod === "cash_eur") && (
              <div className="bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/40 rounded-2xl p-4 space-y-3 animate-fade-in">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    💵 Calculadora de Efectivo y Vuelto
                  </span>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400 font-mono">
                    {paymentMethod === "cash_eur" ? `Total: €${totalEur.toFixed(2)} EUR` : `Total: $${total.toFixed(2)} USD`}
                  </span>
                </div>

                {/* Botones de billetes rápidos */}
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setReceivedCashUSD((paymentMethod === "cash_eur" ? totalEur : total).toFixed(2))}
                    className="px-2.5 py-1 rounded-lg text-xs font-black bg-emerald-600 hover:bg-emerald-700 text-white transition-all cursor-pointer border-none shadow-xs"
                  >
                    Exacto ({paymentMethod === "cash_eur" ? `€${totalEur.toFixed(2)}` : `$${total.toFixed(2)}`})
                  </button>
                  {[5, 10, 20, 50, 100].map((bill) => (
                    <button
                      key={bill}
                      type="button"
                      onClick={() => setReceivedCashUSD(bill.toString())}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border shadow-xs ${
                        parseFloat(receivedCashUSD) === bill
                          ? "bg-emerald-800 text-white border-emerald-900"
                          : bill >= (paymentMethod === "cash_eur" ? totalEur : total)
                          ? "bg-white dark:bg-slate-800 text-emerald-900 dark:text-emerald-200 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100"
                          : "bg-emerald-100/50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900"
                      }`}
                    >
                      {paymentMethod === "cash_eur" ? `€${bill}` : `$${bill}`}
                    </button>
                  ))}
                </div>

                {/* Input de monto recibido */}
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">$</span>
                    <input
                      type="number"
                      step="0.01"
                      placeholder="Monto entregado por cliente"
                      value={receivedCashUSD}
                      onChange={(e) => setReceivedCashUSD(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 rounded-xl pl-7 pr-3 py-2 text-xs font-bold text-emerald-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  {receivedCashUSD && (
                    <button
                      type="button"
                      onClick={() => setReceivedCashUSD("")}
                      className="p-2 text-emerald-600 hover:text-emerald-800 dark:text-emerald-400 text-xs font-bold cursor-pointer border-none bg-transparent"
                    >
                      Limpiar
                    </button>
                  )}
                </div>

                {/* Vuelto / Cambio resultante */}
                {receivedCashUSD && parseFloat(receivedCashUSD) >= (paymentMethod === "cash_eur" ? totalEur : total) && (
                  <div className="bg-emerald-100/90 dark:bg-emerald-900/40 border border-emerald-300 dark:border-emerald-700 p-3 rounded-xl flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-black text-emerald-800 dark:text-emerald-300 block">Vuelto a Entregar</span>
                      <span className="text-xl font-black text-emerald-950 dark:text-emerald-100 font-mono">
                        {paymentMethod === "cash_eur"
                          ? `€${(parseFloat(receivedCashUSD) - totalEur).toFixed(2)} EUR`
                          : `$${(parseFloat(receivedCashUSD) - total).toFixed(2)} USD`}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-emerald-700 dark:text-emerald-400 block font-medium">Equivalente BCV:</span>
                      <span className="text-sm font-black text-emerald-800 dark:text-emerald-200 font-mono">
                        Bs. {(
                          paymentMethod === "cash_eur"
                            ? (parseFloat(receivedCashUSD) - totalEur) * currentEurRate
                            : (parseFloat(receivedCashUSD) - total) * currentBcvRate
                        ).toFixed(2)}
                      </span>
                    </div>
                  </div>
                )}

                {receivedCashUSD && parseFloat(receivedCashUSD) < (paymentMethod === "cash_eur" ? totalEur : total) && (
                  <div className="bg-amber-100 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 p-2.5 rounded-xl text-xs font-bold text-amber-900 dark:text-amber-200 flex justify-between items-center">
                    <span>Faltan:</span>
                    <span className="font-mono font-black">
                      {paymentMethod === "cash_eur"
                        ? `€${(totalEur - parseFloat(receivedCashUSD)).toFixed(2)} EUR`
                        : `$${(total - parseFloat(receivedCashUSD)).toFixed(2)} USD`}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* SECCIÓN PAGO MÓVIL / PUNTO DE VENTA / NFC EN MOSTRADOR: INGRESO DE REFERENCIA O LOTE REAL */}
            {(paymentMethod === "cash_bs" || paymentMethod === "pos_integrated" || paymentMethod === "nfc_web") && !isOnline && (
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-white/10 rounded-2xl p-4 space-y-3 animate-fade-in">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    {paymentMethod === "cash_bs"
                      ? "📱 Cobro Pago Móvil (Tasa Oficial BCV)"
                      : "💳 Lote / Referencia Real del Voucher Bancario (POS / NFC)"}
                  </span>
                  <span className="text-sm font-black text-violet-900 dark:text-violet-300 font-mono">
                    Bs. {totalBs.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder={paymentMethod === "cash_bs" ? "Referencia bancaria (4 a 12 dígitos)..." : "Nro. Lote / Aprobación del Voucher POS (mín. 4 dígitos)..."}
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-white/15 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-400 font-mono"
                  />
                  <button
                    type="button"
                    onClick={handlePasteClipboard}
                    className="px-3 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-black transition-all cursor-pointer border-none shadow-xs flex items-center gap-1 active:scale-95 shrink-0"
                    title="Pegar número de referencia desde el portapapeles"
                  >
                    📋 Pegar Ref
                  </button>
                </div>
              </div>
            )}

            {paymentMethod === "split_currency" && (
              <div className="bg-red-50/50 dark:bg-red-950/30 p-4 rounded-xl border border-red-100 dark:border-red-900/40 space-y-3">
                <label className="text-[10px] font-black text-red-900 dark:text-red-300 uppercase tracking-widest block">Fraccionar Pago (El sistema exige el cálculo exacto)</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select value={splitMethod1} onChange={e => setSplitMethod1(e.target.value)} className="w-full sm:w-1/2 bg-white dark:bg-slate-800 border border-red-200 dark:border-red-800/50 rounded-lg px-2 py-2 text-xs font-bold text-red-900 dark:text-red-200 focus:outline-none">
                    <option value="cash_usd">Efectivo (USD)</option>
                    <option value="zinli">Zinli</option>
                    <option value="wally_tech">Wally Tech</option>
                    <option value="airtm">AirTM</option>
                    <option value="ubbi_app">Ubbi App</option>
                  </select>
                  <input type="number" step="0.01" placeholder="Monto USD recibido" value={splitAmount1} onChange={e => setSplitAmount1(e.target.value)} className="w-full sm:w-1/2 bg-white dark:bg-slate-800 border border-red-200 dark:border-red-800/50 rounded-lg px-2 py-2 text-xs font-bold text-red-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-red-500" />
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select value={splitMethod2} onChange={e => setSplitMethod2(e.target.value)} className="w-full sm:w-1/2 bg-white dark:bg-slate-800 border border-red-200 dark:border-red-800/50 rounded-lg px-2 py-2 text-xs font-bold text-red-900 dark:text-red-200 focus:outline-none">
                    <option value="cash_bs">Pago Móvil (Bs Oficial)</option>
                  </select>
                  <div className="w-full sm:w-1/2 bg-white dark:bg-slate-800 border border-red-200 dark:border-red-800/50 rounded-lg px-2 py-2 text-xs font-black text-red-900 dark:text-red-200 flex items-center justify-between">
                    <span>Faltante Bs:</span>
                    <span>{((total - (parseFloat(splitAmount1) || 0)) > 0 ? (total - (parseFloat(splitAmount1) || 0)) * currentBcvRate : 0).toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}

            {isOnline && (
              <div className="space-y-4">
                {(['zinli', 'wally_tech', 'airtm', 'ubbi_app', 'cash_bs', 'binance'].includes(paymentMethod)) && (
                  <div className="bg-violet-600/10 dark:bg-violet-950/40 p-4 rounded-xl border border-violet-500/30">
                    <h4 className="text-[10px] font-black uppercase text-violet-600 dark:text-violet-300 mb-2 tracking-widest">Datos Exactos para el Pago</h4>
                    {paymentMethod === "zinli" && (
                      <p className="text-sm font-mono text-gray-800 dark:text-slate-200">Email Zinli: <strong>{resolvedStoreOwner?.paymentMethods?.zinli || "No configurado (Pregunte al vendedor)"}</strong></p>
                    )}
                    {paymentMethod === "wally_tech" && (
                      <p className="text-sm font-mono text-gray-800 dark:text-slate-200">Wally Tech: <strong>{resolvedStoreOwner?.paymentMethods?.wallyTech || "No configurado (Pregunte al vendedor)"}</strong></p>
                    )}
                    {paymentMethod === "airtm" && (
                      <p className="text-sm font-mono text-gray-800 dark:text-slate-200">AirTM: <strong>{resolvedStoreOwner?.paymentMethods?.airtm || "No configurado (Pregunte al vendedor)"}</strong></p>
                    )}
                    {paymentMethod === "ubbi_app" && (
                      <p className="text-sm font-mono text-gray-800 dark:text-slate-200">Ubbi App: <strong>{resolvedStoreOwner?.paymentMethods?.ubbiApp || "No configurado (Pregunte al vendedor)"}</strong></p>
                    )}
                    {paymentMethod === "binance" && (
                      <p className="text-sm font-mono text-gray-800 dark:text-slate-200">Binance Pay ID: <strong>{resolvedStoreOwner?.paymentMethods?.binance || "No configurado (Pregunte al vendedor)"}</strong></p>
                    )}
                    {paymentMethod === "cash_bs" && (
                      <div className="text-sm font-mono text-gray-800 dark:text-slate-200 space-y-1">
                        <p>Banco: <strong>{resolvedStoreOwner?.paymentMethods?.pagoMovilBank || "No configurado"}</strong></p>
                        <p>Teléfono: <strong>{resolvedStoreOwner?.paymentMethods?.pagoMovilPhone || "No configurado"}</strong></p>
                        <p>Cédula/RIF: <strong>{resolvedStoreOwner?.paymentMethods?.pagoMovilId || "No configurado"}</strong></p>
                      </div>
                    )}
                  </div>
                )}
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Número de Referencia Bancaria</label>
                  <input type="text" placeholder="Ej: 034199..." value={paymentReference} onChange={e => setPaymentReference(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-violet-400" />
                  <p className="text-[10px] text-gray-400 mt-1">Obligatorio. Nuestro {KFS_BRAND.productAcronym} SMS Conciliator leerá esto para aprobar tu envío.</p>
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Capture de Pantalla de la Transacción</label>
                  <div className="flex flex-col gap-2">
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const base64 = await compressImage(file, 400, 0.6);
                            setPaymentScreenshot(base64);
                          } catch (err) {
                            showToast("Error al comprimir/cargar la imagen", "error");
                          }
                        }
                      }} 
                      className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-violet-600/10 file:text-violet-700 hover:file:bg-violet-600/20 cursor-pointer"
                    />
                    <input 
                      type="file" 
                      ref={ocrFileInputRef} 
                      accept="image/*" 
                      capture="environment" 
                      className="hidden" 
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const base64 = await compressImage(file, 600, 0.7);
                            setPaymentScreenshot(base64);
                            handleScanReceiptOCR(base64);
                          } catch (err) {
                            showToast("Error al comprimir/cargar la imagen", "error");
                          }
                        }
                      }} 
                    />

                    {paymentScreenshot ? (
                      <div className="flex items-center gap-3 mt-2">
                        <div className="relative inline-block w-24 shrink-0">
                          <img src={paymentScreenshot} alt="Capture" className="w-24 h-24 object-cover rounded-xl border border-gray-200" />
                          <button 
                            type="button" 
                            onClick={() => setPaymentScreenshot("")} 
                            className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                          >
                            <X size={10} />
                          </button>
                        </div>
                        <button
                          type="button"
                          disabled={isScanningOCR}
                          onClick={() => handleScanReceiptOCR(paymentScreenshot)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs px-4 py-3 rounded-xl transition-all cursor-pointer border-none shadow-md flex items-center gap-1.5 active:scale-95 disabled:opacity-50"
                        >
                          {isScanningOCR ? (
                            <>
                              <span className="animate-spin text-xs">🔄</span>
                              <span>Analizando Comprobante...</span>
                            </>
                          ) : (
                            <>
                              <span>⚡ Conciliar con Visión AI</span>
                            </>
                          )}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isScanningOCR}
                        onClick={() => ocrFileInputRef.current?.click()}
                        className="text-[11px] font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1 mt-1 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1.5 rounded-lg border border-emerald-200 dark:border-emerald-800 cursor-pointer w-fit transition-colors"
                      >
                        <span>📷 Fotografiar / Subir Comprobante para Conciliación Automática</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-1.5 block">Nombre del Cliente</label>
              <input type="text" placeholder="Ej: Juan Pérez" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 sm:py-3 font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-violet-400 text-xs sm:text-sm" />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block">
                  {isOnline ? "Tu Teléfono de Contacto" : "Teléfono del Cliente (WhatsApp)"}
                </label>
                {customerPhone && (
                  <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${validatePhone(customerPhone, "+58") ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                    {validatePhone(customerPhone, "+58") ? "✓ Teléfono Válido" : "✗ Formato Inválido"}
                  </span>
                )}
              </div>
              <PhoneInput
                value={customerPhone}
                onChange={val => { setCustomerPhone(val); setKPointsToBurn(0); }}
                placeholder="4141234567"
              />
              <p className="text-[10px] text-gray-400 mt-1">Opcional. {isOnline ? "Para que el comercio te contacte." : "Para enviar el recibo electrónico por WhatsApp."}</p>
            </div>

            {availableKPoints > 0 && product.allowKPoints !== false && (
              <div className="bg-purple-50 dark:bg-purple-950/30 p-4 rounded-xl border border-purple-200 dark:border-purple-800/50 space-y-2 animate-fade-in">
                <label className="text-[10px] font-black text-purple-900 dark:text-purple-200 uppercase tracking-widest flex justify-between">
                  <span>Quemar {KFS_BRAND.economy.currency} Disponibles (Máx 50%)</span>
                  <span>Límite: {Math.min(availableKPoints, maxOrderPointsAllowed)}</span>
                </label>
                <input 
                  type="range" 
                  min="0" 
                  max={Math.min(availableKPoints, maxOrderPointsAllowed)} 
                  step="10" 
                  value={effectiveKPointsToBurn} 
                  onChange={(e) => setKPointsToBurn(Math.min(parseInt(e.target.value) || 0, maxOrderPointsAllowed))}
                  className="w-full accent-purple-600"
                />
                <div className="flex justify-between text-xs font-bold text-purple-800 dark:text-purple-300">
                  <span>{effectiveKPointsToBurn} {KFS_BRAND.economy.currency}</span>
                  <span>Descuento: -${discountUSD.toFixed(2)}</span>
                </div>
              </div>
            )}
            
            <label className="flex items-center gap-3 p-4 border border-gray-200 dark:border-white/10 rounded-xl cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/60 transition-colors">
              <input type="checkbox" checked={applyIva} onChange={e => setApplyIva(e.target.checked)} className="w-5 h-5 text-violet-600 rounded focus:ring-violet-500 accent-violet-600" />
              <span className="font-bold text-slate-900 dark:text-white">Generar Factura Fiscal (IVA 16%)</span>
            </label>

            {applyIva && (
              <div className="bg-amber-50/50 dark:bg-amber-950/30 p-4 rounded-xl border border-amber-100 dark:border-amber-800/50 space-y-4 animate-fade-in">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[10px] font-black text-amber-900 dark:text-amber-300 uppercase tracking-widest block flex items-center gap-1.5">
                    <Shield size={12} className="text-amber-600 dark:text-amber-400" />
                    Datos Fiscales Obligatorios (SENIAT)
                  </label>
                  {customerRif && (
                    <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${validateRif(customerRif) ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                      {validateRif(customerRif) ? "✓ Formato RIF Válido" : "✗ Formato: V-12345678-9"}
                    </span>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 dark:text-slate-400 uppercase tracking-widest mb-1 block">RIF / Cédula</label>
                  <input required type="text" placeholder="Ej: V-12345678-9" value={customerRif} onChange={e => handleRifChange(e.target.value)} className="w-full bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-700/60 rounded-xl px-4 py-3 font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500" />
                </div>
              </div>
            )}

            {/* Campo de Código de Cupón */}
            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-white/10 space-y-2">
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block">Código de Cupón de Descuento</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Ej: DESC10" 
                  value={couponCode} 
                  onChange={e => {
                    setCouponCode(e.target.value);
                    if (!e.target.value) {
                      setAppliedCoupon(null);
                      setCouponError("");
                    }
                  }} 
                  className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 dark:text-white uppercase focus:outline-none placeholder:text-slate-400"
                />
                <button 
                  type="button" 
                  onClick={handleApplyCoupon}
                  className="bg-violet-600 hover:bg-violet-700 text-white font-black text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer border-none"
                >
                  Aplicar
                </button>
              </div>
              {appliedCoupon ? (
                <p className="text-[10px] font-black text-emerald-600">
                  ✓ Cupón "{appliedCoupon.code}" aplicado: -{appliedCoupon.discountType === "percentage" ? `${appliedCoupon.discountValue}%` : `$${appliedCoupon.discountValue}`}
                </p>
              ) : couponError ? (
                <p className="text-[10px] font-black text-rose-500">
                  ✗ {couponError}
                </p>
              ) : null}
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl border border-slate-200 dark:border-white/10 space-y-2">
              <div className="flex justify-between text-sm font-bold text-gray-600 dark:text-slate-300"><span>Subtotal:</span> <span>{formatUSD(price)}</span></div>
              {couponDiscountUSD > 0 && <div className="flex justify-between text-sm font-bold text-emerald-600 dark:text-emerald-400"><span>Descuento Cupón:</span> <span>-{formatUSD(couponDiscountUSD)}</span></div>}
              {applyIva && <div className="flex justify-between text-sm font-bold text-gray-600 dark:text-slate-300"><span>IVA (16%):</span> <span className="text-red-500 dark:text-red-400">+{formatUSD(iva)}</span></div>}
              {isForeign && <div className="flex justify-between text-sm font-bold text-gray-600 dark:text-slate-300"><span>IGTF (3%):</span> <span className="text-red-500 dark:text-red-400">+{formatUSD(igtf)}</span></div>}
              {kPointsToBurn > 0 && <div className="flex justify-between text-sm font-bold text-purple-600 dark:text-purple-300"><span>Descuento {KFS_BRAND.economy.currency}:</span> <span>-{formatUSD(discountUSD)}</span></div>}
              <div className="flex justify-between items-center text-lg font-black text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-white/10 mt-2">
                <span>Total a Pagar:</span> 
                <div className="text-right">
                  <span className="block">{formatUSD(total)}</span>
                  <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-bold block">Bs. {totalBs.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 -mx-6 -mb-6 sm:-mx-8 sm:-mb-8 p-3.5 sm:p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border-t border-slate-200 dark:border-white/10 flex flex-col sm:flex-row gap-2.5 z-30 shadow-[0_-10px_25px_rgba(0,0,0,0.1)]">
              <button 
                type="button" 
                onClick={onCancel} 
                className="w-full sm:w-1/3 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold text-slate-700 dark:text-slate-300 active:scale-95 transition-all cursor-pointer border-none text-xs"
              >
                Cancelar
              </button>
              <button 
                data-testid="checkout-confirm-btn"
                disabled={isProcessingPayment || (paymentMethod === 'split_currency' && ((parseFloat(splitAmount1) || 0) <= 0 || (parseFloat(splitAmount1) || 0) > total)) || (applyIva && !validateRif(customerRif))}
                onClick={handleConfirm} 
                className="w-full sm:w-2/3 py-3.5 rounded-xl font-black text-slate-950 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 shadow-lg shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer disabled:opacity-50 disabled:bg-gray-400 disabled:cursor-not-allowed border border-emerald-300 flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wide"
              >
                {isProcessingPayment ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="inline-block w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                    <span>Procesando cobro seguro...</span>
                  </span>
                ) : (
                  <>
                    <span>{isOnline ? "Enviar Pago a Revisión" : applyIva ? "Emitir Factura Fiscal" : "Cobrar " + formatUSD(total)}</span>
                    {!isOnline && <span className="text-[11px] font-mono font-black px-1.5 py-0.5 rounded bg-emerald-600/20 text-emerald-950 dark:text-emerald-900">Bs. {totalBs.toFixed(2)}</span>}
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </ModalPortal>
  );
};
