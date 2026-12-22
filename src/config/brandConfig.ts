/**
 * Kreatek Flow Systems (KFS) - Brand & Commercial Configuration
 * Este archivo centraliza la nomenclatura, contacto oficial y la Oferta Exclusiva ($30/mes Todo Incluido vs $20/mes Solo Digital).
 */
export const KFS_BRAND = {
  // Holding (La empresa)
  holding: "Kreatek",

  // Producto (El CGOS)
  productName: "Axis Nitro OS",
  productAcronym: "KFS",
  productCategory: "CGOS", // Commercial Growth Operating System

  domain: "axisnitro.store",
  baseUrl: "https://axisnitro.store",

  // Canal Oficial Único de Ventas y Soporte (Configurable por entorno)
  contact: {
    whatsappNumber: process.env.NEXT_PUBLIC_OFFICIAL_WHATSAPP || "584122521864",
    whatsappDisplay: "+58 412-2521864",
    supportEmail: "corporativo@kreatek.com",
  },

  // Oferta Exclusiva Oficial Unificada ($30/mes Todo Incluido · $20/mes Solo Digital)
  pricing: {
    fullMonthlyUSD: 30.0, // Todo el ecosistema (POS Físico + Tienda Web + Inventario + Delivery + Fidelización + Fiscal)
    digitalMonthlyUSD: 20.0, // Solo Digital (AXIS-ONLY: Tienda Digital / Fidelización Axis Points sin POS físico)
    founderSetupUSD: 30.0,
    promoSetupUSD: 20.0,
    founderMonthlyUSD: 30.0,
    corporateSetupUSD: 30.0,
    corporateMonthlyUSD: 30.0,
    baseFeePct: 0.05,
    gamifiedFeePct: 0.03,
    promoterFullShareUSD: 15.0, // 50% de membresía $30
    promoterDigitalShareUSD: 10.0, // 50% de membresía $20
    promoterSetupShareUSD: 15.0,
    promoterPromoSetupShareUSD: 10.0,
    promoterMonthlyShareUSD: 15.0,
    promoterRoyaltySharePct: 0.2,
  },

  // Módulos del Producto
  modules: {
    backend: "Axis OS",
    marketplace: "Nitro Market",
    logistics: "Nitro Squad",
    partner: "Kreatek Operator",
  },

  // Economía
  economy: {
    currency: "Axis Points",
    rewardCenter: "Centro de Recompensas Axis",
  },
};

export const getPlanMonthlyFeeUSD = (presetOrPlan?: string | null): number => {
  const normalized = (presetOrPlan || "").toUpperCase();
  if (
    normalized === "AXIS-ONLY" ||
    normalized === "DIGITAL" ||
    normalized === "DIGITAL_ONLY" ||
    normalized === "DIGITAL_20"
  ) {
    return KFS_BRAND.pricing.digitalMonthlyUSD;
  }
  return KFS_BRAND.pricing.fullMonthlyUSD;
};

export const getAppBaseUrl = (): string => {
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return KFS_BRAND.baseUrl;
};

export const getOfficialWhatsAppUrl = (message: string): string => {
  const cleanPhone = (KFS_BRAND.contact.whatsappNumber || "584122521864").replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
};
