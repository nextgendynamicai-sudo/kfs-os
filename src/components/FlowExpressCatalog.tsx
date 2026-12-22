import { KFS_BRAND } from "../config/brandConfig";
import React, { useState } from "react";
import { BookOpen, FileText, Award, Star, ShoppingCart, X, HelpCircle, Check, UserCheck, PenTool, Camera, MonitorPlay } from "lucide-react";
import { useMerchantFee } from "../hooks/useMerchantFee";
import { useWalletEngine } from "../hooks/useWalletEngine";

interface ProductItem {
  id: string;
  name: string;
  priceUSD: number;
  pointsPrice: number;
  icon: any;
  image?: string;
  description: string;
}

interface FlowExpressCatalogProps {
  currentUser: any;
  formatUSD: (val: number) => string;
}

export function FlowExpressCatalog({ currentUser, formatUSD }: FlowExpressCatalogProps) {
  const { processSplitPayment } = useMerchantFee();
  const { rechargeCustomerWallet, awardCashback } = useWalletEngine();

  const [showRechargeModal, setShowRechargeModal] = useState<boolean>(false);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [purchasedProducts, setPurchasedProducts] = useState<string[]>([]);

  const digitalProducts: ProductItem[] = [
    {
      id: "prod_dig_1",
      name: "Curso Express",
      priceUSD: 0.50,
      pointsPrice: 500,
      icon: BookOpen,
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800",
      description: "Aprende los fundamentos del float financiero y la liquidez prepagada en 15 minutos."
    },
    {
      id: "prod_dig_2",
      name: "Plantillas Legales SENIAT (B2B)",
      priceUSD: 5.00,
      pointsPrice: 5000,
      icon: FileText,
      image: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800",
      description: "Contratos de co-pago y formatos de facturación fiscal listos para imprimir y usar."
    },
    {
      id: "prod_dig_3",
      name: "Asesoría 1-a-1 Kreatek",
      priceUSD: 8.00,
      pointsPrice: 8000,
      icon: Award,
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=800",
      description: "Sesión estratégica remota con un asesor especializado en escalamiento y optimización de caja."
    },
    {
      id: "prod_dig_4",
      name: "Guía Estratégica de E-Commerce BCV",
      priceUSD: 10.00,
      pointsPrice: 10000,
      icon: Star,
      image: "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=800",
      description: "Manual práctico para optimizar tu catálogo en Nitro Market y maximizar tus ventas con tasa oficial BCV."
    },
    {
      id: "prod_dig_5",
      name: "Asesoría con CEO y Fundador",
      priceUSD: 30.00,
      pointsPrice: 30000,
      icon: UserCheck,
      image: "https://images.unsplash.com/photo-1556761175-4b46a572b786?auto=format&fit=crop&q=80&w=800",
      description: "Reunión ejecutiva para evaluar la visión, escalabilidad y oportunidades de tu negocio directamente con el CEO."
    },
    {
      id: "prod_dig_6",
      name: "20 Diseños para Marketing",
      priceUSD: 25.00,
      pointsPrice: 25000,
      icon: PenTool,
      image: "https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=800",
      description: "Paquete de 20 diseños gráficos premium adaptados a tu marca para redes sociales y campañas publicitarias."
    },
    {
      id: "prod_dig_7",
      name: "8 Reels Profesionales",
      priceUSD: 90.00,
      pointsPrice: 90000,
      icon: Camera,
      image: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=800",
      description: "Creación, edición y montaje de 8 Reels/TikToks dinámicos enfocados en conversión y viralidad."
    },
    {
      id: "prod_dig_8",
      name: "5 Pautas Publicitarias (Grabación y Edición)",
      priceUSD: 300.00,
      pointsPrice: 300000,
      icon: MonitorPlay,
      image: "https://images.unsplash.com/photo-1601506521937-0121a7fc2a6b?auto=format&fit=crop&q=80&w=800",
      description: "Producción completa de 5 pautas publicitarias de alto impacto con equipo profesional (grabación y edición incluidas)."
    }
  ];

  const handlePurchase = (product: ProductItem) => {
    if (!currentUser) {
      window.location.href = '/?role=registerCustomer';
      return;
    }

    const userKP = currentUser.k_points_balance || 0;
    const userReal = currentUser.real_balance || 0;

    const pointsUSDValue = userKP / 1000;
    const totalUserBalanceUSD = userReal + pointsUSDValue;

    if (totalUserBalanceUSD < product.priceUSD) {
      setSelectedProduct(product);
      setShowRechargeModal(true);
      return;
    }

    const pointsToUse = Math.min(userKP, product.pointsPrice);
    const usdEquivalentUsed = pointsToUse / 1000;
    const realUSDNeeded = Math.max(0, product.priceUSD - usdEquivalentUsed);

    const tx = processSplitPayment("kfs-express", currentUser.phone, product.priceUSD, pointsToUse);

    if (tx) {
      if (realUSDNeeded > 0) {
        awardCashback(currentUser.phone, realUSDNeeded);
      }
      setPurchasedProducts((prev) => [...prev, product.id]);
    }
  };

  const handleModalRecharge = (amount: number) => {
    if (!currentUser) return;
    rechargeCustomerWallet(currentUser.phone, amount, currentUser.referred_by_promoter_id);
    setShowRechargeModal(false);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-sm rounded-[2.5rem] p-6 md:p-8 space-y-6 transition-colors">
      <div>
        <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
          <ShoppingCart size={24} className="text-violet-600 dark:text-violet-400" /> Catálogo Digital {KFS_BRAND.modules.marketplace}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Vitrina de servicios oficiales {KFS_BRAND.productAcronym}. Canjea tus {KFS_BRAND.economy.currency} acumulados o usa Pago Híbrido.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {digitalProducts.map((p) => {
          const Icon = p.icon;
          const isOwned = purchasedProducts.includes(p.id);

          return (
            <div
              key={p.id}
              className="bg-slate-50/70 dark:bg-slate-950/60 border border-slate-200/80 dark:border-white/10 shadow-sm hover:shadow-xl hover:border-violet-300 dark:hover:border-violet-500/40 rounded-3xl overflow-hidden flex flex-col justify-between transition-all group"
            >
              <div>
                {p.image && (
                  <div className="h-40 w-full relative overflow-hidden bg-slate-200 dark:bg-slate-800">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    <div className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-violet-600 dark:text-violet-300 flex items-center justify-center shadow-lg border border-white/60 dark:border-white/10">
                      <Icon size={20} />
                    </div>
                  </div>
                )}
                <div className="p-6 space-y-3">
                  <h4 className="font-black text-slate-900 dark:text-white text-lg group-hover:text-violet-600 dark:group-hover:text-violet-300 transition-colors leading-tight">
                    {p.name}
                  </h4>
                  <p className="text-[11px] text-violet-800 dark:text-violet-200 font-bold uppercase tracking-wider bg-violet-100 dark:bg-violet-500/20 px-3 py-1 rounded-full inline-block border border-violet-200/60 dark:border-violet-500/30">
                    {p.pointsPrice.toLocaleString()} Axis Points / {formatUSD(p.priceUSD)}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mt-2 line-clamp-3">
                    {p.description}
                  </p>
                </div>
              </div>

              <div className="p-6 pt-0 mt-auto">
                {isOwned ? (
                  <div className="w-full bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 font-black text-xs py-3.5 rounded-2xl flex items-center justify-center gap-2">
                    <Check size={16} /> Adquirido / Desbloqueado
                  </div>
                ) : (
                  <button
                    onClick={() => handlePurchase(p)}
                    className="w-full bg-violet-600 text-white font-black text-xs py-3.5 rounded-2xl hover:bg-violet-700 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-violet-600/25 border-none"
                  >
                    Adquirir con Pago Híbrido
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recharge Required Modal */}
      {showRechargeModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center bg-slate-950/70 backdrop-blur-md px-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-[2.5rem] p-8 max-w-md w-full text-slate-900 dark:text-white shadow-2xl relative animate-fade-in space-y-6">
            <button
              onClick={() => setShowRechargeModal(false)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-red-500 transition-colors cursor-pointer bg-slate-100 dark:bg-slate-800 rounded-full border-none"
            >
              <X size={20} />
            </button>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-red-100 dark:bg-red-500/15 rounded-full flex items-center justify-center mx-auto text-red-500">
                <HelpCircle size={36} />
              </div>
              <h4 className="text-2xl font-black text-slate-900 dark:text-white">Saldo Insuficiente</h4>
              <p className="text-sm text-slate-500 dark:text-slate-300 leading-relaxed">
                Tu saldo consolidado ({KFS_BRAND.economy.currency} + Saldo Real) es insuficiente para adquirir <strong className="text-violet-600 dark:text-violet-300">{selectedProduct?.name}</strong>.
              </p>
              <div className="bg-slate-50 dark:bg-slate-800 rounded-2xl p-4 flex justify-between items-center text-sm font-bold border border-slate-200 dark:border-white/10">
                <span className="text-slate-500 dark:text-slate-300">Monto Requerido:</span>
                <span className="text-violet-600 dark:text-violet-300 text-lg font-black">
                  {selectedProduct ? formatUSD(selectedProduct.priceUSD) : ""}
                </span>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-white/10">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest text-center">
                Recarga Express ahora (Recibe Bono Axis Points)
              </p>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => handleModalRecharge(5)}
                  className="bg-slate-50 dark:bg-slate-800 text-violet-600 dark:text-violet-300 hover:bg-violet-600 hover:text-white rounded-2xl py-3 px-2 text-center transition-all cursor-pointer font-black text-sm border border-slate-200 dark:border-white/10"
                >
                  $5 <br /><span className="text-[10px] font-bold opacity-80 block mt-1">+2K Axis Pts</span>
                </button>
                <button
                  onClick={() => handleModalRecharge(10)}
                  className="bg-slate-50 dark:bg-slate-800 text-violet-600 dark:text-violet-300 hover:bg-violet-600 hover:text-white rounded-2xl py-3 px-2 text-center transition-all cursor-pointer font-black text-sm border border-slate-200 dark:border-white/10"
                >
                  $10 <br /><span className="text-[10px] font-bold opacity-80 block mt-1">+5K Axis Pts</span>
                </button>
                <button
                  onClick={() => handleModalRecharge(20)}
                  className="bg-slate-50 dark:bg-slate-800 text-violet-600 dark:text-violet-300 hover:bg-violet-600 hover:text-white rounded-2xl py-3 px-2 text-center transition-all cursor-pointer font-black text-sm border border-slate-200 dark:border-white/10"
                >
                  $20 <br /><span className="text-[10px] font-bold opacity-80 block mt-1">+12K Axis Pts</span>
                </button>
              </div>
            </div>

            <div className="text-center pt-2">
              <button
                onClick={() => setShowRechargeModal(false)}
                className="text-sm font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer bg-transparent border-none"
              >
                Cancelar y regresar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
