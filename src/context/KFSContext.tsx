"use client";

import { KFS_BRAND } from "../config/brandConfig";
import React, { createContext, useContext, useState, useEffect, useRef, useMemo, useCallback } from "react";
import { supabase, isSupabaseConfigured, uploadAsset } from "./supabase";
import { playScannerBeep, speakText, getStoreCoords, getCustomerCoords, playSyncChime, announcePaymentVoice, calculateDeliveryFeeUSD, calculateHaversineDistanceKm } from "../lib/utils";
import { useUI } from "./UIContext";
import { getIndexedDBValue, setIndexedDBValue } from "../lib/indexedDB";
import { 
  syncToRelational, 
  syncSingleTransaction, 
  syncSingleClient, 
  syncSingleCustomer, 
  syncSingleProduct,
  syncSinglePromotora,
  syncSingleRider,
  syncSingleExpense,
  syncSingleVale,
  syncSingleZReport,
  forceDirectCloudSync,
  fetchUserRelationalState,
  stripDemoFromDatabase
} from "../lib/supabaseSync";
import { applyDemurrageToCustomers } from "../lib/demurrageEngine";
import { isS25UltraOfflineMode } from "../lib/deviceMode";
import { processOfflineQueue } from "../lib/offlineSync";

import { VENEZUELAN_PRODUCTS_CATALOG } from "../config/products";

import { MOCK_BCV_RATES } from "../config/rates";

import { initialDB, CURRENT_WIPE_VERSION } from "../config/initialDB";
import {
  DEMO_COMMERCE_ID,
  DEMO_CATALOG_VERSION,
  DEMO_COMMERCE_CLIENT,
  DEMO_COMMERCE_PRODUCTS,
  DEMO_COMMERCE_VENDEDORES,
  DEMO_COMMERCE_VALES,
  DEMO_COMMERCE_RIDERS,
  DEMO_COMMERCE_TRANSACTIONS,
  DEMO_COMMERCE_ORDERS,
  DEMO_COMMERCE_CUSTOMERS,
  DEMO_COMMERCE_ZREPORT,
  DEMO_COMMERCE_BLIND_AUDIT,
  DEMO_COMMERCE_COUPONS,
  DEMO_COMMERCE_EXPENSES
} from "../config/demoCommerceDB";

import { Tenant, TenantBranding, TenantSettings } from "../types/tenant";
import { CommerceSubscription } from "../types/core";
export type { CommerceSubscription };
import { 
  clientToTenant, 
  getDefaultTenant, 
  resolveTenant, 
  filterProductsByTenant, 
  filterTransactionsByTenant, 
  filterValesByTenant, 
  filterVendedoresByTenant, 
  filterPOSTerminalsByTenant 
} from "../lib/tenantManager";

interface KFSContextType {
  isClient: boolean;
  isBooting: boolean;
  view: string;
  setView: (view: string) => void;
  currentUser: any;
  setCurrentUser: (user: any) => void;
  updateUserAvatar: (userId: string, role: string, avatarBase64: string) => Promise<void>;
  toast: { show: boolean; message: string; type: string; action?: { label: string; onClick: () => void } };
  showToast: (message: string, type?: "success" | "error" | "info" | "warning", action?: { label: string; onClick: () => void }) => void;
  rates: typeof MOCK_BCV_RATES;
  updateBcvRates: (usd: number, eur: number) => void;
  db: typeof initialDB;
  setDb: React.Dispatch<React.SetStateAction<typeof initialDB>>;
  createRewardTask: (taskData: any) => Promise<void>;
  updateRewardTask: (taskId: string, updates: any) => Promise<void>;
  deleteRewardTask: (taskId: string) => Promise<void>;
  toggleRewardTaskStatus: (taskId: string) => Promise<void>;
  submitRewardTaskProof: (taskId: string, proofData: any) => Promise<void>;
  approveRewardSubmission: (submissionId: string, reviewerId?: string) => Promise<void>;
  rejectRewardSubmission: (submissionId: string, reason: string, reviewerId?: string) => Promise<void>;
  forceCloudSync: () => Promise<void>;
  formatUSD: (val: number) => string;
  formatEUR: (val: number) => string;
  handleLogin: (role: string, password: string, email?: string | null) => Promise<boolean>;
  logout: () => void;
  registerClient: (clientData: any, promotoraId: string, kfsFeePercentage: number) => void;
  registerFreeUser: (clientData: any, promotoraId: string) => Promise<any>;
  registerCommerceWithOffer: (clientData: any, offerType: "demo" | "pionero") => Promise<any>;
  upgradeToPremium: (clientId: string, promotoraId: string) => Promise<void>;
  registerPromotora: (promoData: any) => void;
  registerVendedor: (vendedorData: any) => void;
  approvePromotora: (id: string) => void;
  rejectPromotora: (id: string) => void;
  settlePromotoraEarnings: (promotoraId: string) => void;
  addProduct: (productData: any) => void;
  editProduct?: (productId: string, updatedFields: any) => void;
  addExpense: (expenseData: any) => void;
  processPurchase: (product: any, paymentMethod?: string, applyIva?: boolean, customerPhone?: string) => any;
  submitOnlineOrder: (product: any, paymentMethod: string, applyIva: boolean, paymentReference: string, customerPhone?: string, customerName?: string, customerRif?: string, paymentScreenshot?: string) => void;
  approveOrder: (orderId: string) => void;
  rejectOrder: (orderId: string) => void;
  dispatchOrder: (txId: string) => void;
  generateZReport: (vendedorId: string, clientId: string) => void;
  processBlindCashCount: (auditData: any) => any;
  originalUser: any;
  impersonateClient: (client: any) => void;
  stopImpersonating: () => void;
  networkState: "online" | "mesh" | "offline" | "syncing";
  setNetworkState: (state: "online" | "mesh" | "offline" | "syncing") => void;
  smsConciliator: (smsText: string) => { matched: boolean; order?: any; bank?: string; amount?: number; reference?: string; phone?: string; error?: string };
  registerCrmExpress: (idCard: string, name: string, surname: string, phone?: string) => void;
  ghostTrapLocked: boolean;
  setGhostTrapLocked: (locked: boolean) => void;
  createVale: (valeData: any) => void;
  payVale: (valeId: string, amount: number) => void;
  registerPosTerminal: (posData: any) => void;
  deletePosTerminal: (posId: string) => void;
  queryGlobalBarcode: (barcode: string) => Promise<any>;
  toggleLoyaltyProgram: (clientId: string, isActive: boolean) => void;
  triggerGhostTrap: (vendedorId: string, amount: number, method: string) => void;
  updateStoreSettings: (clientId: string, settings: any) => void;
  updatePaymentMethods: (clientId: string, methods: any) => void;
  toggleProductFeatured: (productId: string, isFeatured: boolean) => void;
  sendNotification: (audience: string, title: string, message: string, imageUrl?: string, destType?: string, destVal?: string) => void;
  assignPromotoraToClient: (clientId: string, promotoraId: string) => void;
  addGlobalProduct: (product: any) => void;
  paySubscription: (clientId: string, reference: string) => void;
  approveSubscription: (clientId: string) => void;
  requestSubscriptionCancellation: (clientId: string, reason?: string) => void;
  finishOnboarding: (clientId: string, kycDocBase64?: string) => void;
  hashPassword: (password: string) => Promise<string>;
  logAction: (actor: string, action: string, details: string) => void;
  createTicket: (clientId: string, subject: string, description: string) => void;
  replyTicket: (ticketId: string, author: string, message: string) => void;
  closeTicket: (ticketId: string) => void;
  fundWallet: (clientId: string, amountUSD: number) => void;
  transferKFSPoints: (userId: string, collectionName: string, amount: number) => void;
  fundCustomerWallet: (customerId: string, amountUSD: number, gateway: string) => void;
  requestTopUp: (userId: string, userType: 'client' | 'customer', amountUSD: number, paymentReference: string, screenshotBase64: string) => void;
  validateTopUp: (topupId: string, status: 'approved' | 'rejected', approverId: string) => void;
  processMonthlyBilling: (clientId: string) => void;
  convertAsset: (customerId: string, fromType: 'real_balance' | 'k_point_cash_balance', amount: number) => void;
  claimFlowMaster: (customerId: string) => void;
  trimLocalDatabase: () => void;
  registerCustomer: (phone: string, password: string, name: string, referralCode?: string) => void;
  blockClient: (clientId: string) => void;
  releaseClient: (clientId: string) => void;
  deleteClient: (clientId: string) => void;
  deleteCustomer: (customerId: string) => void;
  deletePromotora: (promotoraId: string) => void;
  deleteVendedor: (vendedorId: string) => void;
  deleteRider: (riderId: string) => void;
  registerCandidate: (candidateData: any, customerId: string) => void;
  unlockCandidateContact: (candidateId: string, clientId: string, reference: string, screenshot?: string) => void;
  approveUnlock: (unlockId: string) => void;
  rejectUnlock: (unlockId: string) => void;
  approveCandidateRegistration: (candidateId: string) => void;
  rejectCandidateRegistration: (candidateId: string) => void;
  hireCandidate: (candidateId: string, clientId: string) => void;
  releaseCandidate: (candidateId: string, clientId: string, reviewData?: { rating: number; comment: string }) => void;
  toggleCandidateBacking: (candidateId: string) => void;
  markNotificationsAsRead: (candidateId: string) => void;
  updateCvBuilderOption: (candidateId: string, useBuilder: boolean) => void;
  registerRider: (riderData: any) => void;
  approveRider: (riderId: string) => void;
  rejectRider: (riderId: string) => void;
  assignRiderToBusiness: (riderId: string, clientId: string) => void;
  removeRiderFromBusiness: (riderId: string, clientId: string) => void;
  assignDeliveryToOrder: (txId: string, clientId: string) => void;
  updateRiderPagoMovil: (riderId: string, pagoMovil: any) => void;
  confirmDelivery: (txId: string) => void;
  rateRider: (txId: string, stars: number, comment?: string) => void;
  updateRiderGPS: (riderId: string, lat: number, lng: number) => void;
  toggleBusinessOpen: (clientId: string) => void;
  updateBusinessConfig: (clientId: string, config: any) => void;
  requestNotificationPermission: () => Promise<boolean>;
  processPayroll: (vendedorId: string, baseSalaryUSD: number) => void;
  requestPayout: (amountUSD: number, bankDetails: string) => Promise<any>;
  riderCheckIn: (riderId: string) => void;
  riderCheckOut: (riderId: string) => void;
  markAsPickedUp: (txId: string) => void;
  createCoupon: (couponData: any) => void;
  deleteCoupon: (couponId: string) => void;
  toggleCouponActive: (couponId: string) => void;
  logFiscalAction: (clientId: string, cashierId: string, cashierName: string, command: string, details: string) => void;
  loadDemoCommerce: (targetPersona?: "dueño" | "vendedor" | "rider" | "customer") => void;
  resetDemoCommerceData: () => void;
  // Multi-Tenant Hub Core
  allTenants: Tenant[];
  activeTenant: Tenant;
  activeTenantId: string | null;
  switchTenant: (tenantIdOrSlug: string) => void;
  tenantProducts: any[];
  tenantTransactions: any[];
  tenantVales: any[];
  tenantVendedores: any[];
  tenantPOSTerminals: any[];
  resolveTenantInfo: (identifier: string) => Tenant | null;
}

const upgradeToNewBaseline = (oldDb: any, baselineDb: any) => {
  if (!oldDb) return baselineDb;

  const deletedKeys = new Set(oldDb.kreatekCore?.deletedKeys || []);
  const mergeAdditive = (oldArr: any[], baseArr: any[]) => {
    const map = new Map();
    const getItemKey = (item: any) => {
      if (!item) return null;
      return item.id || item.timestamp || item.barcode || (typeof item === "object" ? JSON.stringify(item) : String(item));
    };

    // 1. Agregar defaults de fábrica que no hayan sido eliminados explícitamente por el usuario
    (baseArr || []).forEach(item => {
      const key = getItemKey(item);
      if (key && !deletedKeys.has(key) && !(item.id && deletedKeys.has(item.id))) {
        map.set(key, item);
      }
    });
    // 2. Sobrescribir/Mantener con los datos persistidos de usuarios
    (oldArr || []).forEach(item => {
      const key = getItemKey(item);
      if (key && !deletedKeys.has(key) && !(item.id && deletedKeys.has(item.id))) {
        map.set(key, item);
      }
    });
    return Array.from(map.values());
  };

  return {
    ...baselineDb,
    kreatekCore: {
      ...(baselineDb.kreatekCore || {}),
      ...(oldDb.kreatekCore || {}),
      wipeVersion: CURRENT_WIPE_VERSION
    },
    orders: mergeAdditive(oldDb.orders, baselineDb.orders),
    transactions: mergeAdditive(oldDb.transactions, baselineDb.transactions),
    auditLogs: mergeAdditive(oldDb.auditLogs, baselineDb.auditLogs),
    supportTickets: mergeAdditive(oldDb.supportTickets, baselineDb.supportTickets),
    products: mergeAdditive(oldDb.products, baselineDb.products),
    clients: mergeAdditive(oldDb.clients, baselineDb.clients),
    promotoras: mergeAdditive(oldDb.promotoras, baselineDb.promotoras),
    vendedores: mergeAdditive(oldDb.vendedores, baselineDb.vendedores),
    customers: mergeAdditive(oldDb.customers, baselineDb.customers),
    riders: mergeAdditive(oldDb.riders, baselineDb.riders),
    expenses: mergeAdditive(oldDb.expenses, baselineDb.expenses),
    posTerminals: mergeAdditive(oldDb.posTerminals, baselineDb.posTerminals),
    zReports: mergeAdditive(oldDb.zReports, baselineDb.zReports),
    blindAudits: mergeAdditive(oldDb.blindAudits, baselineDb.blindAudits),
    vales: mergeAdditive(oldDb.vales, baselineDb.vales),
    candidates: mergeAdditive(oldDb.candidates, baselineDb.candidates),
    unlockedContacts: mergeAdditive(oldDb.unlockedContacts, baselineDb.unlockedContacts),
    coupons: mergeAdditive(oldDb.coupons, baselineDb.coupons),
    rewardTasks: mergeAdditive(oldDb.rewardTasks || [], baselineDb.rewardTasks || []),
    rewardSubmissions: mergeAdditive(oldDb.rewardSubmissions || [], baselineDb.rewardSubmissions || []),
    kfsNetworkLedger: mergeAdditive(oldDb.kfsNetworkLedger, baselineDb.kfsNetworkLedger),
    topups: mergeAdditive(oldDb.topups, baselineDb.topups),
    fiscalLogs: mergeAdditive(oldDb.fiscalLogs, baselineDb.fiscalLogs),
    crm: mergeAdditive(oldDb.crm, baselineDb.crm),
    notifications: mergeAdditive(oldDb.notifications, baselineDb.notifications)
  };
};

const mergeIncomingDb = (localDb: any, remoteDb: any, currentUser: any) => {
  if (!remoteDb) return localDb;
  if (!localDb) return remoteDb;
  
  const mergedDb = { ...localDb };
  
  const mergeArrayIncoming = (
    localArr: any[], 
    remoteArr: any[], 
    checkAuthority?: (item: any) => boolean
  ) => {
    const map = new Map();
    // Start with remote state as base
    (remoteArr || []).forEach(i => {
      const key = i.id || i.barcode || JSON.stringify(i);
      map.set(key, i);
    });
    // Overlay local state items
    const localKeys = new Set();
    (localArr || []).forEach(i => {
      const key = i.id || i.barcode || JSON.stringify(i);
      localKeys.add(key);
      const existing = map.get(key);
      const isNew = !existing;
      const isAuthority = checkAuthority ? checkAuthority(i) : true;
      
      if (isNew || isAuthority) {
        map.set(key, i);
      }
    });
    // Deletions are securely handled by deletedKeys at the end of the merge process.
    return Array.from(map.values());
  };

  // 1. Clients
  const mergeClientsIncoming = (localClients: any[], remoteClients: any[]) => {
    const map = new Map();
    (remoteClients || []).forEach(c => map.set(c.id, c));
    const localKeys = new Set();
    (localClients || []).forEach(c => {
      localKeys.add(c.id);
      const existing = map.get(c.id);
      const isNew = !existing;
      const isAuthority = currentUser && (
        currentUser.role === "core" ||
        (currentUser.role === "dueño" && c.id === currentUser.id) ||
        (currentUser.role === "vendedor" && c.id === currentUser.clientId) ||
        (currentUser.role === "promotora" && c.promotoraId === currentUser.id)
      );
      if (isNew || isAuthority) {
        if (existing) {
          map.set(c.id, {
            ...existing,
            ...c,
            storeSettings: {
              ...(existing.storeSettings || {}),
              ...(c.storeSettings || {})
            }
          });
        } else {
          map.set(c.id, c);
        }
      }
    });
    // Deletions are securely handled by deletedKeys at the end of the merge process.
    return Array.from(map.values());
  };

  // 2. Products
  const mergeProductsIncoming = (localProducts: any[], remoteProducts: any[]) => {
    const map = new Map();
    (remoteProducts || []).forEach(p => map.set(p.id, p));
    const localKeys = new Set();
    (localProducts || []).forEach(p => {
      localKeys.add(p.id);
      const existing = map.get(p.id);
      const isNew = !existing;
      const isAuthority = currentUser && (
        currentUser.role === "core" ||
        (currentUser.role === "dueño" && p.clientId === currentUser.id) ||
        (currentUser.role === "vendedor" && p.clientId === currentUser.clientId)
      );
      if (isNew || isAuthority) {
        map.set(p.id, p);
      }
    });
    // Deletions are securely handled by deletedKeys at the end of the merge process.
    return Array.from(map.values());
  };

  // 3. Promotoras
  const checkPromotoraAuthority = (p: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      (currentUser.role === "promotora" && p.id === currentUser.id)
    ));
  };

  // 4. Riders
  const checkRiderAuthority = (r: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      (currentUser.role === "rider" && r.id === currentUser.id) ||
      (currentUser.role === "dueño" && r.assignedClientId === currentUser.id)
    ));
  };

  // 5. Vendedores
  const checkVendedorAuthority = (v: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      (currentUser.role === "dueño" && v.clientId === currentUser.id) ||
      (currentUser.role === "vendedor" && v.id === currentUser.id)
    ));
  };

  // 6. Customers
  const checkCustomerAuthority = (c: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      (currentUser.role === "customer" && (c.id === currentUser.id || c.phone === currentUser.phone))
    ));
  };

  // 7. Orders
  const checkOrderAuthority = (o: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      (currentUser.role === "dueño" && o.clientId === currentUser.id) ||
      (currentUser.role === "vendedor" && o.clientId === currentUser.clientId) ||
      (currentUser.role === "rider" && o.riderId === currentUser.id) ||
      (currentUser.role === "customer" && o.customerPhone === currentUser.phone)
    ));
  };

  // 8. Support Tickets
  const checkTicketAuthority = (t: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      (currentUser.role === "dueño" && t.clientId === currentUser.id) ||
      (currentUser.role === "vendedor" && t.clientId === currentUser.clientId)
    ));
  };

  // 9. Expenses
  const checkExpenseAuthority = (e: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      (currentUser.role === "dueño" && e.clientId === currentUser.id) ||
      (currentUser.role === "vendedor" && e.clientId === currentUser.clientId)
    ));
  };

  // 10. POS Terminals
  const checkPosAuthority = (pt: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      (currentUser.role === "dueño" && pt.clientId === currentUser.id)
    ));
  };

  // 11. Z Reports
  const checkZReportAuthority = (z: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      (currentUser.role === "dueño" && z.clientId === currentUser.id) ||
      (currentUser.role === "vendedor" && z.clientId === currentUser.clientId)
    ));
  };

  // 12. Vales
  const checkValeAuthority = (v: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      (currentUser.role === "dueño" && v.clientId === currentUser.id) ||
      (currentUser.role === "vendedor" && v.clientId === currentUser.clientId)
    ));
  };

  // 13. Candidates
  const checkCandidateAuthority = (c: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      currentUser.role === "dueño" ||
      (currentUser.role === "customer" && (c.id === currentUser.id || c.phone === currentUser.phone))
    ));
  };

  // 14. Unlocked Contacts
  const checkUnlockAuthority = (u: any) => {
    return !!(currentUser && (
      currentUser.role === "core" ||
      (currentUser.role === "dueño" && u.clientId === currentUser.id)
    ));
  };

  mergedDb.orders = mergeArrayIncoming(localDb.orders, remoteDb.orders, checkOrderAuthority);
  mergedDb.transactions = mergeArrayIncoming(localDb.transactions, remoteDb.transactions, checkOrderAuthority);
  mergedDb.auditLogs = mergeArrayIncoming(localDb.auditLogs, remoteDb.auditLogs);
  mergedDb.supportTickets = mergeArrayIncoming(localDb.supportTickets, remoteDb.supportTickets, checkTicketAuthority);
  mergedDb.products = mergeProductsIncoming(localDb.products, remoteDb.products);
  mergedDb.clients = mergeClientsIncoming(localDb.clients, remoteDb.clients);
  mergedDb.promotoras = mergeArrayIncoming(localDb.promotoras, remoteDb.promotoras, checkPromotoraAuthority);
  mergedDb.vendedores = mergeArrayIncoming(localDb.vendedores, remoteDb.vendedores, checkVendedorAuthority);
  mergedDb.customers = mergeArrayIncoming(localDb.customers, remoteDb.customers, checkCustomerAuthority);
  mergedDb.riders = mergeArrayIncoming(localDb.riders, remoteDb.riders, checkRiderAuthority);
  mergedDb.expenses = mergeArrayIncoming(localDb.expenses, remoteDb.expenses, checkExpenseAuthority);
  mergedDb.posTerminals = mergeArrayIncoming(localDb.posTerminals, remoteDb.posTerminals, checkPosAuthority);
  mergedDb.zReports = mergeArrayIncoming(localDb.zReports, remoteDb.zReports, checkZReportAuthority);
  mergedDb.blindAudits = mergeArrayIncoming(localDb.blindAudits || [], remoteDb.blindAudits || []);
  mergedDb.vales = mergeArrayIncoming(localDb.vales, remoteDb.vales, checkValeAuthority);
  mergedDb.candidates = mergeArrayIncoming(localDb.candidates, remoteDb.candidates, checkCandidateAuthority);
  mergedDb.unlockedContacts = mergeArrayIncoming(localDb.unlockedContacts, remoteDb.unlockedContacts, checkUnlockAuthority);
  mergedDb.coupons = mergeArrayIncoming(localDb.coupons || [], remoteDb.coupons || []);
  mergedDb.rewardTasks = mergeArrayIncoming(localDb.rewardTasks || [], remoteDb.rewardTasks || []);
  mergedDb.rewardSubmissions = mergeArrayIncoming(localDb.rewardSubmissions || [], remoteDb.rewardSubmissions || []);
  
  // merge kreatekCore with max-value safety
  const localCore = localDb.kreatekCore || {};
  const remoteCore = remoteDb.kreatekCore || {};
  
  const deletedKeys = new Set([
    ...(localCore.deletedKeys || []),
    ...(remoteCore.deletedKeys || [])
  ]);

  mergedDb.kreatekCore = {
    totalTransactions: Math.max(localCore.totalTransactions || 0, remoteCore.totalTransactions || 0),
    earningsEUR: Math.max(localCore.earningsEUR || 0, remoteCore.earningsEUR || 0),
    netEarningsEUR: Math.max(localCore.netEarningsEUR || 0, remoteCore.netEarningsEUR || 0),
    adBudgetEUR: Math.max(localCore.adBudgetEUR || 0, remoteCore.adBudgetEUR || 0),
    avatar: localCore.avatar || remoteCore.avatar,
    wipeVersion: localCore.wipeVersion || remoteCore.wipeVersion || CURRENT_WIPE_VERSION,
    deletedKeys: Array.from(deletedKeys),
    team: (() => {
      const merged: any[] = [];
      const names = new Set();
      for (const m of [...(localCore.team || []), ...(remoteCore.team || [])]) {
        if (m && m.name && !names.has(m.name.toLowerCase())) {
          names.add(m.name.toLowerCase());
          merged.push(m);
        }
      }
      return merged;
    })()
  };

  if (deletedKeys.size > 0) {
    mergedDb.clients = mergedDb.clients?.filter((c: any) => !deletedKeys.has(c.id));
    mergedDb.products = mergedDb.products?.filter((p: any) => !deletedKeys.has(p.clientId) && !deletedKeys.has(p.id));
    mergedDb.vendedores = mergedDb.vendedores?.filter((v: any) => !deletedKeys.has(v.clientId) && !deletedKeys.has(v.id));
    mergedDb.posTerminals = mergedDb.posTerminals?.filter((pt: any) => !deletedKeys.has(pt.clientId) && !deletedKeys.has(pt.id));
    mergedDb.transactions = mergedDb.transactions?.filter((tx: any) => !deletedKeys.has(tx.clientId) && !deletedKeys.has(tx.id));
    mergedDb.orders = mergedDb.orders?.filter((o: any) => !deletedKeys.has(o.clientId) && !deletedKeys.has(o.id));
    mergedDb.supportTickets = mergedDb.supportTickets?.filter((t: any) => !deletedKeys.has(t.clientId) && !deletedKeys.has(t.id));
    mergedDb.expenses = mergedDb.expenses?.filter((e: any) => !deletedKeys.has(e.clientId) && !deletedKeys.has(e.id));
    mergedDb.zReports = mergedDb.zReports?.filter((z: any) => !deletedKeys.has(z.clientId) && !deletedKeys.has(z.id));
    mergedDb.vales = mergedDb.vales?.filter((v: any) => !deletedKeys.has(v.clientId) && !deletedKeys.has(v.id));
    mergedDb.unlockedContacts = mergedDb.unlockedContacts?.filter((u: any) => !deletedKeys.has(u.clientId) && !deletedKeys.has(u.id));
    mergedDb.riders = mergedDb.riders?.filter((r: any) => !deletedKeys.has(r.id));
    mergedDb.candidates = mergedDb.candidates?.filter((c: any) => !deletedKeys.has(c.id));
    mergedDb.promotoras = mergedDb.promotoras?.filter((p: any) => !deletedKeys.has(p.id));
    mergedDb.coupons = (mergedDb.coupons || [])?.filter((c: any) => !deletedKeys.has(c.clientId) && !deletedKeys.has(c.id));
  }

  return mergedDb;
};

const safeTriggerVersionReload = (remoteVersion: number): boolean => {
  if (typeof window === "undefined") return false;
  try {
    const lastAttemptedVersion = sessionStorage.getItem("kfs_reload_attempted_version");
    const lastReloadTimestamp = parseInt(sessionStorage.getItem("kfs_reload_attempted_at") || "0", 10);
    const now = Date.now();
    if (lastAttemptedVersion === String(remoteVersion) && (now - lastReloadTimestamp) < 60000) {
      console.warn(`[KFS Version Guard] Recarga para versión remota ${remoteVersion} ya ejecutada recientemente. Evitando bucle infinito.`);
      return false;
    }
    sessionStorage.setItem("kfs_reload_attempted_version", String(remoteVersion));
    sessionStorage.setItem("kfs_reload_attempted_at", String(now));
    console.log(`[KFS Version Guard] Versión remota más reciente detectada (${remoteVersion} > ${CURRENT_WIPE_VERSION}). Recargando para actualizar bundle...`);
    window.location.reload();
    return true;
  } catch (e) {
    console.warn("[KFS Version Guard] Error accediendo a sessionStorage para reload guard", e);
    return false;
  }
};

const KFSContext = createContext<KFSContextType | undefined>(undefined);

export function KFSProvider({ children }: { children: React.ReactNode }) {
  const [isClient, setIsClient] = useState(false);
  const [isBooting, setIsBooting] = useState(true);
  const [dbError, setDbError] = useState<Error | null>(null);

  if (dbError) {
    throw dbError; // Caught by ErrorBoundary
  }
  const { view, setView, toast, showToast, networkState, setNetworkState, ghostTrapLocked, setGhostTrapLocked } = useUI();

  const [currentUser, setCurrentUser] = useState<any>(null);
  const currentUserRef = useRef(currentUser);
  const hasRestoredRef = useRef(false);
  const isOfflineSafeFallbackRef = useRef(false);
  useEffect(() => {
    currentUserRef.current = currentUser;
    if (!hasRestoredRef.current) return;
    if (currentUser) {
      localStorage.setItem("kfs_os_current_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("kfs_os_current_user");
    }
  }, [currentUser]);
  const [originalUser, setOriginalUser] = useState<any>(null);


  const impersonateClient = (client: any) => {
    setOriginalUser(currentUser);
    const impersonated = { ...client, role: "dueño", isImpersonated: true };
    setCurrentUser(impersonated);
    setView("client");
    showToast(`Impersonando comercio: ${client.company}`, "success");
  };

  const stopImpersonating = () => {
    if (originalUser) {
      setCurrentUser(originalUser);
      setOriginalUser(null);
      setView("core");
      showToast("Retornando a panel Core de Arquitecto", "success");
    }
  };
  const [rates, setRates] = useState(MOCK_BCV_RATES);
  const updateBcvRates = (usd: number, eur: number) => {
    setRates({ USD: usd, EUR: eur, isWeekend: rates.isWeekend });
    showToast("Tasa BCV global actualizada con éxito.", "success");
  };
  const [db, setDb] = useState<any>(initialDB);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // --- MOTOR MULTI-TENANT CORE ---
  const [activeTenantId, setActiveTenantId] = useState<string | null>(null);

  const allTenants = useMemo(() => {
    return (db.clients || []).map((c: any) => 
      clientToTenant(c, db.products || [], db.vendedores || [], db.vales || [], db.transactions || [])
    );
  }, [db.clients, db.products, db.vendedores, db.vales, db.transactions]);

  const activeTenant = useMemo(() => {
    if (activeTenantId) {
      const found = allTenants.find((t: Tenant) => t.id === activeTenantId || t.slug === activeTenantId);
      if (found) return found;
    }
    if (currentUser) {
      if (currentUser.role === "dueño" && currentUser.id) {
        const found = allTenants.find((t: Tenant) => t.id === currentUser.id);
        if (found) return found;
      }
      if (currentUser.role === "vendedor" && currentUser.clientId) {
        const found = allTenants.find((t: Tenant) => t.id === currentUser.clientId);
        if (found) return found;
      }
    }
    return allTenants.find((t: Tenant) => t.id === "kfs-express") || allTenants[0] || getDefaultTenant();
  }, [activeTenantId, allTenants, currentUser]);

  const switchTenant = useCallback((tenantIdOrSlug: string) => {
    setActiveTenantId(tenantIdOrSlug);
  }, []);

  const isSuperAdmin = currentUser?.role === "core" || currentUser?.role === "arquitecto";

  const tenantProducts = useMemo(() => {
    if (isSuperAdmin && (!activeTenantId || activeTenantId === "all")) {
      return db.products || [];
    }
    return filterProductsByTenant(db.products || [], activeTenant?.id);
  }, [db.products, isSuperAdmin, activeTenantId, activeTenant]);

  const tenantTransactions = useMemo(() => {
    if (isSuperAdmin && (!activeTenantId || activeTenantId === "all")) {
      return db.transactions || [];
    }
    return filterTransactionsByTenant(db.transactions || [], activeTenant?.id);
  }, [db.transactions, isSuperAdmin, activeTenantId, activeTenant]);

  const tenantVales = useMemo(() => {
    if (isSuperAdmin && (!activeTenantId || activeTenantId === "all")) {
      return db.vales || [];
    }
    return filterValesByTenant(db.vales || [], activeTenant?.id);
  }, [db.vales, isSuperAdmin, activeTenantId, activeTenant]);

  const tenantVendedores = useMemo(() => {
    if (isSuperAdmin && (!activeTenantId || activeTenantId === "all")) {
      return db.vendedores || [];
    }
    return filterVendedoresByTenant(db.vendedores || [], activeTenant?.id);
  }, [db.vendedores, isSuperAdmin, activeTenantId, activeTenant]);

  const tenantPOSTerminals = useMemo(() => {
    if (isSuperAdmin && (!activeTenantId || activeTenantId === "all")) {
      return db.posTerminals || [];
    }
    return filterPOSTerminalsByTenant(db.posTerminals || [], activeTenant?.id);
  }, [db.posTerminals, isSuperAdmin, activeTenantId, activeTenant]);

  const resolveTenantInfo = useCallback((identifier: string) => {
    return resolveTenant(identifier, db.clients || []);
  }, [db.clients]);
  // --- FIN MOTOR MULTI-TENANT CORE ---

  const ghostTrapActive = useRef(true);
  const isRemoteUpdate = useRef(false);
  const p2pChannelRef = useRef<any>(null);
  const lastRemoteUpdatedAtRef = useRef<string | null>(null);
  const isRiderSimTickRef = useRef(false);
  const lastRiderSimPersistRef = useRef(0);
  const riderSimDebounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "BroadcastChannel" in window) {
      const channel = new BroadcastChannel("kfs-mesh-p2p");
      p2pChannelRef.current = channel;

      channel.onmessage = (event) => {
        if (networkState === "mesh" && event.data && event.data.type === "db-sync") {
          const remoteDb = event.data.db;
          isRemoteUpdate.current = true;
          setDb((prevDb: any) => {
            const merged = mergeIncomingDb(prevDb, remoteDb, currentUserRef.current);
            if (JSON.stringify(prevDb) !== JSON.stringify(merged)) {
              playSyncChime();
              showToast("P2P Mesh: Base de datos sincronizada localmente con otra estación.", "success");
              return merged;
            }
            return prevDb;
          });
        }
      };

      return () => {
        channel.close();
      };
    }
  }, [networkState]);

  // Offline Sync Queue Processor
  useEffect(() => {
    if (networkState === "online" && typeof window !== "undefined") {
      const txQueue = JSON.parse(localStorage.getItem('kfs_tx_queue') || '[]');
      if (txQueue.length > 0) {
        console.log(`[Offline Sync] Procesando ${txQueue.length} transacciones en cola...`);
        txQueue.forEach((tx: any) => syncSingleTransaction(tx));
        localStorage.removeItem('kfs_tx_queue');
      }

      const clientQueue = JSON.parse(localStorage.getItem('kfs_client_queue') || '[]');
      if (clientQueue.length > 0) {
        console.log(`[Offline Sync] Procesando ${clientQueue.length} clientes en cola...`);
        clientQueue.forEach((client: any) => syncSingleClient(client));
        localStorage.removeItem('kfs_client_queue');
      }

      // Procesa la cola offline de IndexedDB automáticamente
      processOfflineQueue(async (payload) => {
        if (payload?.amount !== undefined || payload?.amountUSD !== undefined) {
          await syncSingleTransaction(payload);
        } else if (payload?.company || payload?.name) {
          await syncSingleClient(payload);
        }
      }).catch((e) => console.warn("[Offline Sync] Error procesando cola offline:", e));
    }
  }, [networkState]);

  // Hydration and Boot timer
  useEffect(() => {
    let cloudHubInterval: any = null;
    let removeVisibilityListeners: (() => void) | null = null;
    setIsClient(true);
    
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "");
      const searchParams = new URLSearchParams(window.location.search);
      const hasAccessParams = searchParams.has("role") || searchParams.has("ref") || searchParams.has("referral") || searchParams.has("referralCode") || searchParams.has("code") || searchParams.has("promotoraId");

      if (hash) {
        setView(hash);
      } else if (hasAccessParams) {
        setView("login");
      } else if (window.location.pathname === "/" || window.location.pathname === "") {
        const savedUserRaw = localStorage.getItem("kfs_os_current_user");
        const savedView = localStorage.getItem("kfs_os_active_view");
        if (savedUserRaw && savedView && savedView !== "landing") {
          setView(savedView);
        } else if (!savedUserRaw) {
          setView("landing");
          window.history.replaceState({ view: "landing" }, "", "");
        }
      }
    }

    const handlePopState = (event: PopStateEvent) => {
      if (event.state && event.state.view) {
        setView(event.state.view);
      } else {
        const hash = window.location.hash.replace("#", "");
        const searchParams = new URLSearchParams(window.location.search);
        const hasAccessParams = searchParams.has("role") || searchParams.has("ref") || searchParams.has("referral") || searchParams.has("referralCode") || searchParams.has("code") || searchParams.has("promotoraId");

        if (hash) {
          setView(hash);
        } else if (hasAccessParams) {
          setView("login");
        } else {
          setView("landing");
        }
      }
    };
    window.addEventListener("popstate", handlePopState);

    const cleanupOldDemos = (currentDb: any) => {
      if (!currentDb) return currentDb;
      const THREE_HOURS_MS = 3 * 60 * 60 * 1000;
      const now = Date.now();

      const isExpiredDemo = (id: string) => {
        if (!id || !id.startsWith("demo-")) return false;
        const parts = id.split("-");
        const timestampStr = parts[parts.length - 1];
        const timestamp = parseInt(timestampStr, 10);
        if (isNaN(timestamp)) return false;
        return now - timestamp > THREE_HOURS_MS;
      };

      const expiredClientIds = new Set((currentDb.clients || []).filter((c:any) => isExpiredDemo(c.id)).map((c:any) => c.id));
      
      const needsCleanup = expiredClientIds.size > 0 || 
          (currentDb.customers || []).some((c:any) => isExpiredDemo(c.id)) ||
          (currentDb.promotoras || []).some((c:any) => isExpiredDemo(c.id)) ||
          (currentDb.vendedores || []).some((c:any) => isExpiredDemo(c.id)) ||
          (currentDb.riders || []).some((c:any) => isExpiredDemo(c.id));

      if (!needsCleanup) return currentDb;

      console.log("[Demo Cleanup] Limpiando cuentas de demostración caducadas (>3h) y su rastro...");

      return {
        ...currentDb,
        clients: (currentDb.clients || []).filter((c:any) => !isExpiredDemo(c.id)),
        customers: (currentDb.customers || []).filter((c:any) => !isExpiredDemo(c.id)),
        promotoras: (currentDb.promotoras || []).filter((c:any) => !isExpiredDemo(c.id)),
        vendedores: (currentDb.vendedores || []).filter((v:any) => !isExpiredDemo(v.id)),
        riders: (currentDb.riders || []).filter((r:any) => !isExpiredDemo(r.id)),
        products: (currentDb.products || []).filter((p:any) => !expiredClientIds.has(p.clientId)),
        orders: (currentDb.orders || []).filter((o:any) => !expiredClientIds.has(o.clientId)),
        transactions: (currentDb.transactions || []).filter((t:any) => !expiredClientIds.has(t.clientId)),
        posTerminals: (currentDb.posTerminals || []).filter((p:any) => !expiredClientIds.has(p.clientId)),
        vales: (currentDb.vales || []).filter((v:any) => !expiredClientIds.has(v.clientId)),
        expenses: (currentDb.expenses || []).filter((e:any) => !expiredClientIds.has(e.clientId))
      };
    };

    const demoCleanupInterval = setInterval(() => {
      setDb((prev: any) => cleanupOldDemos(prev));
    }, 60000); // Verificar cada minuto

    // Sincronización con el Banco Central de Venezuela (API Route) con Polling de 30s
    let isEffectMounted = true;
    const bcvAbortControllers = new Set<AbortController>();
    const fetchBcvRates = () => {
      if (!isEffectMounted || (typeof navigator !== "undefined" && !navigator.onLine)) return;
      const controller = new AbortController();
      bcvAbortControllers.add(controller);
      fetch("/api/bcv", { signal: controller.signal })
        .then(res => {
          if (!res.ok) return null;
          return res.json().catch(() => null);
        })
        .then(data => {
          if (!isEffectMounted) return;
          if (data && data.USD && data.EUR) {
            const isWeekend = new Date().getDay() === 0 || new Date().getDay() === 6;
            const finalUSD = data.USD; 
            const finalEUR = data.EUR;
            
            setRates((prev: any) => {
              if (prev.USD !== finalUSD || prev.EUR !== finalEUR) {
                return { USD: finalUSD, EUR: finalEUR, isWeekend };
              }
              return prev;
            });
          }
        })
        .catch(err => {
          if (!isEffectMounted || err?.name === "AbortError") return;
          console.warn("Aviso al obtener BCV en polling:", err?.message || err);
        })
        .finally(() => {
          bcvAbortControllers.delete(controller);
        });
    };

    fetchBcvRates();
    const bcvInterval = setInterval(fetchBcvRates, 30000);

    // Canales Supabase Realtime para Notificaciones WebSockets en Producción
    let liveOrdersChannel: any = null;
    let liveGpsChannel: any = null;

    const isDemoBootUrl =
      typeof window !== "undefined" &&
      (new URLSearchParams(window.location.search).get("demo") === "true" ||
        sessionStorage.getItem("kfs_demo_session") === "true" ||
        isS25UltraOfflineMode());

    if (isSupabaseConfigured && typeof window !== "undefined" && !isDemoBootUrl) {
      // A. Notificación en Tiempo Real de Pedidos Nitro Market
      liveOrdersChannel = supabase
        .channel("kfs-live-orders")
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "orders" },
          (payload: any) => {
            const newOrder = payload.new;
            if (!newOrder) return;

            const activeUser = currentUserRef.current;
            const currentStoreId = activeUser?.clientId || activeUser?.id;
            const isRelevantStore =
              !currentStoreId ||
              newOrder.clientId === currentStoreId ||
              activeUser?.role === "admin" ||
              activeUser?.role === "promotora";

            if (isRelevantStore) {
              playSyncChime();
              announcePaymentVoice(
                Number(newOrder.amountUSD || 0),
                newOrder.paymentMethod || "pedido",
                "¡Nuevo pedido en vivo en Nitro Market!"
              );
              showToast(
                `🛍️ ¡Nuevo pedido recibido de ${newOrder.customerName || "Cliente"} por $${Number(
                  newOrder.amountUSD || 0
                ).toFixed(2)} USD!`,
                "success"
              );

              setDb((prevDb: any) => {
                const exists = (prevDb.orders || []).some((o: any) => o.id === newOrder.id);
                if (exists) return prevDb;
                return {
                  ...prevDb,
                  orders: [newOrder, ...(prevDb.orders || [])]
                };
              });
            }
          }
        )
        .subscribe();

      // B. Telemetría GPS Satelital en Tiempo Real de Nitro Riders (LiveMap)
      liveGpsChannel = supabase
        .channel("riders-live-gps")
        .on("broadcast", { event: "gps_update" }, ({ payload }: any) => {
          if (
            payload &&
            payload.riderId &&
            typeof payload.lat === "number" &&
            typeof payload.lng === "number"
          ) {
            setDb((prevDb: any) => ({
              ...prevDb,
              riders: (prevDb.riders || []).map((r: any) =>
                r.id === payload.riderId
                  ? {
                      ...r,
                      lastLat: payload.lat,
                      lastLng: payload.lng,
                      lastLocationAt: payload.timestamp || new Date().toISOString()
                    }
                  : r
              )
            }));
          }
        })
        .subscribe();
    }

    try {
      const savedUser = localStorage.getItem("kfs_os_current_user");
      if (savedUser && savedUser !== "undefined" && savedUser !== "null") {
        try {
          setCurrentUser(JSON.parse(savedUser));
        } catch (e) {
          console.error(`[${KFS_BRAND.productAcronym} Context] Error parsing saved user session:`, e);
        }
      }
      hasRestoredRef.current = true;
      
      const getDbPromise = getIndexedDBValue("kfs_os_db_prod");
      const dbTimeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("IndexedDB load timeout")), 8000)
      );

      Promise.race([getDbPromise, dbTimeoutPromise])
        .then((savedDb) => {
          let parsed = savedDb;
          if (!parsed) {
            // Check LocalStorage fallback for migration
            const savedLocal = localStorage.getItem("kfs_os_db_prod");
            if (savedLocal) {
              try {
                parsed = JSON.parse(savedLocal);
                // Migrate to IndexedDB
                setIndexedDBValue("kfs_os_db_prod", parsed);
                localStorage.removeItem("kfs_os_db_prod");
                console.log(`[${KFS_BRAND.productAcronym} Migration] Local database successfully migrated to IndexedDB.`);
              } catch (e) {
                console.error(`[${KFS_BRAND.productAcronym} Migration] Failed to parse LocalStorage fallback`, e);
              }
            }
          }

          if (parsed) {
            parsed = cleanupOldDemos(parsed);
            
            // Execute Double Ledger Demurrage (AOF + Expirations)
            if (parsed.customers) {
              const isDemoSession =
                (typeof window !== "undefined" &&
                  (new URLSearchParams(window.location.search).get("demo") === "true" ||
                    sessionStorage.getItem("kfs_demo_session") === "true")) ||
                !!currentUserRef.current?.isDemoUser ||
                isS25UltraOfflineMode();
              const demurrage = applyDemurrageToCustomers(parsed.customers, isDemoSession);
              if (demurrage.updated) {
                parsed.customers = demurrage.newCustomers;
                console.log("[KFS Double Ledger] Demurrage processado offline en el arranque.");
              }
            }

            if (parsed.kreatekCore?.wipeVersion !== CURRENT_WIPE_VERSION) {
              console.log(`[${KFS_BRAND.productAcronym}] Database version mismatch. Upgrading database while preserving user data.`);
              const upgradedDb = upgradeToNewBaseline(parsed, initialDB);
              setDb(upgradedDb);
              setIndexedDBValue("kfs_os_db_prod", upgradedDb);
            } else {
              // Ensure kfs-express client exists in stored DB only if not deleted
              if (!parsed.clients) parsed.clients = [];
              const deletedKeys = parsed.kreatekCore?.deletedKeys || [];
              if (!parsed.clients.some((c: any) => c.id === "kfs-express") && !deletedKeys.includes("kfs-express")) {
                parsed.clients.push(initialDB.clients[0]);
              }
              // Ensure demo-comercio-kfs exists and its isolated demo catalog version is current (never touching real users)
              const existingDemoClient = parsed.clients.find((c: any) => c.id === DEMO_COMMERCE_ID);
              const hasDemoProducts = (parsed.products || []).some((p: any) => p.clientId === DEMO_COMMERCE_ID && Boolean(p.image));
              const needsDemoUpgrade =
                !deletedKeys.includes(DEMO_COMMERCE_ID) &&
                (!existingDemoClient || existingDemoClient.demoCatalogVersion !== DEMO_CATALOG_VERSION || !hasDemoProducts);

              if (needsDemoUpgrade) {
                parsed.clients = [
                  ...parsed.clients.filter((c: any) => c.id !== DEMO_COMMERCE_ID),
                  DEMO_COMMERCE_CLIENT
                ];
                parsed.products = [
                  ...(parsed.products || []).filter((p: any) => p.clientId !== DEMO_COMMERCE_ID),
                  ...DEMO_COMMERCE_PRODUCTS
                ];
                parsed.riders = [
                  ...(parsed.riders || []).filter((r: any) => r.id !== "rider-demo-1"),
                  ...DEMO_COMMERCE_RIDERS
                ];
              }
              // Ensure default digital products exist
              if (!parsed.products) parsed.products = [];
              initialDB.products.forEach((dp: any) => {
                if (!parsed.products.some((p: any) => p.id === dp.id) && !deletedKeys.includes(dp.clientId)) {
                  parsed.products.push(dp);
                }
              });
              // Ensure demo collections & locally placed demo web orders exist without touching real tenants
              if (!deletedKeys.includes(DEMO_COMMERCE_ID)) {
                if (!parsed.vendedores) parsed.vendedores = [];
                DEMO_COMMERCE_VENDEDORES.forEach((v: any) => {
                  if (!parsed.vendedores.some((existingV: any) => existingV.id === v.id)) {
                    parsed.vendedores.push(v);
                  }
                });
                if (!parsed.vales) parsed.vales = [];
                DEMO_COMMERCE_VALES.forEach((val: any) => {
                  if (!parsed.vales.some((existingVal: any) => existingVal.id === val.id)) {
                    parsed.vales.push(val);
                  }
                });
                if (!parsed.riders) parsed.riders = [];
                DEMO_COMMERCE_RIDERS.forEach((r: any) => {
                  if (!parsed.riders.some((existingR: any) => existingR.id === r.id)) {
                    parsed.riders.push(r);
                  }
                });
                if (!parsed.transactions) parsed.transactions = [];
                if (!parsed.transactions.some((t: any) => t.clientId === DEMO_COMMERCE_ID)) {
                  parsed.transactions.push(...DEMO_COMMERCE_TRANSACTIONS);
                }
                if (!parsed.expenses) parsed.expenses = [];
                if (!parsed.expenses.some((e: any) => e.clientId === DEMO_COMMERCE_ID)) {
                  parsed.expenses.push(...DEMO_COMMERCE_EXPENSES);
                }
                if (!parsed.coupons) parsed.coupons = [];
                if (!parsed.coupons.some((c: any) => c.clientId === DEMO_COMMERCE_ID)) {
                  parsed.coupons.push(...DEMO_COMMERCE_COUPONS);
                }
                if (!parsed.zReports) parsed.zReports = [];
                if (!parsed.zReports.some((z: any) => z.clientId === DEMO_COMMERCE_ID)) {
                  parsed.zReports.push(DEMO_COMMERCE_ZREPORT);
                }
                if (!parsed.blindAudits) parsed.blindAudits = [];
                if (!parsed.blindAudits.some((b: any) => b.clientId === DEMO_COMMERCE_ID)) {
                  parsed.blindAudits.push(DEMO_COMMERCE_BLIND_AUDIT);
                }
                if (!parsed.customers) parsed.customers = [];
                DEMO_COMMERCE_CUSTOMERS.forEach((cust: any) => {
                  if (!parsed.customers.some((existingC: any) => existingC.id === cust.id)) {
                    parsed.customers.push(cust);
                  }
                });
                if (!parsed.orders) parsed.orders = [];
                DEMO_COMMERCE_ORDERS.forEach((ord: any) => {
                  if (!parsed.orders.some((existingO: any) => existingO.id === ord.id)) {
                    parsed.orders.push(ord);
                  }
                });
                try {
                  const rawPendingWeb = localStorage.getItem("kfs_pending_web_orders");
                  if (rawPendingWeb) {
                    const parsedWeb = JSON.parse(rawPendingWeb);
                    if (Array.isArray(parsedWeb)) {
                      parsedWeb.forEach((webOrd: any) => {
                        if (webOrd?.id && !parsed.orders.some((o: any) => o.id === webOrd.id)) {
                          parsed.orders.unshift(webOrd);
                        }
                      });
                    }
                  }
                } catch {}
              }
              setDb(parsed);
            }
          }

          // Unblock UI immediately after local IndexedDB hydration (<200ms) while cloud sync merges in background
          setIsDataLoaded(true);
          setIsBooting(false);

          const hydrateUniversalCloud = async () => {
            if (typeof window !== "undefined" && navigator.onLine) {
              try {
                const activeUser = currentUserRef.current;
                const targetClientId = activeUser?.clientId || activeUser?.id || DEMO_COMMERCE_ID;
                const syncUrl = `/api/kfs/sync?clientId=${encodeURIComponent(targetClientId)}&role=${encodeURIComponent(activeUser?.role || "guest")}`;
                const cloudRes = await fetch(syncUrl, { cache: "no-store" });
                if (cloudRes.ok) {
                  const cloudData = await cloudRes.json();
                  if (cloudData && cloudData.db_state) {
                    lastRemoteUpdatedAtRef.current = cloudData.updated_at;
                    const remote = cloudData.db_state;
                    const remoteVersion = remote.kreatekCore?.wipeVersion || 0;
                    if (remoteVersion > CURRENT_WIPE_VERSION) {
                      const reloaded = safeTriggerVersionReload(remoteVersion);
                      if (!reloaded) {
                        setDb((prevDb: any) => mergeIncomingDb(prevDb, remote, currentUserRef.current));
                      }
                    } else if (remoteVersion < CURRENT_WIPE_VERSION) {
                      setDb((prevDb: any) => {
                        if (prevDb.kreatekCore?.wipeVersion === CURRENT_WIPE_VERSION) return prevDb;
                        const upgradedDb = upgradeToNewBaseline(prevDb, initialDB);
                        setIndexedDBValue("kfs_os_db_prod", upgradedDb).catch(() => {});
                        try { localStorage.setItem("kfs_os_db_prod", JSON.stringify(upgradedDb)); } catch (_) {}
                        return upgradedDb;
                      });
                    } else {
                      setDb((prevDb: any) => {
                        const merged = mergeIncomingDb(prevDb, remote, currentUserRef.current);
                        const localHasMore =
                          (prevDb.clients?.length || 0) > (remote.clients?.length || 0) ||
                          (prevDb.transactions?.length || 0) > (remote.transactions?.length || 0) ||
                          (prevDb.customers?.length || 0) > (remote.customers?.length || 0) ||
                          (prevDb.products?.length || 0) > (remote.products?.length || 0) ||
                          (prevDb.riders?.length || 0) > (remote.riders?.length || 0) ||
                          (prevDb.promotoras?.length || 0) > (remote.promotoras?.length || 0);
                        const isDemoCtx =
                          !!currentUserRef.current?.isDemoUser ||
                          (typeof window !== "undefined" &&
                            (new URLSearchParams(window.location.search).get("demo") === "true" ||
                              sessionStorage.getItem("kfs_demo_session") === "true")) ||
                          isS25UltraOfflineMode();
                        if (localHasMore && !isDemoCtx) {
                          console.log("[Universal Cloud Hub] Cold-start remoto detectado. Auto-curando la nube con datos locales...");
                          forceDirectCloudSync(merged);
                        } else {
                          console.log("[Universal Cloud Hub] Base de datos hidratada exitosamente desde Cloud Hub.");
                        }
                        return merged;
                      });
                    }
                  }
                }
              } catch (e) {
                console.warn("[Universal Cloud Hub] Initial fetch notice:", e);
              }
            }
          };

          const setupUniversalCloudPoller = () => {
            // Delta-polling every 3.5s (efficient: returns ~40 bytes if up to date)
            cloudHubInterval = setInterval(async () => {
              if (typeof window === "undefined" || !navigator.onLine) return;
              try {
                const since = lastRemoteUpdatedAtRef.current || "";
                const activeClientId = currentUserRef.current?.clientId || currentUserRef.current?.id || DEMO_COMMERCE_ID;
                const res = await fetch(`/api/kfs/sync?since=${encodeURIComponent(since)}&clientId=${encodeURIComponent(activeClientId)}`, {
                  cache: "no-store"
                });
                if (!res.ok) return;
                const data = await res.json();
                if (data.status === "updated" && data.db_state) {
                  lastRemoteUpdatedAtRef.current = data.updated_at;
                  const remote = data.db_state;
                  const remoteVersion = remote.kreatekCore?.wipeVersion || 0;
                  if (remoteVersion > CURRENT_WIPE_VERSION) {
                    const reloaded = safeTriggerVersionReload(remoteVersion);
                    if (!reloaded) {
                      isRemoteUpdate.current = true;
                      setDb((prevDb: any) => mergeIncomingDb(prevDb, remote, currentUserRef.current));
                    }
                  } else if (remoteVersion < CURRENT_WIPE_VERSION) {
                    setDb((prevDb: any) => {
                      if (prevDb.kreatekCore?.wipeVersion === CURRENT_WIPE_VERSION) return prevDb;
                      const upgradedDb = upgradeToNewBaseline(prevDb, initialDB);
                      setIndexedDBValue("kfs_os_db_prod", upgradedDb).catch(() => {});
                      try { localStorage.setItem("kfs_os_db_prod", JSON.stringify(upgradedDb)); } catch (_) {}
                      return upgradedDb;
                    });
                  } else {
                    isRemoteUpdate.current = true;
                    setDb((prevDb: any) => {
                      const merged = mergeIncomingDb(prevDb, remote, currentUserRef.current);
                      const localHasMore =
                        (prevDb.clients?.length || 0) > (remote.clients?.length || 0) ||
                        (prevDb.transactions?.length || 0) > (remote.transactions?.length || 0) ||
                        (prevDb.customers?.length || 0) > (remote.customers?.length || 0) ||
                        (prevDb.products?.length || 0) > (remote.products?.length || 0) ||
                        (prevDb.riders?.length || 0) > (remote.riders?.length || 0) ||
                        (prevDb.promotoras?.length || 0) > (remote.promotoras?.length || 0);
                      const isDemoPollCtx =
                        !!currentUserRef.current?.isDemoUser ||
                        (typeof window !== "undefined" &&
                          (new URLSearchParams(window.location.search).get("demo") === "true" ||
                            sessionStorage.getItem("kfs_demo_session") === "true")) ||
                        isS25UltraOfflineMode();
                      if (localHasMore && !isDemoPollCtx) {
                        forceDirectCloudSync(merged);
                      }
                      if (JSON.stringify(prevDb) !== JSON.stringify(merged)) {
                        console.log("[Universal Cloud Sync] Sincronización en tiempo real multidispositivo completada.");
                        return merged;
                      }
                      return prevDb;
                    });
                  }
                } else if (data.status === "up_to_date" && data.updated_at) {
                  lastRemoteUpdatedAtRef.current = data.updated_at;
                }
              } catch (_) {}
            }, 3500);

            const handleVisibilitySync = () => {
              if (typeof document !== "undefined" && document.visibilityState === "visible" && navigator.onLine) {
                const since = lastRemoteUpdatedAtRef.current || "";
                const activeClientId = currentUserRef.current?.clientId || currentUserRef.current?.id || DEMO_COMMERCE_ID;
                fetch(`/api/kfs/sync?since=${encodeURIComponent(since)}&clientId=${encodeURIComponent(activeClientId)}`, { cache: "no-store" })
                  .then((r) => r.json())
                  .then((data) => {
                    if (data.status === "updated" && data.db_state) {
                      lastRemoteUpdatedAtRef.current = data.updated_at;
                      isRemoteUpdate.current = true;
                      setDb((prevDb: any) => mergeIncomingDb(prevDb, data.db_state, currentUserRef.current));
                    }
                  })
                  .catch(() => {});
              }
            };
            window.addEventListener("focus", handleVisibilitySync);
            document.addEventListener("visibilitychange", handleVisibilitySync);
            removeVisibilityListeners = () => {
              window.removeEventListener("focus", handleVisibilitySync);
              document.removeEventListener("visibilitychange", handleVisibilitySync);
            };
          };

          hydrateUniversalCloud().finally(() => {
            const isDemoSessionNow =
              (typeof window !== "undefined" &&
                (new URLSearchParams(window.location.search).get("demo") === "true" ||
                  sessionStorage.getItem("kfs_demo_session") === "true")) ||
              !!currentUserRef.current?.isDemoUser ||
              isS25UltraOfflineMode();
            if (isSupabaseConfigured && navigator.onLine && !isDemoSessionNow) {
              const syncId = "kfs-general-db-prod";
              
              const supabasePromise = supabase
                .from("kfs_store_states")
                .select("db_state, updated_at")
                .eq("id", syncId)
                .single();

              const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error("Supabase initial sync timeout")), 2500)
              );

              Promise.race([supabasePromise, timeoutPromise])
                .then(({ data, error }: any) => {
                  if (data && data.db_state) {
                    lastRemoteUpdatedAtRef.current = data.updated_at;
                    const remote = data.db_state;
                    const remoteVersion = remote.kreatekCore?.wipeVersion || 0;
                    if (remoteVersion > CURRENT_WIPE_VERSION) {
                      console.log("[Supabase Cloud] Versión de la nube es más reciente. Evaluando recarga segura...");
                      const reloaded = safeTriggerVersionReload(remoteVersion);
                      if (!reloaded) {
                        setDb((prevDb: any) => mergeIncomingDb(prevDb, remote, currentUserRef.current));
                      }
                    } else if (remoteVersion < CURRENT_WIPE_VERSION) {
                      setDb((prevDb: any) => {
                        if (prevDb.kreatekCore?.wipeVersion === CURRENT_WIPE_VERSION) return prevDb;
                        console.log("[Supabase Cloud] Versión de BD antigua detectada. Forzando actualización con preservación de datos.");
                        const upgradedDb = upgradeToNewBaseline(prevDb, initialDB);
                        setIndexedDBValue("kfs_os_db_prod", upgradedDb).catch(() => {});
                        try { localStorage.setItem("kfs_os_db_prod", JSON.stringify(upgradedDb)); } catch (_) {}
                        return upgradedDb;
                      });
                    } else {
                      setDb((prevDb: any) => {
                        return mergeIncomingDb(prevDb, remote, currentUserRef.current);
                      });
                      console.log("[Supabase Cloud] Base de datos restaurada desde la nube y fusionada con estado local.");
                    }
                  } else if (error) {
                    if (error.code === '42501' || error.status === 401 || error.status === 403 || error.message?.includes('permission denied')) {
                      console.info("[Supabase Cloud] Acceso anónimo protegido por RLS en kfs_store_states. Hidratación asegurada vía Universal Cloud Hub API.");
                    } else if (error.code === 'PGRST116') {
                      setDb((prevDb: any) => {
                        const cleanPrev = stripDemoFromDatabase(prevDb);
                        if (!currentUserRef.current?.isDemoUser && ((cleanPrev.clients?.length || 0) > 0 || (cleanPrev.transactions?.length || 0) > 0)) {
                          console.log("[Supabase Cloud] Fila no encontrada. Restaurando nube con estado local.");
                          supabase.from("kfs_store_states").upsert({ id: syncId, db_state: cleanPrev, updated_at: new Date().toISOString() }).catch(() => {});
                        }
                        return prevDb;
                      });
                    }
                  }
                })
                .catch((err: any) => {
                  console.log("Supabase initial sync bypass:", err);
                })
                .finally(() => {
                  setIsDataLoaded(true);
                  setIsBooting(false);
                  setupUniversalCloudPoller();
                });
            } else {
              setIsDataLoaded(true);
              setIsBooting(false);
              setupUniversalCloudPoller();
            }
          });
        })
        .catch((err) => {
          console.error("Failed to read IndexedDB", err);
          let recoveredDb = null;
          try {
            const savedLocal = typeof window !== "undefined" ? localStorage.getItem("kfs_os_db_prod") : null;
            if (savedLocal) {
              recoveredDb = JSON.parse(savedLocal);
            }
          } catch (e) {
            console.error("Failed to parse LocalStorage emergency recovery", e);
          }

          if (recoveredDb) {
            console.log(`[${KFS_BRAND.productAcronym} Storage] Recuperación de emergencia exitosa desde LocalStorage.`);
            setDb(recoveredDb);
            isOfflineSafeFallbackRef.current = false;
          } else {
            console.warn(`[${KFS_BRAND.productAcronym} Storage] Fallo crítico al leer IndexedDB y LocalStorage. Activando offlineSafeFallback para proteger datos existentes.`);
            isOfflineSafeFallbackRef.current = true;
          }
          setIsDataLoaded(true);
          setIsBooting(false);
        });
    } catch (error) {
      console.warn("Entorno restringido detectado. Activando memoria volátil.");
      isOfflineSafeFallbackRef.current = true;
      setIsDataLoaded(true);
      setIsBooting(false);
    }

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      const hadController = Boolean(navigator.serviceWorker.controller);
      navigator.serviceWorker.register("/sw.js").then((reg) => {
        // Check for updates on mount
        reg.update();

        // Check for updates every 60 seconds
        const interval = setInterval(() => {
          reg.update();
        }, 60000);

        reg.addEventListener("updatefound", () => {
          const installingWorker = reg.installing;
          if (installingWorker) {
            installingWorker.addEventListener("statechange", () => {
              if (installingWorker.state === "installed" && navigator.serviceWorker.controller) {
                console.log(`[${KFS_BRAND.productAcronym} SW] Nuevo Service Worker instalado. Recargando...`);
                window.location.reload();
              }
            });
          }
        });

        return () => clearInterval(interval);
      }).catch(err => console.error("SW failed", err));

      let refreshing = false;
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (!hadController) return; // Do not reload on initial installation
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });
    }
    const expiryInterval = setInterval(() => {
      setDb((prev: any) => {
        const now = Date.now();
        let updated = false;
        const newCustomers = (prev.customers || []).map((c: any) => {
          let hasChanges = false;
          const newC = { ...c };

          // 1. Axis Bonus Expiry (7 days irreversible)
          if (newC.k_point_bonus_expiry && newC.k_point_bonus_balance > 0) {
            const expiryTime = new Date(newC.k_point_bonus_expiry).getTime();
            if (now > expiryTime) {
              hasChanges = true;
              newC.k_point_bonus_balance = 0;
              newC.k_point_bonus_expiry = null;
            }
          }

          // 2. {KFS_BRAND.economy.currency} Normal AOF (0.5% degradation every 5 days)
          if (!newC.isFlowMaster && newC.k_points_expiry && newC.k_points_balance > 0) {
            const aofTime = new Date(newC.k_points_expiry).getTime();
            if (now > aofTime) {
              hasChanges = true;
              const penalty = newC.k_points_balance * 0.005;
              newC.k_points_balance = Math.max(0, newC.k_points_balance - penalty); // 0.5% degrade
              newC.k_points_expiry = new Date(now + 5 * 24 * 60 * 60 * 1000).toISOString();
              
              // Simulate Webhook sending
              console.log(`[WEBHOOK WHATSAPP SENT to ${newC.phone}]: ${KFS_BRAND.productAcronym}: Tu balance inactivo de ${KFS_BRAND.economy.currency} ha sufrido un AOF del 0.5% (${penalty.toFixed(2)} pts). Utilízalos pronto.`);
            }
          }

          if (hasChanges) updated = true;
          return newC;
        });
        if (updated) {
          return {
            ...prev,
            customers: newCustomers
          };
        }
        return prev;
      });
    }, 10000);

    return () => {
      isEffectMounted = false;
      bcvAbortControllers.forEach((c) => c.abort());
      bcvAbortControllers.clear();
      window.removeEventListener("popstate", handlePopState);
      clearInterval(expiryInterval);
      clearInterval(bcvInterval);
      if (liveOrdersChannel) liveOrdersChannel.unsubscribe();
      if (liveGpsChannel) liveGpsChannel.unsubscribe();
      if (cloudHubInterval) clearInterval(cloudHubInterval);
      if (removeVisibilityListeners) removeVisibilityListeners();
    };
  }, []);

  // Keep currentUser in sync with the database records
  useEffect(() => {
    if (!currentUser || !isDataLoaded) return;

    let latestUser = null;
    const id = currentUser.id;
    const role = currentUser.role;

    if (role === "dueño" || role === "client") {
      latestUser = db.clients?.find((c: any) => c.id === id);
    } else if (role === "vendedor") {
      latestUser = db.vendedores?.find((v: any) => v.id === id);
    } else if (role === "promotora") {
      latestUser = db.promotoras?.find((p: any) => p.id === id);
    } else if (role === "rider") {
      latestUser = db.riders?.find((r: any) => r.id === id);
    } else if (role === "customer") {
      latestUser = db.customers?.find((c: any) => c.id === id);
    } else if (role === "core") {
      if (currentUser.isTeamMember) {
        latestUser = db.kreatekCore?.team?.find((m: any) => m.name.toLowerCase() === currentUser.name.toLowerCase());
      } else {
        // Main Architect: sync core avatar if updated in settings/database safely
        const dbAvatar = db.kreatekCore?.avatar || "";
        const userAvatar = currentUser.avatar || "";
        if (userAvatar !== dbAvatar) {
          setCurrentUser((prev: any) => prev ? { ...prev, avatar: dbAvatar } : prev);
        }
      }
    }

    if (latestUser) {
      // Compare critical data fields to avoid infinite rendering loop on local state changes
      const hasDiff = 
        JSON.stringify(currentUser.paymentMethods) !== JSON.stringify(latestUser.paymentMethods) ||
        JSON.stringify(currentUser.storeSettings) !== JSON.stringify(latestUser.storeSettings) ||
        JSON.stringify(currentUser.subscription) !== JSON.stringify(latestUser.subscription) ||
        currentUser.salesUSD !== latestUser.salesUSD ||
        currentUser.walletBalanceUSD !== latestUser.walletBalanceUSD ||
        currentUser.kfsFeesOwedUSD !== latestUser.kfsFeesOwedUSD ||
        currentUser.loyaltyProgramActive !== latestUser.loyaltyProgramActive ||
        currentUser.isOnboarded !== latestUser.isOnboarded ||
        currentUser.kycDocumentUrl !== latestUser.kycDocumentUrl ||
        currentUser.company !== latestUser.company ||
        currentUser.name !== latestUser.name ||
        currentUser.email !== latestUser.email ||
        currentUser.phone !== latestUser.phone ||
        currentUser.avatar !== latestUser.avatar ||
        currentUser.status !== latestUser.status;

      if (hasDiff) {
        setCurrentUser((prev: any) => {
          if (!prev) return prev;
          return {
            ...prev,
            ...latestUser,
            role: prev.role, // preserve runtime-only session fields
            isImpersonated: prev.isImpersonated,
            isTeamMember: prev.isTeamMember,
            permissions: prev.permissions
          };
        });
      }
    }
  }, [db, isDataLoaded, currentUser]);


  // Save DB to LocalStorage & Supabase Cloud
  const compressDbForCloud = (database: any) => {
    if (!database) return database;
    return {
      ...database,
      transactions: database.transactions?.slice(-50) || [],
      auditLogs: database.auditLogs?.slice(-50) || [],
      zReports: database.zReports?.slice(-50) || [],
      ghostLogs: database.ghostLogs?.slice(-50) || [],
      orders: database.orders?.slice(-50) || [],
      expenses: database.expenses?.slice(-50) || []
    };
  };
  useEffect(() => {
    if (!isClient || !isDataLoaded) return;
    if (isOfflineSafeFallbackRef.current) {
      console.warn(`[${KFS_BRAND.productAcronym} Storage] Modo emergencia seguro activo: persistencia en IndexedDB suspendida para proteger datos existentes.`);
      return;
    }

    const persistDatabase = (targetDb: any) => {
      setIndexedDBValue("kfs_os_db_prod", targetDb)
        .then(() => {
          if (networkState === "mesh" && p2pChannelRef.current) {
            p2pChannelRef.current.postMessage({ type: "db-sync", db: targetDb });
          }
        })
        .catch((err) => {
          console.warn(`[${KFS_BRAND.productAcronym} IndexedDB] Error al persistir base de datos offline`, err);
        });
      
      if (isRemoteUpdate.current) {
        // Skip cloud push for remote updates to prevent infinite loop
        isRemoteUpdate.current = false;
        return;
      }
      
      const isDemoPersistCtx =
        !!currentUserRef.current?.isDemoUser ||
        (typeof window !== "undefined" &&
          (new URLSearchParams(window.location.search).get("demo") === "true" ||
            sessionStorage.getItem("kfs_demo_session") === "true")) ||
        isS25UltraOfflineMode();
      if (networkState === "online" && !isDemoPersistCtx) {
        forceDirectCloudSync(targetDb);
      }
    };

    const isRiderTick = isRiderSimTickRef.current;
    if (isRiderTick) {
      isRiderSimTickRef.current = false;
      const now = Date.now();
      const RIDER_PERSIST_THROTTLE_MS = 20000; // Throttle persistence during high-frequency rider simulation
      if (now - lastRiderSimPersistRef.current < RIDER_PERSIST_THROTTLE_MS) {
        // Trailing debounce: persist 5 seconds after simulation ticks pause
        if (riderSimDebounceRef.current) clearTimeout(riderSimDebounceRef.current);
        riderSimDebounceRef.current = setTimeout(() => {
          lastRiderSimPersistRef.current = Date.now();
          persistDatabase(db);
        }, 5000);
        return;
      }
      lastRiderSimPersistRef.current = now;
    }

    // Direct user action or throttle window elapsed: clear pending debounce and persist immediately
    if (riderSimDebounceRef.current) {
      clearTimeout(riderSimDebounceRef.current);
      riderSimDebounceRef.current = null;
    }
    persistDatabase(db);

    return () => {
      if (riderSimDebounceRef.current) {
        clearTimeout(riderSimDebounceRef.current);
      }
    };
  }, [db, isClient, networkState, isDataLoaded]);

  const formatUSD = (val: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(val);
  const formatEUR = (val: number) => new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(val);

  const handleLogin = async (role: string, password: string, email: string | null = null): Promise<boolean> => {
    if (role === "marketplace") {
      setView("marketplace");
      return true;
    }

    const safePass = password ? password.trim() : "";
    const rawEmail = email ? email.trim() : "";
    const safeEmail = rawEmail.toLowerCase();
    const cleanPhone = rawEmail.replace(/[^0-9]/g, "");

    const matchPhone = (phone1?: string, phone2?: string) => {
      if (!phone1 || !phone2) return false;
      const c1 = phone1.replace(/[^0-9]/g, "");
      const c2 = phone2.replace(/[^0-9]/g, "");
      if (!c1 || !c2) return false;
      if (c1 === c2) return true;
      if (c1.length >= 7 && c2.endsWith(c1.slice(-7))) return true;
      if (c2.length >= 7 && c1.endsWith(c2.slice(-7))) return true;
      return false;
    };

    // MODO DEMOSTRACIÓN: Clave universal "000" para ingresos de prueba
    // Estrictamente restringido a entorno Offline S25 Ultra o cuentas demo explícitas
    const isExplicitDemoEmail = safeEmail === "" || safeEmail.includes("demo") || safeEmail.includes("test") || cleanPhone === "04141234567";
    const isOfflineOrDemoAllowed = isS25UltraOfflineMode() || isExplicitDemoEmail;

    if (safePass === "000" && isOfflineOrDemoAllowed) {
      let demoUser = null;
      let targetRole = role;

      if (targetRole === "universal") {
        if (safeEmail.includes("client") || safeEmail.includes("comercio") || safeEmail.includes("tienda")) targetRole = "dueño";
        else if (safeEmail.includes("pos") || safeEmail.includes("caja") || safeEmail.includes("vendedor")) targetRole = "vendedor";
        else if (safeEmail.includes("promo")) targetRole = "promotora";
        else if (safeEmail.includes("rider") || safeEmail.includes("delivery")) targetRole = "rider";
        else if (safeEmail.includes("core") || safeEmail.includes("admin")) targetRole = "core";
        else if (cleanPhone.length >= 7 || safeEmail.includes("customer") || safeEmail.includes("cliente")) targetRole = "customer";
        else targetRole = "dueño"; // default demo persona
      }

      if (targetRole === "core") {
        demoUser = { role: "core", name: "El Arquitecto", avatar: db.kreatekCore?.avatar || "" };
      }
      if (targetRole === "promotora") {
        let list = db.promotoras || [];
        if (list.length === 0) {
          const newUser = { id: "demo-promotora", name: "Promotora Demo", email: safeEmail || "promotora@demo.com", password: "000", status: "active", walletBalanceUSD: 250 };
          setDb((prev: any) => ({ ...prev, promotoras: [newUser] }));
          list = [newUser];
        }
        demoUser = list.find((p: any) => (p.email && p.email.toLowerCase() === safeEmail)) || list[0];
      }
      if (targetRole === "dueño") {
        const list = db.clients || [];
        demoUser = list.find((c: any) => c.id === DEMO_COMMERCE_ID) || (safeEmail ? list.find((c: any) => (c.email && c.email.toLowerCase() === safeEmail) && (!c.password || c.password === "000")) : null) || DEMO_COMMERCE_CLIENT;
      }
      if (targetRole === "vendedor") {
        const list = db.vendedores || [];
        demoUser = list.find((v: any) => v.clientId === DEMO_COMMERCE_ID) || (safeEmail ? list.find((v: any) => (v.email && v.email.toLowerCase() === safeEmail) && (!v.password || v.password === "000")) : null) || DEMO_COMMERCE_VENDEDORES[0];
        if (demoUser && !demoUser.clientId) {
          demoUser = { ...demoUser, clientId: DEMO_COMMERCE_ID, merchantId: DEMO_COMMERCE_ID };
        }
      }
      if (targetRole === "rider") {
        const list = db.riders || [];
        demoUser = list.find((r: any) => r.id === "rider-demo-1") || (safeEmail ? list.find((r: any) => (r.email && r.email.toLowerCase() === safeEmail) && (!r.password || r.password === "000")) : null) || DEMO_COMMERCE_RIDERS[0];
      }
      if (targetRole === "customer") {
        let list = db.customers || [];
        if (list.length === 0) {
          const newUser = { id: "demo-customer", name: "Cliente Demo", phone: rawEmail || "04141234567", password: "000" };
          setDb((prev: any) => ({ ...prev, customers: [newUser] }));
          list = [newUser];
        }
        demoUser = list.find((c: any) => matchPhone(c.phone, rawEmail)) || list[0];
      }

      if (demoUser) {
        setCurrentUser({ ...demoUser, role: targetRole });
        setView(targetRole === "dueño" ? "client" : targetRole);
        showToast(`Modo Demostración Activado: ${demoUser.name || demoUser.company || "Test User"}`, "warning");
        return true;
      }
      showToast("No hay usuarios registrados para este rol. Crea uno primero.", "error");
      return false;
    }

    const configuredCorePass = process.env.NEXT_PUBLIC_CORE_PASSWORD;
    const isMasterCorePass = configuredCorePass 
      ? safePass === configuredCorePass 
      : (safePass === "199521" || safePass === "199521." || safePass === "ivory21");

    if (role === "core" || ((role === "universal" || !role) && isMasterCorePass)) {
      if (isMasterCorePass) {
        setCurrentUser({ role: "core", name: "El Arquitecto", avatar: db.kreatekCore?.avatar || "" });
        setView("core");
        showToast(`${KFS_BRAND.productAcronym} OS Accesado. Bienvenido, Arquitecto.`);
        return true;
      }
      
      const teamCandidate = db.kreatekCore?.team?.find(
        (m: any) => m.name.toLowerCase() === safeEmail
      );
      if (teamCandidate) {
        const hashedTeamPass = teamCandidate.password && teamCandidate.password !== safePass
          ? await hashPassword(safePass)
          : "";
        if (teamCandidate.password === safePass || (hashedTeamPass && teamCandidate.password === hashedTeamPass)) {
          setCurrentUser({
            role: "core",
            name: teamCandidate.name,
            isTeamMember: true,
            permissions: teamCandidate.permissions || [],
            avatar: ""
          });
          setView("core");
          showToast(`Acceso de Equipo Concedido: ${teamCandidate.name}`);
          return true;
        }
      }
      
      if (role === "core") {
        showToast("Credenciales de Arquitecto/Equipo incorrectas.", "error");
        return false;
      }
    }

    // Determine candidate login email for Supabase Auth
    const isCustomerRole = (role === "customer");
    const supabaseLoginEmail = isCustomerRole ? `${cleanPhone}@kfs-user.com` : safeEmail;

    // Helper for password matching
    const hashedPass = await hashPassword(safePass);
    const matchesPass = (userPass: string) => {
      if (!userPass) return false;
      return userPass === safePass || userPass === hashedPass || (isS25UltraOfflineMode() && safePass === "000");
    };

    // Attempt Supabase Auth
    let authSuccess = false;
    let authData: any = null;

    if (supabaseLoginEmail && supabaseLoginEmail.includes("@") && isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: supabaseLoginEmail,
          password: safePass,
        });
        if (!error && data?.user) {
          authSuccess = true;
          authData = data;
        }
      } catch (_e) {
        /* Local DB Fallback */
      }
    }

    // Helper to search in a specific role array
    const findInCollection = (items: any[] | undefined, targetRole: string, allowAuthMatch: boolean = false) => {
      if (!items || items.length === 0) return null;
      return items.find((item: any) => {
        const passMatch = matchesPass(item.password) || (item.tempPassword && item.tempPassword === safePass) || (allowAuthMatch && authSuccess);
        if (!passMatch) return false;

        const emailMatch = safeEmail && item.email && item.email.toLowerCase() === safeEmail;
        const phoneMatch = (rawEmail || cleanPhone) && matchPhone(item.phone || item.pagoMovil, rawEmail);
        const authMatch = allowAuthMatch && authSuccess && authData?.user?.email && item.email && item.email.toLowerCase() === authData.user.email.toLowerCase();

        return emailMatch || phoneMatch || authMatch;
      });
    };

    const findInDb = (database: any, targetRole: string, allowAuth: boolean = false) => {
      if (!database) return null;
      if (targetRole === "promotora") return findInCollection(database.promotoras, "promotora", allowAuth);
      if (targetRole === "dueño") return findInCollection(database.clients, "dueño", allowAuth);
      if (targetRole === "vendedor") return findInCollection(database.vendedores, "vendedor", allowAuth);
      if (targetRole === "rider") return findInCollection(database.riders, "rider", allowAuth);
      if (targetRole === "customer") return findInCollection(database.customers, "customer", allowAuth);
      return null;
    };

    // 1. Search in local memory (selected role first, then fallback across all roles)
    let foundUser: any = null;
    let detectedRole = role;

    if (role !== "universal") {
      foundUser = findInDb(db, role, authSuccess);
    }

    if (!foundUser) {
      const allRoles = ["dueño", "customer", "promotora", "rider", "vendedor"];
      for (const r of allRoles) {
        if (r === role && role !== "universal") continue;
        const candidate = findInDb(db, r, authSuccess);
        if (candidate) {
          foundUser = candidate;
          detectedRole = r;
          break;
        }
      }
    }

    // 2. Cloud Fallback Search (if user registered on another device, or local state was cached before registration)
    if (!foundUser && isSupabaseConfigured) {
      try {
        // A. Inspect central snapshot from kfs_store_states
        const { data: storeStateData } = await supabase
          .from("kfs_store_states")
          .select("db_state")
          .eq("id", "kfs-general-db-prod")
          .maybeSingle();

        const remoteDb = storeStateData?.db_state;
        if (remoteDb) {
          if (role !== "universal") {
            foundUser = findInDb(remoteDb, role, authSuccess);
          }
          if (!foundUser) {
            const allRoles = ["dueño", "customer", "promotora", "rider", "vendedor"];
            for (const r of allRoles) {
              if (r === role && role !== "universal") continue;
              const cand = findInDb(remoteDb, r, authSuccess);
              if (cand) {
                foundUser = cand;
                detectedRole = r;
                break;
              }
            }
          }
        }

        // B. If still not found, check relational tables directly (clients, customers, promotoras, riders)
        if (!foundUser) {
          if (safeEmail || cleanPhone) {
            let clientQuery = supabase.from("clients").select("*");
            if (safeEmail && cleanPhone) {
              clientQuery = clientQuery.or(`email.ilike.${safeEmail},phone.eq.${rawEmail}`);
            } else if (safeEmail) {
              clientQuery = clientQuery.ilike("email", safeEmail);
            } else {
              clientQuery = clientQuery.eq("phone", rawEmail);
            }
            const { data: clientRow } = await clientQuery.maybeSingle();
            if (clientRow && (matchesPass(clientRow.password) || authSuccess)) {
              foundUser = clientRow.raw_data ? { ...clientRow.raw_data, ...clientRow } : clientRow;
              detectedRole = "dueño";
            }
          }
        }

        if (!foundUser) {
          if (safeEmail || cleanPhone) {
            let custQuery = supabase.from("customers").select("*");
            if (safeEmail && cleanPhone) {
              custQuery = custQuery.or(`email.ilike.${safeEmail},phone.eq.${rawEmail}`);
            } else if (safeEmail) {
              custQuery = custQuery.ilike("email", safeEmail);
            } else {
              custQuery = custQuery.eq("phone", rawEmail);
            }
            const { data: custRow } = await custQuery.maybeSingle();
            if (custRow && (matchesPass(custRow.password) || authSuccess)) {
              foundUser = custRow.raw_data ? { ...custRow.raw_data, ...custRow } : custRow;
              detectedRole = "customer";
            }
          }
        }

        if (!foundUser) {
          if (safeEmail || cleanPhone) {
            let promoQuery = supabase.from("promotoras").select("*");
            if (safeEmail && cleanPhone) {
              promoQuery = promoQuery.or(`email.ilike.${safeEmail},phone.eq.${rawEmail}`);
            } else if (safeEmail) {
              promoQuery = promoQuery.ilike("email", safeEmail);
            } else {
              promoQuery = promoQuery.eq("phone", rawEmail);
            }
            const { data: promoRow } = await promoQuery.maybeSingle();
            if (promoRow && (matchesPass(promoRow.password) || authSuccess)) {
              foundUser = promoRow.raw_data ? { ...promoRow.raw_data, ...promoRow } : promoRow;
              detectedRole = "promotora";
            }
          }
        }

        if (!foundUser) {
          if (safeEmail || cleanPhone) {
            let riderQuery = supabase.from("riders").select("*");
            if (safeEmail && cleanPhone) {
              riderQuery = riderQuery.or(`email.ilike.${safeEmail},phone.eq.${rawEmail}`);
            } else if (safeEmail) {
              riderQuery = riderQuery.ilike("email", safeEmail);
            } else {
              riderQuery = riderQuery.eq("phone", rawEmail);
            }
            const { data: riderRow } = await riderQuery.maybeSingle();
            if (riderRow && (matchesPass(riderRow.password) || authSuccess)) {
              foundUser = riderRow.raw_data ? { ...riderRow.raw_data, ...riderRow } : riderRow;
              detectedRole = "rider";
            }
          }
        }

        // C. If found in cloud, immediately hydrate local db, localStorage and IndexedDB
        if (foundUser) {
          const collectionKey = detectedRole === "dueño" ? "clients" : (detectedRole === "customer" ? "customers" : (detectedRole === "promotora" ? "promotoras" : (detectedRole === "rider" ? "riders" : "vendedores")));
          
          // SQL DIRECT HYDRATION (Bypass JSON)
          let relationalData: any = null;
          try {
             relationalData = await fetchUserRelationalState({ ...foundUser, role: detectedRole });
          } catch(e) { console.warn("Relational SQL hydration failed", e); }

          setDb((prevDb: any) => {
            const list = prevDb[collectionKey] || [];
            const idx = list.findIndex((x: any) => x.id === foundUser.id || (safeEmail && x.email && x.email.toLowerCase() === safeEmail));
            const updatedList = idx >= 0 
              ? list.map((x: any, i: number) => i === idx ? { ...x, ...foundUser } : x)
              : [...list, foundUser];
            
            const newDb = { ...prevDb, [collectionKey]: updatedList };

            // Merge SQL Relational Data directly into memory
            if (relationalData) {
               if (relationalData.products?.length > 0) {
                 const pMap = new Map((newDb.products || []).map((p:any) => [p.id, p]));
                 relationalData.products.forEach((p:any) => pMap.set(p.id, p));
                 newDb.products = Array.from(pMap.values());
               }
               if (relationalData.transactions?.length > 0) {
                 const tMap = new Map((newDb.transactions || []).map((t:any) => [t.id, t]));
                 relationalData.transactions.forEach((t:any) => tMap.set(t.id, t));
                 newDb.transactions = Array.from(tMap.values());
               }
            }

            try {
              localStorage.setItem("kfs_os_db_prod", JSON.stringify(newDb));
            } catch (_) {}
            return newDb;
          });
        }
      } catch (cloudErr) {
        console.warn("[handleLogin] Cloud fallback query notice:", cloudErr);
      }
    }

    // 2B. Universal Cloud Sync Hub Fallback (Automatic multi-device discovery)
    if (!foundUser) {
      try {
        const cloudRes = await fetch("/api/kfs/sync", { cache: "no-store" });
        if (cloudRes.ok) {
          const cloudData = await cloudRes.json();
          const remoteDb = cloudData?.db_state;
          if (remoteDb) {
            if (role !== "universal") {
              foundUser = findInDb(remoteDb, role, authSuccess);
            }
            if (!foundUser) {
              const allRoles = ["dueño", "customer", "promotora", "rider", "vendedor"];
              for (const r of allRoles) {
                if (r === role && role !== "universal") continue;
                const cand = findInDb(remoteDb, r, authSuccess);
                if (cand) {
                  foundUser = cand;
                  detectedRole = r;
                  break;
                }
              }
            }
            if (foundUser) {
              setDb((prevDb: any) => mergeIncomingDb(prevDb, remoteDb, currentUserRef.current));
            }
          }
        }
      } catch (err) {
        console.warn("[handleLogin] Universal Cloud Hub fallback query notice:", err);
      }
    }

    if (foundUser) {
      if (authSuccess && authData?.user?.id) {
        foundUser.auth_user_id = authData.user.id;
      }
      setCurrentUser({ ...foundUser, role: detectedRole });
      setView(detectedRole === "dueño" ? "client" : detectedRole);
      showToast(`Bienvenido de nuevo, ${foundUser.name || foundUser.company || "Usuario"}`);
      
      if ("Notification" in window && Notification.permission !== "granted") {
        Notification.requestPermission();
      }
      return true;
    }

    showToast("Credenciales inválidas. Por favor verifica tu correo/teléfono y contraseña.", "error");
    return false;
  };

  const hashPassword = async (password: string) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      return data.hash || "";
    } catch {
      return "";
    }
  };

  const logAction = (actor: string, action: string, details: string) => {
    setDb((prev: any) => ({
      ...prev,
      auditLogs: [...(prev.auditLogs || []), {
        id: `log${Date.now()}`,
        date: new Date().toISOString(),
        actor,
        action,
        details
      }]
    }));
  };

  const createTicket = (clientId: string, subject: string, description: string) => {
    setDb((prev: any) => ({
      ...prev,
      supportTickets: [...(prev.supportTickets || []), {
        id: `tkt${Date.now()}`,
        clientId,
        subject,
        description,
        status: "open",
        createdAt: new Date().toISOString(),
        messages: [{ author: "Sistema", text: "Ticket creado. Un agente te atenderá pronto.", date: new Date().toISOString() }]
      }]
    }));
    showToast("Ticket de Soporte creado con éxito.");
  };

  const replyTicket = (ticketId: string, author: string, message: string) => {
    setDb((prev: any) => ({
      ...prev,
      supportTickets: prev.supportTickets.map((t: any) => 
        t.id === ticketId ? { ...t, messages: [...t.messages, { author, text: message, date: new Date().toISOString() }] } : t
      )
    }));
    showToast("Respuesta enviada.");
  };

  const closeTicket = (ticketId: string) => {
    setDb((prev: any) => ({
      ...prev,
      supportTickets: prev.supportTickets.map((t: any) => 
        t.id === ticketId ? { ...t, status: "closed" } : t
      )
    }));
    showToast("Ticket cerrado.");
  };

  const fundWallet = (clientId: string, amountUSD: number) => {
    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) => 
        c.id === clientId ? { ...c, walletBalanceUSD: (c.walletBalanceUSD || 0) + amountUSD } : c
      )
    }));
    logAction("System", "WALLET_FUND", `Comercio ${clientId} recargó $${amountUSD}`);
    showToast(`Billetera recargada con $${amountUSD}`, "success");
  };

  const transferKFSPoints = (userId: string, collectionName: string, amount: number) => {
    setDb((prev: any) => {
      const collection = prev[collectionName];
      if (!collection) return prev;
      
      const newExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days expiry

      return {
        ...prev,
        [collectionName]: collection.map((u: any) => 
          u.id === userId ? { 
            ...u, 
            k_points_balance: (u.k_points_balance || 0) + amount,
            k_points_expiry: newExpiry
          } : u
        )
      };
    });
    logAction("Arquitecto", "EMIT_KFS_POINTS", `Emisión/Transferencia de ${amount} ${KFS_BRAND.economy.currency} a ${userId} en ${collectionName}`);
    showToast(`Se han transferido ${amount} ${KFS_BRAND.economy.currency} exitosamente.`, "success");
  };

  const requestTopUp = async (userId: string, userType: 'client' | 'customer', amountUSD: number, paymentReference: string, screenshotBase64: string) => {
    const screenshotUrl = screenshotBase64 && screenshotBase64.startsWith("data:")
      ? await uploadAsset(`topups/${userId}_${Date.now()}.png`, screenshotBase64)
      : screenshotBase64;

    setDb((prev: any) => ({
      ...prev,
      topups: [...(prev.topups || []), {
        id: `topup_${Date.now()}`,
        userId,
        userType,
        amountUSD,
        paymentReference,
        screenshotBase64: screenshotUrl,
        status: "pending",
        timestamp: new Date().toISOString()
      }]
    }));
    showToast("Recarga solicitada. En espera de validación.", "success");
  };

  const validateTopUp = (topupId: string, status: 'approved' | 'rejected', approverId: string) => {
    setDb((prev: any) => {
      const topup = (prev.topups || []).find((t: any) => t.id === topupId);
      if (!topup || topup.status !== 'pending') return prev;

      if (status === 'approved') {
        if (topup.userType === 'client') {
          prev.clients = (prev.clients || []).map((c: any) => 
            c.id === topup.userId ? { ...c, walletBalanceUSD: (c.walletBalanceUSD || 0) + topup.amountUSD } : c
          );
        } else {
          // Customer logic with {KFS_BRAND.economy.currency}
          let bonusKP = 0;
          let promoterCommissionUSD = 0;

          if (topup.amountUSD === 5) {
            bonusKP = 2000;
            promoterCommissionUSD = 1.00;
          } else if (topup.amountUSD === 10) {
            bonusKP = 5000;
            promoterCommissionUSD = 1.50;
          } else if (topup.amountUSD === 20) {
            bonusKP = 12000;
            promoterCommissionUSD = 2.00;
          }
          const expiryDateStr = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString();

          prev.customers = (prev.customers || []).map((c: any) => {
            if (c.id === topup.userId) {
              const targetPromoterId = c.referred_by_promoter_id;
              if (targetPromoterId && promoterCommissionUSD > 0) {
                const rateUSD = prev.rates?.USD || 745.64;
                const rateEUR = prev.rates?.EUR || 805.29;
                const commissionEUR = (promoterCommissionUSD * rateUSD) / rateEUR;
                prev.promotoras = (prev.promotoras || []).map((p: any) => 
                  p.id === targetPromoterId ? { ...p, passiveEarningsEUR: (p.passiveEarningsEUR || 0) + commissionEUR } : p
                );
              }

              // 🎁 LÓGICA CÓDIGO PROMO 1000: Si usó código 1000 y recarga $2.00 USD o más
              const isPromo1000Match = (c.promoCode === "1000" || c.promoBonusEligible) && topup.amountUSD >= 2.00 && !c.promoBonusClaimed;
              const promoBonusAxis = isPromo1000Match ? 2000 : 0;
              const totalBonusPoints = bonusKP + promoBonusAxis;

              if (isPromo1000Match) {
                setTimeout(() => showToast("🎉 ¡Bono Código 1000 Reclamado! +2,000 Axis Points acreditados por tu recarga de $2.00 USD.", "success"), 250);
              }

              return {
                ...c,
                real_balance: (c.real_balance || 0) + topup.amountUSD,
                k_points_balance: (c.k_points_balance || 0) + totalBonusPoints,
                k_points_expiry: totalBonusPoints > 0 ? expiryDateStr : c.k_points_expiry,
                promoBonusClaimed: isPromo1000Match ? true : (c.promoBonusClaimed || false)
              };
            }
            return c;
          });
        }
        setTimeout(() => showToast(`Recarga aprobada. +$${topup.amountUSD.toFixed(2)} USD`, "success"), 100);
      } else {
        setTimeout(() => showToast("Recarga rechazada.", "error"), 100);
      }

      return {
        ...prev,
        topups: (prev.topups || []).map((t: any) =>
          t.id === topupId ? { ...t, status, approverId, validatedAt: new Date().toISOString() } : t
        )
      };
    });
  };

  const fundCustomerWallet = async (customerId: string, amountUSD: number, gateway: string) => {
    try {
      const res = await fetch("/api/kfs/fund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId, amountUSD, gateway })
      });
      
      if (!res.ok) throw new Error("API call failed");
      
      const data = await res.json();
      if (data.success) {
        logAction("System", `FUND_CUSTOMER_${gateway.toUpperCase()}`, `Usuario ${customerId} recargó $${amountUSD} via ${gateway}`);
        showToast(`Recarga de $${amountUSD} acreditada vía ${gateway}.`, "success");
        return;
      }
    } catch (err) {
      console.warn("Backend API failed, falling back to local simulation.", err);
    }

    // Local Fallback si el API falla o no está disponible
    setDb((prev: any) => {
      let updatedCustomers = prev.customers || [];
      const customer = updatedCustomers.find((c: any) => c.id === customerId);
      if (!customer) return prev;

      let referringCustomerBonusId = null;
      let referringPromoterBonusId = null;

      if (!customer.hasRecharged) {
         if (customer.referred_by_customer_id) {
           referringCustomerBonusId = customer.referred_by_customer_id;
         }
         if (customer.referred_by_promoter_id && amountUSD >= 5) {
           referringPromoterBonusId = customer.referred_by_promoter_id;
         }
      }

      updatedCustomers = updatedCustomers.map((c: any) => {
        if (c.id === customerId) {
          return { ...c, real_balance: (c.real_balance || 0) + amountUSD, hasRecharged: true };
        }
        if (c.id === referringCustomerBonusId) {
           return { ...c, k_points_balance: (c.k_points_balance || 0) + 500, k_points_expiry: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString() };
        }
        return c;
      });

      let updatedPromotoras = prev.promotoras || [];
      if (referringPromoterBonusId) {
        updatedPromotoras = updatedPromotoras.map((p: any) => {
          if (p.id === referringPromoterBonusId) {
            return { 
              ...p, 
              customerAcquisitionBonusUSD: (p.customerAcquisitionBonusUSD || 0) + 1,
              earningsEUR: (p.earningsEUR || 0) + (1 * rates.USD) / rates.EUR
            };
          }
          return p;
        });
      }

      return {
        ...prev,
        customers: updatedCustomers,
        promotoras: updatedPromotoras
      };
    });
    
    logAction("System", `FUND_CUSTOMER_${gateway.toUpperCase()}`, `Usuario ${customerId} recargó $${amountUSD} via ${gateway}`);
    showToast(`Recarga de $${amountUSD} acreditada vía ${gateway} (Offline Mode).`, "success");
  };



  const convertAsset = (customerId: string, fromType: 'real_balance' | 'k_point_cash_balance', amount: number) => {
    setDb((prev: any) => {
      const updatedCustomers = prev.customers || [];
      const customer = updatedCustomers.find((c: any) => c.id === customerId);
      if (!customer) return prev;

      if (fromType === 'real_balance') {
        const currentReal = customer.real_balance || 0;
        if (currentReal < amount) {
          showToast("Reserva Central (USD) insuficiente.", "error");
          return prev;
        }
        const netAmount = amount * 0.99; // 1% fee
        customer.real_balance = currentReal - amount;
        customer.k_point_cash_balance = (customer.k_point_cash_balance || 0) + netAmount;
        showToast(`Convertiste $${amount} a ${netAmount} Axis Cash con 1% fee.`, "success");
      } else if (fromType === 'k_point_cash_balance') {
        const currentCash = customer.k_point_cash_balance || 0;
        if (currentCash < amount) {
          showToast("Axis Cash insuficiente.", "error");
          return prev;
        }
        const netAmount = amount * 0.99; // 1% fee
        const kPointsMinted = netAmount * 1000;
        customer.k_point_cash_balance = currentCash - amount;
        customer.k_points_balance = (customer.k_points_balance || 0) + kPointsMinted;
        showToast(`Convertiste ${amount} Axis Cash a ${kPointsMinted} Axis Points con 1% fee.`, "success");
      }

      return { ...prev, customers: [...updatedCustomers] };
    });
  };

  const claimFlowMaster = (customerId: string) => {
    setDb((prev: any) => {
      const updatedCustomers = prev.customers || [];
      const customerIndex = updatedCustomers.findIndex((c: any) => c.id === customerId);
      if (customerIndex === -1) return prev;

      updatedCustomers[customerIndex] = {
        ...updatedCustomers[customerIndex],
        isFlowMaster: true
      };

      showToast("¡Felicidades! Eres oficialmente un FlowMaster. Exento de AOF y fees preferenciales activados.", "success");
      return { ...prev, customers: [...updatedCustomers] };
    });
  };

  const trimLocalDatabase = () => {
    setDb((prev: any) => {
      const now = Date.now();
      const thirtyDaysMs = 30 * 24 * 60 * 60 * 1000;
      
      const recentTransactions = (prev.transactions || []).filter((tx: any) => {
        const txTime = new Date(tx.timestamp).getTime();
        return (now - txTime) < thirtyDaysMs;
      });

      const recentOrders = (prev.orders || []).filter((order: any) => {
        const orderTime = new Date(order.createdAt).getTime();
        return (now - orderTime) < thirtyDaysMs || order.status === 'pending';
      });

      // Se guardan las descartadas en archive array simulando Paginación Backend
      const archivedCount = (prev.transactions?.length || 0) - recentTransactions.length;
      if (archivedCount > 0) {
        console.log(`[LAZY LOADING]: Archivadas ${archivedCount} transacciones antiguas para liberar memoria RAM.`);
      }

      return {
        ...prev,
        transactions: recentTransactions,
        orders: recentOrders
      };
    });
  };

  const registerCustomer = async (phone: string, password: string, name: string, referralCode?: string, kycPhoto?: string, kycCedula?: string, kycAddress?: string, promoCode?: string, termsAudit?: any) => {
    const cleanPhone = phone.replace(/[^0-9]/g, "");
    const existing = db.customers?.find((c: any) => {
      const cPhone = (c.phone || "").replace(/[^0-9]/g, "");
      return cPhone && (cPhone === cleanPhone || (cPhone.length >= 7 && cleanPhone.slice(-7) === cPhone.slice(-7)));
    });
    if (existing) {
      const hashedPass = await hashPassword(password || "");
      if (!existing.password || existing.password === password || existing.password === hashedPass || (existing.id === DEMO_COMMERCE_ID && password === "000")) {
        setCurrentUser({ ...existing, role: "customer" });
        setView("customer");
        showToast(`Bienvenido de nuevo, ${existing.name}!`, "success");
        return;
      }
      showToast("Este número de teléfono ya está registrado.", "error");
      return;
    }

    try {
      const pseudoEmail = `${phone.replace(/[^0-9]/g, '')}@kfs-user.com`;
      await supabase.auth.signUp({
        email: pseudoEmail,
        password: password,
        options: { data: { full_name: name, role: "customer", phone } }
      });
    } catch (_e: any) {
      /* Background sync fallback */
    }

    let referred_by_promoter_id = null;
    let referred_by_merchant_id = null;
    let referred_by_customer_id = null;

    if (referralCode) {
      const isPromotora = db.promotoras?.find((p: any) => p.id === referralCode || p.referralCode === referralCode);
      const isMerchant = db.clients?.find((c: any) => c.id === referralCode || c.referralCode === referralCode);
      const isCustomer = db.customers?.find((c: any) => c.id === referralCode || c.referralCode === referralCode);

      if (isPromotora) referred_by_promoter_id = isPromotora.id;
      else if (isMerchant) referred_by_merchant_id = isMerchant.id;
      else if (isCustomer) referred_by_customer_id = isCustomer.id;
    }

    // ── KYC: Upload images to Supabase Storage (avoids heavy base64 in DB) ──
    let photoUrl  = kycPhoto  || '';
    let cedulaUrl = kycCedula || '';
    try {
      const { uploadAsset } = await import('./supabase');
      if (kycPhoto  && kycPhoto.startsWith('data:'))  photoUrl  = await uploadAsset(`customers/${phone}-photo.jpg`,  kycPhoto);
      if (kycCedula && kycCedula.startsWith('data:')) cedulaUrl = await uploadAsset(`customers/${phone}-cedula.jpg`, kycCedula);
    } catch (_e) { /* Network issue — keep base64 as fallback */ }

    const cleanPromoCode = (promoCode || "1000").trim();

    const newCustomer = {
      id: `cust_${Date.now()}`,
      phone,
      password: await hashPassword(password),
      name,
      real_balance: 0,
      k_point_cash_balance: 0, // [NEW] White Paper: Dinero Pro
      k_points_balance: 0, // (Normal)
      k_point_bonus_balance: 0, // [NEW] White Paper: Bonos intransferibles
      k_points_expiry: null,
      k_point_bonus_expiry: null, // [NEW] Expira en 7 días
      referred_by_promoter_id,
      referred_by_merchant_id,
      referred_by_customer_id,
      kyc_photo: photoUrl,
      kyc_id_card_img: cedulaUrl,
      kyc_address: kycAddress || "",
      kyc_status: "verified",
      promoCode: cleanPromoCode,
      promoBonusEligible: cleanPromoCode === "1000",
      promoBonusClaimed: false,
      termsAudit: termsAudit || null,
      createdAt: new Date().toISOString()
    };

    setDb((prev: any) => {
      let updatedClients = prev.clients || [];
      if (referred_by_merchant_id) {
        updatedClients = updatedClients.map((c: any) => 
          c.id === referred_by_merchant_id ? { ...c, onboardedUsers: (c.onboardedUsers || 0) + 1 } : c
        );
      }
      let updatedCustomers = prev.customers || [];
      if (referred_by_customer_id) {
        updatedCustomers = updatedCustomers.map((c: any) => 
          c.id === referred_by_customer_id ? { ...c, referralCount: (c.referralCount || 0) + 1 } : c
        );
      }
      return {
        ...prev,
        clients: updatedClients,
        customers: [...updatedCustomers, newCustomer]
      };
    });

    syncSingleCustomer(newCustomer);

    setCurrentUser({ ...newCustomer, role: "customer" });
    setView("customer");
    showToast(`Cuenta creada exitosamente. Bienvenido ${name}!`);
  };

  const resolveClientMonthlyFeeUSD = (client: any): number => {
    const isDigitalOnly =
      client?.business_preset === "AXIS-ONLY" ||
      client?.subscription?.plan === "exclusive_digital_20" ||
      client?.subscription?.plan_type === "exclusive_digital_20";
    const defaultFee = isDigitalOnly ? 20.0 : 30.0;
    const rawFee = client?.subscription?.monthly_fee_usd ?? client?.subscription?.costUSD;
    if (typeof rawFee === "number" && rawFee > 0 && rawFee !== 100 && rawFee !== 6) {
      return rawFee;
    }
    return defaultFee;
  };

  const processMonthlyBilling = (clientId: string) => {
    const clientSnap = (db.clients || []).find((c: any) => c.id === clientId);
    const snapFeeUSD = resolveClientMonthlyFeeUSD(clientSnap);

    setDb((prev: any) => {
      const client = (prev.clients || []).find((c: any) => c.id === clientId);
      const costUSD = resolveClientMonthlyFeeUSD(client);

      if (!client || (client.walletBalanceUSD || 0) < costUSD) {
        return {
          ...prev,
          clients: (prev.clients || []).map((c: any) => c.id === clientId ? { 
            ...c, 
            subscription: { 
              ...(c.subscription || {}), 
              status: "past_due",
              payment_status: "overdue"
            } 
          } : c)
        };
      }
      
      const newNextMonth = new Date();
      newNextMonth.setMonth(newNextMonth.getMonth() + 1);
      
      const splitUSD = costUSD / 2;
      const splitEUR = (splitUSD * rates.USD) / rates.EUR;

      const updatedPromotoras = (prev.promotoras || []).map((p: any) => 
        p.id === client.promotoraId ? { ...p, passiveEarningsEUR: (p.passiveEarningsEUR || 0) + splitEUR } : p
      );

      const updatedClients = (prev.clients || []).map((c: any) => 
        c.id === clientId ? { 
          ...c, 
          walletBalanceUSD: Math.max(0, (c.walletBalanceUSD || 0) - costUSD),
          subscription: { 
            ...(c.subscription || {}), 
            monthly_fee_usd: costUSD,
            costUSD,
            status: "active", 
            payment_status: "settled",
            is_trial_active: false,
            nextBillingDate: newNextMonth.toISOString() 
          }
        } : c
      );

      return {
        ...prev,
        clients: updatedClients,
        promotoras: updatedPromotoras,
        kreatekCore: { ...prev.kreatekCore, earningsEUR: (prev.kreatekCore?.earningsEUR || 0) + splitEUR }
      };
    });
    
    // Safety check for logs
    setTimeout(() => {
      const clientForCost = db.clients.find((c: any) => c.id === clientId);
      const costForAction = resolveClientMonthlyFeeUSD(clientForCost);
      logAction("System", "AUTO_BILLING", `Se dedujeron $${costForAction.toFixed(2)} USD a ${clientId}. Ganancias repartidas.`);
    }, 100);

    showToast(`Ciclo de Facturación Procesado ($${snapFeeUSD.toFixed(2)} USD)`, "success");
  };

  const requestPayout = async (amountUSD: number, bankDetails: string) => {
    if (!currentUser || (currentUser.role !== 'dueño' && currentUser.role !== 'client' && currentUser.role !== 'comercio' && currentUser.role !== 'b2b' && currentUser.role !== 'promotora')) {
      showToast("No autorizado para liquidación de fondos.", "error");
      return Promise.reject("Not authorized");
    }

    try {
      const res = await fetch("/api/kfs/vault/payout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, role: currentUser.role, amountUSD, bankDetails })
      });
      
      const data = await res.json();
      if (data.success) {
        showToast("Solicitud de liquidación comercial enviada. Pendiente de aprobación.", "success");
        
        const ledgerEntry = {
          id: `ledger_${Date.now()}`,
          timestamp: new Date().toISOString(),
          type: "COMMERCIAL_PAYOUT",
          description: "Liquidación Comercial de Ventas",
          amountUSD,
          userId: currentUser.id,
          role: currentUser.role,
          bankDetails
        };

        const auditLog = {
          id: `log${Date.now()}`,
          date: new Date().toISOString(),
          actor: currentUser.id,
          action: "COMMERCIAL_PAYOUT_REQUESTED",
          details: `Liquidación Comercial de Ventas por $${amountUSD} USD solicitada para ${currentUser.role} ${currentUser.id}.`
        };

        setDb((prev: any) => {
           let updatedClients = prev.clients || [];
           let updatedPromotoras = prev.promotoras || [];
           
           const totalToDeductUSD = Number((amountUSD * 1.02).toFixed(2)); // 2% Withdrawal Fee matched with server
           const usdToEurRatio = (rates.USD && rates.EUR) ? (rates.USD / rates.EUR) : (1 / 1.08);
           const amountEUR = Number((amountUSD * usdToEurRatio).toFixed(2));
           const totalToDeductEUR = Number((totalToDeductUSD * usdToEurRatio).toFixed(2));

           if (currentUser.role === 'dueño' || currentUser.role === 'client' || currentUser.role === 'comercio' || currentUser.role === 'b2b') {
             updatedClients = updatedClients.map((c: any) => {
               if (c.id !== currentUser.id) return c;
               const walletBal = c.walletBalanceUSD || 0;
               const salesBal = c.salesUSD || 0;
               let rem = totalToDeductUSD;
               const newWallet = Math.max(0, walletBal - rem);
               rem -= (walletBal - newWallet);
               const newSales = Math.max(0, salesBal - rem);
               return {
                 ...c,
                 walletBalanceUSD: Number(newWallet.toFixed(2)),
                 salesUSD: Number(newSales.toFixed(2)),
                 pendingPayoutUSD: Number(((c.pendingPayoutUSD || 0) + amountUSD).toFixed(2))
               };
             });
             const uWallet = currentUser.walletBalanceUSD || 0;
             const uSales = currentUser.salesUSD || 0;
             let uRem = totalToDeductUSD;
             const nextUWallet = Math.max(0, uWallet - uRem);
             uRem -= (uWallet - nextUWallet);
             const nextUSales = Math.max(0, uSales - uRem);
             setCurrentUser({
               ...currentUser,
               walletBalanceUSD: Number(nextUWallet.toFixed(2)),
               salesUSD: Number(nextUSales.toFixed(2)),
               pendingPayoutUSD: Number(((currentUser.pendingPayoutUSD || 0) + amountUSD).toFixed(2))
             });
           } else {
             updatedPromotoras = updatedPromotoras.map((p: any) => p.id === currentUser.id ? { ...p, passiveEarningsEUR: Number(Math.max(0, (p.passiveEarningsEUR || 0) - totalToDeductEUR).toFixed(2)), pendingPayoutEUR: Number(((p.pendingPayoutEUR || 0) + amountEUR).toFixed(2)) } : p);
             setCurrentUser({ ...currentUser, passiveEarningsEUR: Number(Math.max(0, (currentUser.passiveEarningsEUR || 0) - totalToDeductEUR).toFixed(2)), pendingPayoutEUR: Number(((currentUser.pendingPayoutEUR || 0) + amountEUR).toFixed(2)) });
           }

           return { 
             ...prev, 
             clients: updatedClients, 
             promotoras: updatedPromotoras, 
             payouts: [...(prev.payouts || []), { 
               id: data.payoutId || `payout_${Date.now()}`, 
               userId: currentUser.id, 
               role: currentUser.role, 
               amountUSD, 
               bankDetails, 
               status: 'pending', 
               type: 'Liquidación Comercial de Ventas',
               createdAt: new Date().toISOString() 
             }],
             kfsNetworkLedger: [...(prev.kfsNetworkLedger || []), ledgerEntry],
             auditLogs: [...(prev.auditLogs || []), auditLog]
           };
        });
      } else {
        showToast(data.error || "Error al solicitar liquidación", "error");
        return Promise.reject(data.error);
      }
      return data;
    } catch (err) {
      showToast("Error de conexión con el servidor de pagos", "error");
      return Promise.reject(err);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setView("login");
    if (typeof window !== "undefined") {
      try {
        sessionStorage.removeItem("kfs_demo_session");
      } catch {}
      localStorage.removeItem("kfs_os_current_user");
      localStorage.setItem("kfs_os_active_view", "login");
      const p = window.location.pathname;
      if (p && p !== "/" && p !== "") {
        window.location.href = "/#login";
      }
    }
  };

  const registerFreeUser = async (clientData: any, promotoraId: string) => {
    const avatarUrl = clientData.avatar && clientData.avatar.startsWith("data:")
      ? await uploadAsset(`avatars/client_${Date.now()}.png`, clientData.avatar)
      : clientData.avatar;

    const kycUrl = clientData.kycCedula && clientData.kycCedula.startsWith("data:")
      ? await uploadAsset(`kyc/client_cedula_${Date.now()}.png`, clientData.kycCedula)
      : clientData.kycCedula;

    const newClient = {
      ...clientData,
      avatar: avatarUrl,
      password: await hashPassword(clientData.password),
      id: `c${Date.now()}`,
      salesUSD: 0,
      promotoraId,
      rating: 5.0,
      reviewCount: 0,
      isOnboarded: false,
      acceptedToS: true,
      kycDocumentUrl: "",
      kyc_photo: clientData.kycPhoto || "",
      kyc_id_card_img: kycUrl || "",
      kyc_address: clientData.kycAddress || "",
      kyc_status: "verified",
      walletBalanceUSD: 0,
      // Freemium Implementation
      account_tier: "free",
      is_k_points_locked: true,
      k_points_balance: 2000,
      real_balance: 0,
      subscription: clientData.subscription || {
        plan_type: clientData.business_preset === 'AXIS-ONLY' ? 'exclusive_digital_20' : 'exclusive_full_30',
        monthly_fee_usd: clientData.business_preset === 'AXIS-ONLY' ? 20.00 : 30.00,
        costUSD: clientData.business_preset === 'AXIS-ONLY' ? 20.00 : 30.00,
        contract_duration_days: 90,
        billing_day_of_month: 5,
        contract_start_date: new Date().toISOString(),
        contract_end_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        is_trial_active: true,
        payment_status: 'settled',
        cancellation_pending: false,
        status: 'active'
      },
      createdAt: new Date().toISOString(),
    };

    logAction("System", "REGISTER_FREE_CLIENT", `Usuario Freemium registrado: ${clientData.company} bajo promotora: ${promotoraId}`);

    setDb((prev: any) => {
      // Regla 5: Promotora NO gana comisión en registro gratuito
      return {
        ...prev,
        clients: [...prev.clients, newClient]
      };
    });

    syncSingleClient(newClient);

    showToast("Comercio Freemium registrado con éxito. Bono de 2000 Axis Points otorgado (Bloqueado).", "success");
    if (view !== "promotora" && view !== "core") {
      setCurrentUser({ ...newClient, role: "dueño" });
      setView("client");
    } else if (view !== "promotora") {
      setView("login");
    }
    return newClient;
  };

  const registerCommerceWithOffer = async (clientData: any, offerType: "demo" | "pionero" | "full" | "digital") => {
    const isDigital = offerType === "digital" || clientData.business_preset === "AXIS-ONLY";
    const resolvedPreset = isDigital ? "AXIS-ONLY" : (clientData.business_preset || "RETAIL-QUICK");
    const offerFeeUSD = isDigital ? 20.00 : 30.00;
    const planLabel = isDigital ? "Solo Digital ($20/mes)" : "Todo Incluido ($30/mes)";

    const newClient = {
      ...clientData,
      business_preset: resolvedPreset,
      password: await hashPassword(clientData.password),
      id: `c${Date.now()}`,
      salesUSD: 0,
      promotoraId: "arquitecto",
      rating: 5.0,
      reviewCount: 0,
      isOnboarded: true,
      acceptedToS: true,
      kycDocumentUrl: "",
      kyc_status: "verified",
      walletBalanceUSD: 0,
      account_tier: offerType,
      is_k_points_locked: false,
      k_points_balance: 0,
      real_balance: 0,
      subscription: clientData.subscription || {
        plan_type: isDigital ? 'exclusive_digital_20' : 'exclusive_full_30',
        plan: isDigital ? 'exclusive_digital_20' : 'exclusive_full_30',
        monthly_fee_usd: offerFeeUSD,
        costUSD: offerFeeUSD,
        contract_duration_days: 90,
        billing_day_of_month: 5,
        contract_start_date: new Date().toISOString(),
        contract_end_date: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
        is_trial_active: true,
        payment_status: 'settled',
        cancellation_pending: false,
        status: 'active'
      },
      createdAt: new Date().toISOString(),
    };

    logAction("System", "REGISTER_COMMERCE_OFFER", `Comercio registrado: ${clientData.company} bajo oferta: ${planLabel}`);

    setDb((prev: any) => ({
      ...prev,
      clients: [...(prev.clients || []), newClient]
    }));

    syncSingleClient(newClient);

    showToast(`¡Bienvenido! Tu comercio ha sido activado con Oferta Exclusiva ${planLabel}.`, "success");
    setCurrentUser({ ...newClient, role: "dueño" });
    setView("client");
    return newClient;
  };

  const upgradeToPremium = async (clientId: string, promotoraId: string) => {
    const targetClient = (db.clients || []).find((c: any) => c.id === clientId);
    const feeUSD = resolveClientMonthlyFeeUSD(targetClient);
    const promoShareUSD = feeUSD * 0.5;
    logAction("System", "PREMIUM_UPGRADE", `Comercio ${clientId} activado en Oferta Exclusiva ($${feeUSD}/mes) por Promotora ${promotoraId}`);

    setDb((prev: any) => {
      const rateUSD = prev.rates?.USD || 745.64;
      const rateEUR = prev.rates?.EUR || 805.29;
      const shareEUR = (promoShareUSD * rateUSD) / rateEUR;

      const updatedClients = (prev.clients || []).map((c: any) => {
        if (c.id === clientId) {
          const cFee = resolveClientMonthlyFeeUSD(c);
          return {
            ...c,
            account_tier: "premium",
            is_k_points_locked: false,
            subscription: {
              ...(c.subscription || {}),
              plan_type: c.business_preset === "AXIS-ONLY" ? "exclusive_digital_20" : "exclusive_full_30",
              monthly_fee_usd: cFee,
              costUSD: cFee,
              status: "active"
            }
          };
        }
        return c;
      });

      const updatedPromotoras = (prev.promotoras || []).map((p: any) => {
        if (p.id === promotoraId) {
          return {
            ...p,
            upgrades_sold: (p.upgrades_sold || 0) + 1,
            passiveEarningsEUR: (p.passiveEarningsEUR || 0) + shareEUR
          };
        }
        return p;
      });

      const updatedCore = {
        ...prev.kreatekCore,
        earningsEUR: (prev.kreatekCore?.earningsEUR || 0) + shareEUR,
        netEarningsEUR: (prev.kreatekCore?.netEarningsEUR || 0) + shareEUR
      };

      return {
        ...prev,
        clients: updatedClients,
        promotoras: updatedPromotoras,
        kreatekCore: updatedCore
      };
    });
    
    showToast(`Plan Oferta Exclusiva ($${feeUSD.toFixed(0)}/mes) activado. Comisión ($${promoShareUSD.toFixed(2)} USD) acreditada.`, "success");
  };

  const registerVendedor = (vendedorData: any) => {
    logAction("Vendedor", "CREATE", `Creación de vendedor: ${vendedorData.name}`);
    setDb((prev: any) => ({
      ...prev,
      vendedores: [
        ...(prev.vendedores || []),
        {
          ...vendedorData,
          id: `vend_${Date.now()}`,
          role: 'vendedor',
          createdAt: new Date().toISOString()
        }
      ]
    }));
    showToast("Vendedor activado y registrado exitosamente.", "success");
  };

  const updateUserAvatar = async (userId: string, role: string, avatarBase64: string) => {
    let finalUrl = avatarBase64;
    if (avatarBase64 && avatarBase64.startsWith("data:")) {
      finalUrl = await uploadAsset(`avatars/${role}_${userId}_${Date.now()}.png`, avatarBase64);
    }
    
    setDb((prev: any) => {
      const newState = { ...prev };
      const collectionMap: Record<string, string> = {
        core: "kreatekCore",
        client: "clients",
        promotora: "promotoras",
        customer: "customers",
        rider: "riders",
        vendedor: "vendedores"
      };
      
      const collName = collectionMap[role] || "clients";
      
      if (collName === "kreatekCore") {
        newState.kreatekCore = { ...newState.kreatekCore, avatar: finalUrl };
      } else if (newState[collName]) {
        newState[collName] = newState[collName].map((user: any) => 
          user.id === userId ? { ...user, avatar: finalUrl, profilePicUrl: finalUrl } : user
        );
      }
      return newState;
    });

    if (currentUser?.id === userId || currentUser?.role === "core") {
      setCurrentUser((prev: any) => ({ ...prev, avatar: finalUrl, profilePicUrl: finalUrl }));
    }
  };

  const registerClient = async (clientData: any, promotoraId: string, kfsFeePercentage: number) => {
    const checkEmail = (clientData.email || "").trim().toLowerCase();
    const checkCedula = (clientData.cedula || clientData.rif || clientData.kyc_id_card_number || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
    const checkPhone = (clientData.phone || clientData.pagoMovil || "").trim().replace(/[^0-9]/g, "");

    const existingClient = (db.clients || []).find((u: any) => {
      const uEmail = u.email ? u.email.trim().toLowerCase() : "";
      const uCedula = (u.cedula || u.rif || u.kyc_id_card_number || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
      const uPhone = (u.phone || u.pagoMovil || "").trim().replace(/[^0-9]/g, "");

      if (checkEmail && uEmail && checkEmail === uEmail) return true;
      if (checkCedula && uCedula && checkCedula === uCedula) return true;
      if (checkPhone && uPhone && checkPhone.length > 6 && checkPhone === uPhone) return true;
      return false;
    });

    if (existingClient) {
      const hashedPass = await hashPassword(clientData.password || "");
      if (!existingClient.password || existingClient.password === clientData.password || existingClient.password === hashedPass || (existingClient.id === DEMO_COMMERCE_ID && clientData.password === "000")) {
        setCurrentUser({ ...existingClient, role: "dueño" });
        setView("client");
        showToast(`Comercio existente detectado. Sesión iniciada: ${existingClient.company}`, "success");
        return existingClient;
      }
      showToast("❌ Error: Ya existe un comercio registrado con esa Cédula/RIF, Correo o Teléfono.", "error");
      return null;
    }

    const avatarUrl = clientData.avatar && clientData.avatar.startsWith("data:")
      ? await uploadAsset(`avatars/client_${Date.now()}.png`, clientData.avatar)
      : clientData.avatar;

    const kycUrl = clientData.kycCedula && clientData.kycCedula.startsWith("data:")
      ? await uploadAsset(`kyc/client_cedula_${Date.now()}.png`, clientData.kycCedula)
      : clientData.kycCedula;

    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    // Supabase Auth Integration
    let authUserId = null;
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: clientData.email,
        password: clientData.password,
        options: {
          data: {
            full_name: clientData.company,
            role: "dueño"
          }
        }
      });
      if (!authError) {
        authUserId = authData?.user?.id || null;
      }
    } catch (_e: any) {
      /* Background sync fallback */
    }

    const preset = clientData.business_preset || "RETAIL-QUICK";
    const preset_metadata = preset === "AXIS-ONLY" ? {
      ui_mode: "digital-loyalty",
      features: {
        escandallos: false,
        serial_tracking: false,
        room_management: false,
        weight_scale: false,
        booking_system: false
      },
      custom_labels: {
        inventory_unit: "Servicio",
        checkout_btn: "Cobrar Puntos"
      }
    } : {
      ui_mode: "standard",
      features: {
        escandallos: false,
        serial_tracking: false,
        room_management: false,
        weight_scale: false,
        booking_system: false
      },
      custom_labels: {
        inventory_unit: "Item",
        checkout_btn: "Cobrar"
      }
    };

    const newClient = { 
      ...clientData, 
      auth_user_id: authUserId,
      avatar: avatarUrl,
      password: await hashPassword(clientData.password),
      id: clientData.id || `c${Date.now()}`, 
      salesUSD: 0, 
      promotoraId, 
      rating: 5.0, 
      reviewCount: 0,
      kfsFeePercentage, // 0.03, 0.05, 0.10
      fee_tier: clientData.fee_tier || (kfsFeePercentage === 0.03 ? "3%" : kfsFeePercentage === 0.01 ? "1%" : "5%"),
      is_founder: clientData.is_founder !== undefined ? clientData.is_founder : false,
      kfsFeesOwedUSD: 0,
      isOnboarded: false,
      acceptedToS: true,
      kycDocumentUrl: "",
      kyc_photo: clientData.kycPhoto || "",
      kyc_id_card_img: kycUrl || "",
      kyc_address: clientData.kycAddress || "",
      kyc_status: "verified",
      walletBalanceUSD: 0,
      enabledServices: clientData.enabledServices || [
        "pos_checkout",
        "inventory_management",
        "online_marketplace",
        "delivery_rider",
        "vales_payroll",
        "crm_express",
        "fiscal_printer",
        "escandallos_serial",
        "booking_room"
      ],
      business_preset: preset,
      preset_metadata,
      subscription: clientData.subscription ? {
        ...clientData.subscription,
        monthly_fee_usd: clientData.subscription.monthly_fee_usd || (preset === "AXIS-ONLY" ? 20 : 30),
        costUSD: clientData.subscription.costUSD || (preset === "AXIS-ONLY" ? 20 : 30),
        nextBillingDate: clientData.subscription.nextBillingDate || nextMonth.toISOString()
      } : {
        plan: clientData.subscriptionPlan || (preset === "AXIS-ONLY" ? "exclusive_digital_20" : "exclusive_full_30"),
        plan_type: preset === "AXIS-ONLY" ? "exclusive_digital_20" : "exclusive_full_30",
        monthly_fee_usd: clientData.subscriptionCost || (preset === "AXIS-ONLY" ? 20 : 30),
        costUSD: clientData.subscriptionCost || (preset === "AXIS-ONLY" ? 20 : 30),
        status: "active",
        nextBillingDate: nextMonth.toISOString()
      }
    };
    const activePlanFeeUSD = newClient.subscription.monthly_fee_usd || (preset === "AXIS-ONLY" ? 20 : 30);
    const promoterShareUSD = activePlanFeeUSD * 0.5;
    logAction("System", "REGISTER_CLIENT", `Comercio Registrado: ${clientData.company} ($${activePlanFeeUSD}/mes) bajo promotora: ${promotoraId}`);

    setDb((prev: any) => {
      const setupBonusEUR = (promoterShareUSD * rates.USD) / rates.EUR;
      const coreSetupEUR = (promoterShareUSD * rates.USD) / rates.EUR;

      const updatedPromotoras = (prev.promotoras || []).map((p: any) => {
        if (p.id === promotoraId) {
          return { 
            ...p, 
            setups: (p.setups || 0) + 1,
            passiveEarningsEUR: (p.passiveEarningsEUR || 0) + setupBonusEUR
          };
        }
        return p;
      });

      const updatedCore = {
        ...prev.kreatekCore,
        earningsEUR: (prev.kreatekCore?.earningsEUR || 0) + coreSetupEUR,
        netEarningsEUR: (prev.kreatekCore?.netEarningsEUR || 0) + coreSetupEUR
      };

      return { 
        ...prev, 
        clients: [...prev.clients, newClient], 
        promotoras: updatedPromotoras,
        kreatekCore: updatedCore
      };
    });

    // Write-Through Cache
    syncSingleClient(newClient);

    showToast(`Comercio activado ($${activePlanFeeUSD.toFixed(2)} USD/mes). Comisión de afiliación ($${promoterShareUSD.toFixed(2)} USD) acreditada a la Promotora.`);
    
    // Auto-login the new merchant (unless registration was initiated from promotora dashboard)
    if (view !== "promotora" && view !== "core") {
      setCurrentUser({ ...newClient, role: "dueño" });
      setView("client");
    } else if (view !== "promotora") {
      setView("login");
    }
    
    return newClient;
  };

  const registerPromotora = async (promoData: any) => {
    const checkEmail = (promoData.email || "").trim().toLowerCase();
    const checkCedula = (promoData.cedula || promoData.kyc_id_card_number || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
    const checkPhone = (promoData.phone || promoData.pagoMovil || "").trim().replace(/[^0-9]/g, "");

    const existingPromo = (db.promotoras || []).find((u: any) => {
      const uEmail = u.email ? u.email.trim().toLowerCase() : "";
      const uCedula = (u.cedula || u.rif || u.kyc_id_card_number || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
      const uPhone = (u.phone || u.pagoMovil || "").trim().replace(/[^0-9]/g, "");

      if (checkEmail && uEmail && checkEmail === uEmail) return true;
      if (checkCedula && uCedula && checkCedula === uCedula) return true;
      if (checkPhone && uPhone && checkPhone.length > 6 && checkPhone === uPhone) return true;
      return false;
    });

    if (existingPromo) {
      const hashedPass = await hashPassword(promoData.password || "");
      if (!existingPromo.password || existingPromo.password === promoData.password || existingPromo.password === hashedPass || (existingPromo.id === DEMO_COMMERCE_ID && promoData.password === "000")) {
        setCurrentUser({ ...existingPromo, role: "promotora" });
        setView("promotora");
        showToast(`Promotora existente detectada. Sesión iniciada: ${existingPromo.name}`, "success");
        return existingPromo;
      }
      showToast("❌ Error: Ya existe una Promotora registrada con esa Cédula, Correo o Teléfono.", "error");
      return null;
    }

    const avatarUrl = promoData.avatar && promoData.avatar.startsWith("data:")
      ? await uploadAsset(`avatars/promotora_${Date.now()}.png`, promoData.avatar)
      : promoData.avatar;

    const kycUrl = promoData.kycCedula && promoData.kycCedula.startsWith("data:")
      ? await uploadAsset(`kyc/promotora_cedula_${Date.now()}.png`, promoData.kycCedula)
      : promoData.kycCedula;

    try {
      const { error } = await supabase.auth.signUp({
        email: promoData.email,
        password: promoData.password,
        options: { data: { full_name: promoData.name, role: "promotora" } }
      });
      if (error) {
        showToast("Aviso Supabase (Nube): " + error.message, "warning");
      }
    } catch (e: any) {
      showToast("Supabase no configurado o sin conexión: " + e.message, "warning");
    }
    
    const newPromo = { 
      ...promoData, 
      avatar: avatarUrl,
      password: await hashPassword(promoData.password), 
      id: `p${Date.now()}`, 
      setups: 0, 
      earningsEUR: 0, 
      status: 'pending',
      kyc_photo: promoData.kycPhoto || "",
      kyc_id_card_img: kycUrl || "",
      kyc_address: promoData.kycAddress || "",
      kyc_status: "pending",
      customerAcquisitionBonusUSD: 0
    };
    setDb((prev: any) => {
      const existingPromos = prev.promotoras || [];
      const updatedDb = { ...prev, promotoras: [...existingPromos, newPromo] };
      return updatedDb;
    });
    syncSinglePromotora(newPromo);
    logAction("System", "REGISTER_PROMOTORA", `Promotora solicitó registro: ${promoData.name}`);
    showToast("Solicitud enviada con éxito a la nube. En espera de aprobación.");
    setView("login");
  };

  const approvePromotora = (id: string) => {
    setDb((prev: any) => ({
      ...prev,
      promotoras: (prev.promotoras || []).map((p: any) => p.id === id ? { ...p, status: 'active' } : p)
    }));
    showToast("Promotora activada.");
  };

  const rejectPromotora = (id: string) => {
    setDb((prev: any) => ({
      ...prev,
      promotoras: (prev.promotoras || []).filter((p: any) => p.id !== id),
      kreatekCore: {
        ...(prev.kreatekCore || {}),
        deletedKeys: [...(prev.kreatekCore?.deletedKeys || []), id]
      }
    }));
    showToast("Solicitud rechazada y eliminada.");
  };

  const settlePromotoraEarnings = (promotoraId: string) => {
    setDb((prev: any) => ({
      ...prev,
      promotoras: (prev.promotoras || []).map((p: any) => 
        p.id === promotoraId ? { ...p, passiveEarningsEUR: 0 } : p
      )
    }));
    showToast("Regalías liquidadas y saldo reseteado a 0.", "success");
  };

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      showToast("Tu navegador no soporta notificaciones Push nativas.", "error");
      return false;
    }
    if (Notification.permission === "granted") {
      showToast("Permisos Push ya estaban concedidos.", "success");
      return true;
    }
    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        showToast("Notificaciones Push nativas activadas.", "success");
        return true;
      } else {
        showToast("Permiso de notificaciones denegado.", "error");
        return false;
      }
    } catch (e) {
      console.error("Error pidiendo permisos Push:", e);
      return false;
    }
  };

  const sendNotification = (audience: string, title: string, message: string, imageUrl?: string, destType?: string, destVal?: string) => {
    const newNotif = { id: `notif${Date.now()}`, audience, title, message, imageUrl, destType, destVal, date: new Date().toISOString() };
    setDb((prev: any) => ({ ...prev, notifications: [...(prev.notifications || []), newNotif] }));
    
    // Native Web Push Notification (PWA)
    if ("Notification" in window && Notification.permission === "granted") {
      // Validar si el usuario actual pertenece a la audiencia
      const isTarget = audience === "all" || audience === "global" || audience === currentUser?.role;
      if (isTarget) {
        try {
          // Intentar usar service worker si está disponible para soporte móvil
          navigator.serviceWorker?.ready.then(registration => {
            registration.showNotification(title, {
              body: message,
              icon: "/icons/icon-192x192.png",
              image: imageUrl,
              vibrate: [200, 100, 200, 100, 200]
            } as any);
          }).catch(() => {
            // Fallback a Notification API estándar (Desktop)
            new Notification(title, { body: message, icon: "/icons/icon-192x192.png", image: imageUrl } as any);
          });
        } catch (e) {
          console.warn("No se pudo lanzar la Notificación nativa", e);
        }
      }
    }
    showToast("Notificación Push enviada a la red.");
    speakText("Nueva alerta.");
  };

  const assignPromotoraToClient = (clientId: string, promotoraId: string) => {
    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) => c.id === clientId ? { ...c, promotoraId } : c)
    }));
    showToast("Promotora reasignada con éxito al comercio.");
  };

  const addGlobalProduct = async (product: any) => {
    let finalImageUrl = product.image;
    if (finalImageUrl && finalImageUrl.startsWith("data:")) {
      try {
        const { uploadAsset } = await import('./supabase');
        finalImageUrl = await uploadAsset(`products/global_${Date.now()}.png`, finalImageUrl);
      } catch (e) {
        // Fallback to base64
      }
    }
    const globalProd = { ...product, image: finalImageUrl, id: `global${Date.now()}`, clientId: "global", stock: 9999 };
    setDb((prev: any) => ({ ...prev, products: [...prev.products, globalProd] }));
    showToast(`Producto Global ${KFS_BRAND.productAcronym} inyectado a la red.`);
  };

  const finishOnboarding = async (clientId: string, kycDocBase64?: string) => {
    const kycUrl = kycDocBase64 && kycDocBase64.startsWith("data:")
      ? await uploadAsset(`kyc/${clientId}_${Date.now()}.png`, kycDocBase64)
      : kycDocBase64;

    let updatedClient: any = null;
    setDb((prev: any) => {
      const updatedClients = (prev.clients || []).map((c: any) => {
        if (c.id === clientId) {
          updatedClient = { ...c, isOnboarded: true, kycDocumentUrl: kycUrl || c.kycDocumentUrl || "" };
          return updatedClient;
        }
        return c;
      });
      return { ...prev, clients: updatedClients };
    });
    if (updatedClient) {
      syncSingleClient(updatedClient);
    }
    showToast(`¡Onboarding completado! Bienvenido a ${KFS_BRAND.productAcronym} OS.`, "success");
  };

  const paySubscription = (clientId: string, reference: string) => {
    const targetClient = (db.clients || []).find((c: any) => c.id === clientId);
    const feeUSD = resolveClientMonthlyFeeUSD(targetClient);
    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) => 
        c.id === clientId ? { 
          ...c, 
          subscription: { 
            ...(c.subscription || {}), 
            monthly_fee_usd: resolveClientMonthlyFeeUSD(c),
            costUSD: resolveClientMonthlyFeeUSD(c),
            status: 'pending_verification', 
            lastPaymentRef: reference,
            last_payment_reference: reference
          } 
        } : c
      )
    }));
    showToast(`Comprobante de suscripción mensual ($${feeUSD.toFixed(2)} USD) enviado al Core. Esperando conciliación.`, "success");
  };

  const approveSubscription = (clientId: string) => {
    const snapClient = (db.clients || []).find((c: any) => c.id === clientId);
    const snapCostUSD = resolveClientMonthlyFeeUSD(snapClient);
    setDb((prev: any) => {
      const client = (prev.clients || []).find((c: any) => c.id === clientId);
      if (!client) return prev;
      
      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      
      const costUSD = resolveClientMonthlyFeeUSD(client);
      const costEUR = (costUSD * rates.USD) / rates.EUR;
      const coreCut = costEUR * 0.5;
      const promoCut = costEUR * 0.5;
      
      const updatedPromotoras = (prev.promotoras || []).map((p: any) => 
        p.id === client.promotoraId ? { ...p, passiveEarningsEUR: (p.passiveEarningsEUR || 0) + promoCut } : p
      );
      
      const updatedCore = {
        ...prev.kreatekCore,
        earningsEUR: (prev.kreatekCore?.earningsEUR || 0) + coreCut,
        netEarningsEUR: (prev.kreatekCore?.netEarningsEUR || 0) + coreCut
      };

      const updatedSubscription = {
        ...(client.subscription || {}),
        monthly_fee_usd: costUSD,
        costUSD,
        contract_duration_days: client.subscription?.contract_duration_days || 90,
        billing_day_of_month: client.subscription?.billing_day_of_month || 5,
        status: 'active',
        payment_status: 'settled',
        is_trial_active: false,
        nextBillingDate: nextMonth.toISOString(),
        lastPaymentRef: null,
        last_payment_reference: null
      };
      
      return {
        ...prev,
        promotoras: updatedPromotoras,
        kreatekCore: updatedCore,
        clients: (prev.clients || []).map((c: any) => 
          c.id === clientId ? { 
            ...c, 
            subscription: updatedSubscription
          } : c
        )
      };
    });
    showToast(`Suscripción aprobada y comercio reactivado exitosamente ($${snapCostUSD.toFixed(2)} USD/mes).`, "success");
  };

  const requestSubscriptionCancellation = (clientId: string, reason?: string) => {
    const client = (db.clients || []).find((c: any) => c.id === clientId);
    if (!client) return;

    const feeUSD = resolveClientMonthlyFeeUSD(client);
    const startDate = client.subscription?.contract_start_date || client.createdAt || client.created_at || new Date().toISOString();
    const isWithin7Days = Date.now() <= new Date(startDate).getTime() + (7 * 24 * 60 * 60 * 1000) || client.subscription?.is_trial_active;

    const updatedSubscription = {
      ...(client.subscription || {}),
      cancellation_pending: true,
      cancellation_requested_at: new Date().toISOString(),
      cancellation_reason: reason || "Cancelación dentro de ventana de garantía comercial (7 días)",
      is_trial_active: !!isWithin7Days
    };

    const newTicket = {
      id: `ticket_refund_${Date.now()}`,
      clientId: client.id,
      tag: "REEMBOLSO_GARANTIZADO_OFERTA_EXCLUSIVA",
      subject: `[GARANTÍA 7 DÍAS - $${feeUSD.toFixed(2)} USD] Cancelación en Garantía - ${client.company || client.name || "Comercio"}`,
      status: "open",
      priority: "high",
      createdAt: new Date().toISOString(),
      messages: [
        {
          author: client.company || "Comercio",
          text: `Solicitud de garantía de 7 días activada. Motivo: ${reason || "Cancelación de servicio en período de prueba de 7 días"}. Solicitamos conciliación de reembolso garantizado de $${feeUSD.toFixed(2)} USD.`
        },
        {
          author: "System Core",
          text: `Protocolo de Garantía Activado ($${feeUSD.toFixed(2)} USD). Todos los registros transaccionales, inventario y ventas históricas permanecen intactos en Axis OS.`
        }
      ]
    };

    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) => c.id === clientId ? { ...c, subscription: updatedSubscription } : c),
      supportTickets: [...(prev.supportTickets || []), newTicket]
    }));

    logAction(
      client.company || clientId,
      "SUBSCRIPTION_CANCELLATION_REQUESTED",
      `Solicitud de reembolso y cancelación en garantía ($${feeUSD.toFixed(2)} USD) generada. Preservación total de datos aplicada.`
    );

    if (currentUser?.id === clientId) {
      setCurrentUser((prev: any) => ({ ...prev, subscription: updatedSubscription }));
    }

    syncSingleClient({ ...client, subscription: updatedSubscription });
    showToast(`Solicitud de garantía enviada. Ticket de Reembolso $${feeUSD.toFixed(2)} USD generado en KFS Central.`, "success");
  };

  const blockClient = (clientId: string) => {
    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) => 
        c.id === clientId ? { ...c, subscription: { ...c.subscription, status: "past_due" } } : c
      )
    }));
    logAction("System", "BLOCK_CLIENT", `Comercio ${clientId} bloqueado temporalmente.`);
    showToast("Comercio bloqueado exitosamente.", "success");
  };

  const releaseClient = (clientId: string) => {
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) => 
        c.id === clientId ? { ...c, subscription: { ...c.subscription, status: "active", nextBillingDate: nextMonth.toISOString() } } : c
      )
    }));
    logAction("System", "RELEASE_CLIENT", `Comercio ${clientId} liberado/reactivado.`);
    showToast("Comercio liberado y reactivado por 1 mes.", "success");
  };

  const deleteClient = (clientId: string) => {
    setDb((prev: any) => {
      const safeFilter = (arr: any, key: string, id: string) => Array.isArray(arr) ? arr.filter((item: any) => item?.[key] !== id) : [];
      return {
        ...prev,
        clients: safeFilter(prev.clients, 'id', clientId),
        products: safeFilter(prev.products, 'clientId', clientId),
        vendedores: safeFilter(prev.vendedores, 'clientId', clientId),
        posTerminals: safeFilter(prev.posTerminals, 'clientId', clientId),
        transactions: safeFilter(prev.transactions, 'clientId', clientId),
        orders: safeFilter(prev.orders, 'clientId', clientId),
        supportTickets: safeFilter(prev.supportTickets, 'clientId', clientId),
        expenses: safeFilter(prev.expenses, 'clientId', clientId),
        zReports: safeFilter(prev.zReports, 'clientId', clientId),
        vales: safeFilter(prev.vales, 'clientId', clientId),
        unlockedContacts: safeFilter(prev.unlockedContacts, 'clientId', clientId),
        kreatekCore: {
          ...(prev.kreatekCore || {}),
          deletedKeys: Array.isArray(prev.kreatekCore?.deletedKeys) ? [...new Set([...prev.kreatekCore.deletedKeys, clientId])] : [clientId]
        }
      };
    });
    logAction("System", "DELETE_CLIENT", `Comercio ${clientId} eliminado de la red.`);
    showToast("Comercio y sus datos asociados eliminados.", "error");
  };

  const deleteCustomer = (customerId: string) => {
    setDb((prev: any) => {
      const safeFilter = (arr: any, key: string, id: string) => Array.isArray(arr) ? arr.filter((item: any) => item?.[key] !== id) : [];
      return {
        ...prev,
        customers: safeFilter(prev.customers, 'id', customerId),
        orders: safeFilter(prev.orders, 'customerId', customerId),
        transactions: safeFilter(prev.transactions, 'customerId', customerId),
        kreatekCore: {
          ...(prev.kreatekCore || {}),
          deletedKeys: Array.isArray(prev.kreatekCore?.deletedKeys) ? [...new Set([...prev.kreatekCore.deletedKeys, customerId])] : [customerId]
        }
      };
    });
    logAction("System", "DELETE_CUSTOMER", `Cliente Final ${customerId} eliminado.`);
    showToast("Cliente Final eliminado.", "error");
  };

  const deletePromotora = (promotoraId: string) => {
    setDb((prev: any) => {
      const safeFilter = (arr: any, key: string, id: string) => Array.isArray(arr) ? arr.filter((item: any) => item?.[key] !== id) : [];
      return {
        ...prev,
        promotoras: safeFilter(prev.promotoras, 'id', promotoraId),
        kreatekCore: {
          ...(prev.kreatekCore || {}),
          deletedKeys: Array.isArray(prev.kreatekCore?.deletedKeys) ? [...new Set([...prev.kreatekCore.deletedKeys, promotoraId])] : [promotoraId]
        }
      };
    });
    logAction("System", "DELETE_PROMOTORA", `Promotora ${promotoraId} eliminada.`);
    showToast("Promotora eliminada de la red.", "error");
  };

  const deleteVendedor = (vendedorId: string) => {
    setDb((prev: any) => {
      const safeFilter = (arr: any, key: string, id: string) => Array.isArray(arr) ? arr.filter((item: any) => item?.[key] !== id) : [];
      return {
        ...prev,
        vendedores: safeFilter(prev.vendedores, 'id', vendedorId),
        zReports: safeFilter(prev.zReports, 'vendedorId', vendedorId),
        vales: safeFilter(prev.vales, 'targetId', vendedorId),
        kreatekCore: {
          ...(prev.kreatekCore || {}),
          deletedKeys: Array.isArray(prev.kreatekCore?.deletedKeys) ? [...new Set([...prev.kreatekCore.deletedKeys, vendedorId])] : [vendedorId]
        }
      };
    });
    logAction("System", "DELETE_VENDEDOR", `Cajero/Vendedor ${vendedorId} eliminado.`);
    showToast("Vendedor eliminado de su nodo.", "error");
  };

  const deleteRider = (riderId: string) => {
    setDb((prev: any) => ({
      ...prev,
      riders: Array.isArray(prev.riders) ? (prev.riders || []).filter((r: any) => r.id !== riderId) : [],
    }));
    logAction("System", "DELETE_RIDER", `Motorizado ${riderId} eliminado.`);
    showToast("Motorizado eliminado del sistema.", "error");
  };


  const addProduct = async (productData: any) => {
    let finalImageUrl = productData.image;
    if (finalImageUrl && finalImageUrl.startsWith("data:")) {
      try {
        const { uploadAsset } = await import('./supabase');
        finalImageUrl = await uploadAsset(`products/prod_${Date.now()}.png`, finalImageUrl);
      } catch (e) {
        // Fallback to base64
      }
    }
    const newProduct = { 
      ...productData, 
      image: finalImageUrl, 
      id: productData.id || ("prod_" + (productData.barcode || Math.random().toString(36).slice(2, 7)) + "_" + Date.now() + "_" + Math.floor(Math.random() * 10000)) 
    };
    setDb((prev: any) => ({ ...prev, products: [...prev.products, newProduct] }));
    syncSingleProduct(newProduct);
    showToast(`Producto sincronizado con ${KFS_BRAND.modules.marketplace}.`);
  };

  const addExpense = (expenseData: any) => {
    const newExpense = { ...expenseData, id: `exp${Date.now()}` };
    setDb((prev: any) => ({ ...prev, expenses: [...(prev.expenses || []), newExpense] }));
    syncSingleExpense(newExpense);
    showToast("Egreso registrado contablemente.");
  };

  const processPurchase = (product: any, paymentMethod: string = "cash", applyIva: boolean = false, customerPhone: string = "", customerName: string = "", customerRif: string = "", kPointsToBurn: number = 0, appliedCouponCode: string = "") => {
    if (product.stock !== undefined && product.stock <= 0) {
      showToast("Producto agotado", "error");
      return null;
    }

    // Aritmética de alta precisión en centavos enteros (erradica IEEE 754)
    const toCents = (val: any) => Math.round((Number(val) || 0) * 100);
    const fromCents = (cents: number) => Number((cents / 100).toFixed(2));

    const basePriceCents = toCents(product.priceUSD);

    // Calcular descuento de cupón en centavos
    let couponDiscountCents = 0;
    let targetCouponId = null;
    if (appliedCouponCode && db.coupons) {
      const c = db.coupons.find((coupon: any) => coupon.code.toUpperCase() === appliedCouponCode.toUpperCase().trim());
      if (c && c.isActive && (!c.maxUses || c.usesCount < c.maxUses) && (c.scope === "global" || c.clientId === product.clientId)) {
        targetCouponId = c.id;
        if (c.discountType === "percentage") {
          couponDiscountCents = Math.round(basePriceCents * (Number(c.discountValue) / 100));
        } else {
          couponDiscountCents = Math.min(basePriceCents, toCents(c.discountValue));
        }
      }
    }

    const priceAfterCouponCents = Math.max(0, basePriceCents - couponDiscountCents);
    const subtotalCents = priceAfterCouponCents;
    const ivaCents = applyIva ? Math.round(subtotalCents * 0.16) : 0;
    const isForeign = ['zinli', 'wally_tech', 'airtm', 'ubbi_app', 'cash_usd', 'cash_eur', 'binance', 'nfc_web'].includes(paymentMethod);
    const igtfCents = isForeign ? Math.round((subtotalCents + ivaCents) * 0.03) : 0;
    
    // Descuento de puntos: 1,000 pts = $1.00 USD = 100 centavos -> 1 pt = 0.1 centavo
    const discountCents = Math.round(kPointsToBurn * 0.1);
    const totalCents = Math.max(0, subtotalCents + ivaCents + igtfCents - discountCents);

    const basePriceUSD = fromCents(basePriceCents);
    const couponDiscountUSD = fromCents(couponDiscountCents);
    const priceAfterCouponUSD = fromCents(priceAfterCouponCents);
    const ivaUSD = fromCents(ivaCents);
    const igtfUSD = fromCents(igtfCents);
    const discountUSD = fromCents(discountCents);
    const totalUSD = fromCents(totalCents);

    let promotoraBonusBCV = 0;
    if (currentUser?.role === 'promotora') {
      promotoraBonusBCV = 15.00 * rates.USD; // 50% de la Oferta Exclusiva ($30 USD) indexado a BCV
    }
    
    const receiptNumber = `REC-${Date.now().toString().slice(-4)}`;

    if (['real_balance', 'k_points', 'hybrid'].includes(paymentMethod)) {
      if (!customerPhone) {
        showToast("Se requiere el teléfono del cliente para pagar con balance.", "error");
        return null;
      }
      const customer = db.customers?.find((c: any) => c.phone === customerPhone);
      if (!customer) {
        showToast("Cliente no encontrado en la base de datos.", "error");
        return null;
      }
      const userReal = customer.real_balance || 0;
      const userKP = customer.k_points_balance || 0;
      
      if (paymentMethod === "real_balance" && userReal < totalUSD) {
        showToast("Saldo real insuficiente.", "error");
        return null;
      }
      
      if (paymentMethod === "k_points") {
        const requiredKP = totalUSD * 1000;
        if (userKP < requiredKP) {
          // Auto-Fill Module
          const deficitKP = requiredKP - userKP;
          const equivalentUSD = deficitKP / 1000;
          const usdRequiredWithFee = equivalentUSD * 1.01; // 1% Conversion Fee
          
          if (userReal >= usdRequiredWithFee) {
            showToast("Auto-Fill Activado: Liquidación USD (1% fee) aplicada.", "success");
            // The actual deduction happens below in the setDb mapping
          } else {
            showToast(`Puntos ${KFS_BRAND.economy.currency} insuficientes y Auto-Fill fallido.`, "error");
            return null;
          }
        }
      }
      
      if (paymentMethod === "hybrid") {
        const pointsUsed = Math.min(userKP, totalUSD * 1000);
        const realNeeded = totalUSD - (pointsUsed / 1000);
        if (userReal < realNeeded) {
          showToast("Saldo real insuficiente para el co-pago híbrido.", "error");
          return null;
        }
      }
    }

    const isFiscal = Boolean(applyIva);
    const internalCorrelative = `CTRL-${Date.now().toString().slice(-6)}`;
    const documentType = isFiscal ? 'FACTURA_FISCAL_PENDIENTE' : 'NOTA_ENTREGA_DIGITAL';
    const currentClient = (db.clients || []).find((c: any) => c.id === product.clientId);
    const initialPointsEarned = currentClient?.loyaltyProgramActive ? totalUSD * 0.5 : 0;
    let pointsEarned = initialPointsEarned;
    let latestUpdatedProducts: any[] = db.products || [];
    let transactionObj: any = {
      id: `tx${Date.now()}`,
      productId: product.id,
      amountUSD: totalUSD,
      subtotalUSD: priceAfterCouponUSD,
      ivaUSD,
      igtfUSD,
      paymentMethod,
      receiptNumber,
      kreatekFeeEUR: 0,
      customerPhone,
      customerName,
      customerRif,
      isFiscal,
      documentType,
      controlNumber: internalCorrelative,
      fiscalSerial: null,
      fiscalInvoiceNumber: null,
      kfsPointsEarned: initialPointsEarned,
      cashback_awarded: 0,
      vendedorId: currentUser?.role === 'vendedor' ? currentUser.id : null,
      clientId: product.clientId,
      timestamp: new Date().toISOString(),
      exchangeRateBCV: rates.USD,
      appliedCouponCode: appliedCouponCode || null,
      couponDiscountUSD: couponDiscountUSD || 0,
      cartItems: product.cartItems || null
    };

    setDb((prev: any) => {
      const client = (prev.clients || []).find((c: any) => c.id === product.clientId);
      
      const updatedCoupons = (prev.coupons || []).map((c: any) => 
        c.id === targetCouponId ? { 
          ...c, 
          usesCount: c.usesCount + 1,
          revenueUSD: (c.revenueUSD || 0) + priceAfterCouponUSD
        } : c
      );
      
      let kfsFeePercentage = 0.03; // Default Flow Velocity
      if (client?.kfsFeePercentage !== undefined) {
        kfsFeePercentage = client.kfsFeePercentage;
      } else if (client?.is_founder) {
        kfsFeePercentage = 0.01;
      } else if (client?.onboardedUsers >= 50) {
        kfsFeePercentage = 0.03; // Peaje Gamificado permanente por traer 50 usuarios
      } else if (customerPhone) {
        const customer = (prev.customers || []).find((c: any) => c.phone === customerPhone);
        if (customer && customer.referred_by_merchant_id === client?.id) {
          kfsFeePercentage = 0.03; // Descuento específico para ventas al propio referido
        } else if (client?.fee_tier) {
          if (client.fee_tier === "1%") kfsFeePercentage = 0.01;
          else if (client.fee_tier === "3%") kfsFeePercentage = 0.03;
          else if (client.fee_tier === "5%") kfsFeePercentage = 0.05;
        } else {
          if (client?.kfsTier === 'full' || client?.kfsTier === 'digital' || client?.kfsTier === 'standard') kfsFeePercentage = 0.05;
          else if (client?.kfsTier === 'monopoly') kfsFeePercentage = 0.10;
          else if (client?.kfsTier?.startsWith('tramo_')) {
            const pct = parseFloat(client.kfsTier.split('_')[2]);
            if (!isNaN(pct)) kfsFeePercentage = pct / 100;
          }
          else if (!client?.kfsTier && client?.kfsFeePercentage) kfsFeePercentage = client.kfsFeePercentage;
        }
      } else {
        if (client?.fee_tier) {
          if (client.fee_tier === "1%") kfsFeePercentage = 0.01;
          else if (client.fee_tier === "3%") kfsFeePercentage = 0.03;
          else if (client.fee_tier === "5%") kfsFeePercentage = 0.05;
        } else {
          if (client?.kfsTier === 'full' || client?.kfsTier === 'digital' || client?.kfsTier === 'standard') kfsFeePercentage = 0.05;
          else if (client?.kfsTier === 'monopoly') kfsFeePercentage = 0.10;
          else if (client?.kfsTier?.startsWith('tramo_')) {
            const pct = parseFloat(client.kfsTier.split('_')[2]);
            if (!isNaN(pct)) kfsFeePercentage = pct / 100;
          }
          else if (!client?.kfsTier && client?.kfsFeePercentage) kfsFeePercentage = client.kfsFeePercentage;
        }
      }

      const kreatekPctFeeUSD = priceAfterCouponUSD * kfsFeePercentage; // % de venta neta post-cupón
      const posFeeUSD = 0.04;
      const kreatekTotalFeeUSD = kreatekPctFeeUSD + posFeeUSD;
      const kreatekTotalFeeEUR = (kreatekTotalFeeUSD * rates.USD) / rates.EUR;
      
      const promotoraFeeEUR = kreatekTotalFeeEUR * 0.20; // Promotora gana 20%
      const kreatekNetEUR = kreatekTotalFeeEUR - promotoraFeeEUR;
      const adBudgetEUR = kreatekNetEUR * 0.20; // 20% de ganancia neta para ads
      const finalNetEUR = kreatekNetEUR - adBudgetEUR;

      let cashbackKP = 0;
      let realUSDSpent = 0;
      let pointsUsed = 0;
      let realNeeded = 0;

      if (customerPhone && ['real_balance', 'k_points', 'hybrid'].includes(paymentMethod)) {
        const customer = (prev.customers || []).find((c: any) => c.phone === customerPhone);
        if (customer) {
          if (paymentMethod === "real_balance") {
            realUSDSpent = totalUSD;
            realNeeded = totalUSD;
          } else if (paymentMethod === "k_points") {
            const requiredKP = totalUSD * 1000;
            const userKP = customer.k_points_balance || 0;
            if (userKP >= requiredKP) {
              pointsUsed = requiredKP;
            } else {
              // Auto-Fill
              pointsUsed = userKP; // burn all points
              const deficitKP = requiredKP - userKP;
              realNeeded = (deficitKP / 1000) * 1.01; // auto-liquidate with 1% fee
            }
          } else if (paymentMethod === "hybrid") {
            pointsUsed = Math.min(customer.k_points_balance || 0, totalUSD * 1000);
            realNeeded = totalUSD - (pointsUsed / 1000);
            realUSDSpent = realNeeded;
          }
          cashbackKP = Math.round(realUSDSpent * 0.01 * 1000); // 1% cashback as points
        }
      }

      const updatedCustomers = (prev.customers || []).map((c: any) => {
        if (c.phone === customerPhone) {
          let newReal = c.real_balance || 0;
          let newKP = c.k_points_balance || 0;
          const kExpiry = c.k_points_expiry;
          
          if (['real_balance', 'k_points', 'hybrid'].includes(paymentMethod)) {
            newReal -= realNeeded;
            newKP -= pointsUsed;
          }
          if (kPointsToBurn > 0) {
            newKP = Math.max(0, newKP - kPointsToBurn);
          }
          
          newKP += cashbackKP;
          const newExpiry = cashbackKP > 0 ? new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString() : (newKP <= 0 ? null : kExpiry);
          
          return {
            ...c,
            real_balance: newReal,
            k_points_balance: newKP,
            k_points_expiry: newExpiry
          };
        }
        return c;
      });

      // Promoter "Guardian de cartera" (0.5% commission on real spend within first 30 days)
      let guardianCommissionEUR = 0;
      let guardianPromoterId = null;
      if (customerPhone && realUSDSpent > 0) {
        const customerObj = (prev.customers || []).find((c: any) => c.phone === customerPhone);
        if (customerObj && customerObj.referred_by_promoter_id) {
          const createdAtTime = new Date(customerObj.createdAt || Date.now()).getTime();
          const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
          if (createdAtTime > thirtyDaysAgo) {
            const rateUSD = rates.USD || 745.64;
            const rateEUR = rates.EUR || 805.29;
            const commissionUSD = realUSDSpent * 0.005; // 0.5%
            guardianCommissionEUR = (commissionUSD * rateUSD) / rateEUR;
            guardianPromoterId = customerObj.referred_by_promoter_id;
          }
        }
      }

      const updatedClients = (prev.clients || []).map((c: any) => 
        c.id === product.clientId ? { 
          ...c, 
          salesUSD: (c.salesUSD || 0) + (paymentMethod === "hybrid" ? realNeeded : priceAfterCouponUSD),
          kfsFeesOwedUSD: (c.kfsFeesOwedUSD || 0) + kreatekTotalFeeUSD
        } : c
      );

      const updatedPromotoras = (prev.promotoras || []).map((p: any) => {
        let earn = 0;
        if (p.id === client?.promotoraId) {
          earn += promotoraFeeEUR;
        }
        if (p.id === guardianPromoterId) {
          earn += guardianCommissionEUR;
        }
        if (earn > 0) {
          return {
            ...p,
            passiveEarningsEUR: (p.passiveEarningsEUR || 0) + earn
          };
        }
        return p;
      });

      // Deducción de inventario inteligente (con soporte en cascada para Combos/Kits y Carritos)
      let updatedProducts = prev.products || [];

      if (product.cartItems && Array.isArray(product.cartItems) && product.cartItems.length > 0) {
        const cartMap = new Map<string, number>();
        product.cartItems.forEach((ci: any) => {
          cartMap.set(ci.id, (cartMap.get(ci.id) || 0) + (ci.quantity || 1));
        });
        
        updatedProducts = updatedProducts.map((p: any) => {
          if (cartMap.has(p.id)) {
            const qtyToDeduct = cartMap.get(p.id) || 1;
            return {
              ...p,
              stock: p.stock !== undefined ? Math.max(0, p.stock - qtyToDeduct) : p.stock,
              lastSoldAt: new Date().toISOString()
            };
          }
          return p;
        });
      } else {
        updatedProducts = updatedProducts.map((p: any) => 
          p.id === product.id ? { ...p, stock: p.stock !== undefined ? Math.max(0, p.stock - 1) : p.stock, lastSoldAt: new Date().toISOString() } : p
        );
      }
      if (product.isBundle && Array.isArray(product.bundleItems) && product.bundleItems.length > 0) {
        const bundleMap = new Map<string, number>();
        product.bundleItems.forEach((bi: any) => {
          bundleMap.set(bi.productId, (bundleMap.get(bi.productId) || 0) + (bi.qty || 1));
        });

        updatedProducts = updatedProducts.map((p: any) => {
          if (bundleMap.has(p.id)) {
            const qtyToDeduct = bundleMap.get(p.id) || 1;
            return {
              ...p,
              stock: p.stock !== undefined ? Math.max(0, p.stock - qtyToDeduct) : p.stock,
              lastSoldAt: new Date().toISOString()
            };
          }
          return p;
        });
      }

      if (ghostTrapActive.current) {
        console.log(`[Ghost Protocol] Detonando captura de datos para tx_id: ${Date.now()}`);
      }
      
      pointsEarned = client?.loyaltyProgramActive ? totalUSD * 0.5 : 0;
      latestUpdatedProducts = updatedProducts;

      transactionObj = {
        ...transactionObj,
        subtotalUSD: priceAfterCouponUSD,
        kreatekFeeEUR: kreatekTotalFeeEUR,
        kfsPointsEarned: pointsEarned,
        cashback_awarded: cashbackKP
      };

      // Handle CRM and Buyers
      let updatedCrm = prev.crm || [];
      let updatedBuyers = prev.buyers || [];

      if (customerPhone) {
        const existing = updatedCrm.find((c: any) => c.phone === customerPhone);
        if (existing) {
          updatedCrm = updatedCrm.map((c: any) => c.phone === customerPhone ? {
            ...c, 
            name: customerName || c.name, 
            totalSpent: c.totalSpent + totalUSD, 
            purchasesCount: c.purchasesCount + 1, 
            lastPurchase: new Date().toISOString(),
            kfsPoints: (c.kfsPoints || 0) + pointsEarned
          } : c);
        } else {
          updatedCrm = [...updatedCrm, { id: `crm${Date.now()}`, name: customerName, phone: customerPhone, totalSpent: totalUSD, purchasesCount: 1, lastPurchase: new Date().toISOString(), kfsPoints: pointsEarned }];
        }

        if (customerName) {
          const existingBuyer = updatedBuyers.find((b: any) => b.phone === customerPhone && b.clientId === product.clientId);
          if (!existingBuyer) {
            updatedBuyers = [...updatedBuyers, { id: `b-${Date.now()}`, clientId: product.clientId, name: customerName, phone: customerPhone, createdAt: new Date().toISOString() }];
          }
        }
      }

      // Handle Vales balance deduction
      let updatedVales = prev.vales || [];
      if (paymentMethod === "vale_credit" && customerPhone) {
        const activeValeIndex = updatedVales.findIndex((v: any) => (v.recipientName === customerPhone || v.id === customerPhone) && v.status === "pending");
        if (activeValeIndex !== -1) {
          const vale = updatedVales[activeValeIndex];
          const rem = Math.max(0, vale.totalDueUSD - totalUSD);
          updatedVales = updatedVales.map((v: any, idx: number) => idx === activeValeIndex ? {
            ...v,
            totalDueUSD: rem,
            status: rem <= 0.01 ? "paid" : "pending"
          } : v);
        }
      }

      // Handle POS Integrated stats
      let updatedPosTerminals = prev.posTerminals || [];
      if (paymentMethod === "pos_integrated") {
        const currentVendedorId = currentUser?.role === 'vendedor' ? currentUser.id : null;
        updatedPosTerminals = updatedPosTerminals.map((p: any) => {
          if (p.assignedVendedorId === currentVendedorId && p.clientId === product.clientId) {
            return {
              ...p,
              transactionsCount: (p.transactionsCount || 0) + 1,
              totalAmountUSD: (p.totalAmountUSD || 0) + totalUSD
            };
          }
          return p;
        });
      }

      let updatedFiscalLogs = prev.fiscalLogs || [];
      if (applyIva) {
        const logObj = {
          id: `flog_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp: new Date().toISOString(),
          clientId: product.clientId,
          cashierId: currentUser?.id || "unknown",
          cashierName: currentUser?.name || "unknown",
          command: "FACTURA FISCAL",
          details: `Factura emitida por ${basePriceUSD} USD. Total con IVA/IGTF: ${totalUSD} USD. Recibo: ${receiptNumber}`
        };
        updatedFiscalLogs = [logObj, ...updatedFiscalLogs];
      }

      return {
        ...prev,
        clients: updatedClients,
        promotoras: updatedPromotoras,
        products: updatedProducts,
        crm: updatedCrm,
        vales: updatedVales,
        posTerminals: updatedPosTerminals,
        buyers: updatedBuyers,
        coupons: updatedCoupons,
        fiscalLogs: updatedFiscalLogs,
        customers: updatedCustomers,
        vendedores: (() => {
          if (currentUser?.role === 'vendedor') {
            const cashierBonusUSD = kreatekTotalFeeUSD * 0.05;
            return (prev.vendedores || []).map((v: any) => {
              if (v.id === currentUser.id) {
                return { ...v, accumulated_bonus: (v.accumulated_bonus || 0) + cashierBonusUSD };
              }
              return v;
            });
          }
          return prev.vendedores;
        })(),
        transactions: [...(prev.transactions || []), transactionObj],
        kreatekCore: {
          ...prev.kreatekCore,
          totalTransactions: (prev.kreatekCore.totalTransactions || 0) + 1,
          earningsEUR: (prev.kreatekCore.earningsEUR || 0) + kreatekTotalFeeEUR,
          netEarningsEUR: (prev.kreatekCore.netEarningsEUR || 0) + finalNetEUR,
          adBudgetEUR: (prev.kreatekCore.adBudgetEUR || 0) + adBudgetEUR
        }
      };
    });
    
    showToast(`Compra procesada. Recibo ${receiptNumber}`);
    announcePaymentVoice(totalUSD, paymentMethod);
    
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("kfs-purchase", { detail: { ...product, finalTotalUSD: totalUSD } }));
    }

    if (applyIva) {
      const fiscalPayload = {
        clientName: product.clientName || `Comercio ${KFS_BRAND.productAcronym}`,
        clientRif: "J-25218648-9",
        customerName: customerName || "Consumidor Final",
        customerRif: customerRif,
        productName: product.name,
        subtotalUSD: basePriceUSD,
        ivaUSD,
        igtfUSD,
        amountUSD: totalUSD,
        paymentMethod,
        exchangeRateBCV: rates.USD
      };

      fetch("http://localhost:8080/print-fiscal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fiscalPayload)
      })
      .then(res => res.json())
      .then(data => {
        if (data.status === "success") {
          setDb((prev: any) => ({
            ...prev,
            transactions: (prev.transactions || []).map((tx: any) => 
              tx.id === transactionObj.id 
                ? { ...tx, fiscalSerial: data.machineSerial, fiscalInvoiceNumber: data.invoiceNumber } 
                : tx
            )
          }));
          showToast(`Sincro-Shield Fiscal: Factura ${data.invoiceNumber} emitida en máquina ${data.machineSerial}`, "success");
        }
      })
      .catch(err => {
        console.warn("[Sincro-Shield] Proxy local desconectado o hardware fiscal no disponible. Factura fiscal en cola virtual desacoplada.", err);
        const fallbackFiscalLog = {
          id: `flog_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp: new Date().toISOString(),
          clientId: product.clientId || "kfs-express",
          cashierId: currentUser?.id || "vendedor",
          cashierName: currentUser?.name || "Cajero POS",
          command: "PRINT_FISCAL_OFFLINE_RECEIPT",
          details: `Impresora fiscal física desconectada. Emitida Nota de Entrega Digital con número de control: ${internalCorrelative} por ${totalUSD} USD.`
        };
        setDb((prev: any) => ({
          ...prev,
          fiscalLogs: [fallbackFiscalLog, ...(prev.fiscalLogs || [])],
          transactions: (prev.transactions || []).map((tx: any) => 
            tx.id === transactionObj.id 
              ? { ...tx, documentType: 'NOTA_ENTREGA_DIGITAL', controlNumber: internalCorrelative } 
              : tx
          )
        }));
      });
    }
    
    // Llamada transaccional atómica al RPC process_pos_sale en PostgreSQL
    const saleRpcPayload = {
      transaction_id: transactionObj.id,
      client_id: product.clientId || "kfs-express",
      vendedor_id: currentUser?.role === 'vendedor' ? currentUser.id : null,
      customer_phone: customerPhone || null,
      customer_name: customerName || null,
      customer_rif: customerRif || null,
      items: (product.cartItems && Array.isArray(product.cartItems) && product.cartItems.length > 0)
        ? product.cartItems.map((ci: any) => ({
            product_id: ci.id,
            quantity: ci.quantity || 1,
            name: ci.name,
            price_cents: toCents(ci.priceUSD || ci.price)
          }))
        : [{
            product_id: product.id,
            quantity: 1,
            name: product.name,
            price_cents: basePriceCents
          }],
      payment_method: paymentMethod,
      payment_reference: receiptNumber,
      amounts: {
        subtotal_cents: subtotalCents,
        iva_cents: ivaCents,
        igtf_cents: igtfCents,
        total_usd_cents: totalCents,
        total_ves_cents: Math.round(totalUSD * (rates.USD || 745.64) * 100),
        bcv_rate: rates.USD || 745.64
      },
      points: {
        points_to_burn: kPointsToBurn,
        points_earned: pointsEarned
      },
      receipt_number: receiptNumber,
      is_fiscal: isFiscal,
      document_type: documentType,
      control_number: internalCorrelative
    };

    // Sincronizador de stock desacoplado de emergencia (SOLO para modo offline o fallback)
    const syncProductsFallback = () => {
      if (product.cartItems && Array.isArray(product.cartItems)) {
        product.cartItems.forEach((ci: any) => {
          const targetP = latestUpdatedProducts.find((p: any) => p.id === ci.id);
          if (targetP) syncSingleProduct(targetP);
        });
      } else {
        const targetP = latestUpdatedProducts.find((p: any) => p.id === product.id);
        if (targetP) syncSingleProduct(targetP);
      }
    };

    const isDemoSale = saleRpcPayload.client_id === DEMO_COMMERCE_ID || !!currentUser?.isDemoUser;
    if (isDemoSale) {
      return transactionObj;
    }

    if (isSupabaseConfigured && typeof navigator !== "undefined" && navigator.onLine) {
      supabase.rpc('process_pos_sale', { p_sale_data: saleRpcPayload })
        .then(({ data, error }: any) => {
          if (error) {
            console.warn("[POS RPC] Notificación RPC (usando fallback relacional directo):", error.message);
            syncSingleTransaction(transactionObj);
            syncProductsFallback();
          } else {
            console.log("[POS RPC] Venta atómica procesada con éxito en PostgreSQL:", data);
            // Actualizar stock react local con los valores exactos computados atómicamente por PostgreSQL
            if (data?.remaining_stocks) {
              setDb((prev: any) => ({
                ...prev,
                products: (prev.products || []).map((p: any) => {
                  if (data.remaining_stocks[p.id] !== undefined) {
                    return { ...p, stock: data.remaining_stocks[p.id] };
                  }
                  return p;
                })
              }));
            }
          }
        })
        .catch((err: any) => {
          console.warn("[POS RPC] Error de red en llamada RPC, sincronizando desacoplado:", err);
          syncSingleTransaction(transactionObj);
          syncProductsFallback();
        });
    } else {
      syncSingleTransaction(transactionObj);
      syncProductsFallback();
    }
    
    return transactionObj;
  };

  const submitOnlineOrder = async (product: any, paymentMethod: string, applyIva: boolean, paymentReference: string, customerPhone: string = "", customerName: string = "", customerRif: string = "", paymentScreenshot: string = "", kPointsToBurn: number = 0, appliedCouponCode: string = "") => {
    if (product.stock !== undefined && product.stock <= 0) {
      showToast("Producto agotado", "error");
      return;
    }

    const screenshotUrl = paymentScreenshot && paymentScreenshot.startsWith("data:")
      ? await uploadAsset(`screenshots/order_${Date.now()}.png`, paymentScreenshot)
      : paymentScreenshot;

    const priceUSD = product.priceUSD;
    
    // Calcular descuento de cupón
    let couponDiscountUSD = 0;
    if (appliedCouponCode && db.coupons) {
      const c = db.coupons.find((coupon: any) => coupon.code.toUpperCase() === appliedCouponCode.toUpperCase().trim());
      if (c && c.isActive && (!c.maxUses || c.usesCount < c.maxUses) && (c.scope === "global" || c.clientId === product.clientId)) {
        if (c.discountType === "percentage") {
          couponDiscountUSD = priceUSD * (c.discountValue / 100);
        } else {
          couponDiscountUSD = Math.min(priceUSD, c.discountValue);
        }
      }
    }
    
    const priceAfterCoupon = Math.max(0, priceUSD - couponDiscountUSD);
    const ivaUSD = applyIva ? priceAfterCoupon * 0.16 : 0;
    const isForeign = ['zinli', 'wally_tech', 'airtm', 'ubbi_app', 'cash_usd', 'cash_eur', 'binance'].includes(paymentMethod);
    const igtfUSD = isForeign ? (priceAfterCoupon + ivaUSD) * 0.03 : 0;
    
    const discountUSD = kPointsToBurn * 0.001;
    const totalUSD = Math.max(0, priceAfterCoupon + ivaUSD + igtfUSD - discountUSD);

    setDb((prev: any) => {
      const updatedProducts = (prev.products || []).map((p: any) => 
        p.id === product.id && p.stock !== undefined ? { ...p, stock: p.stock - 1 } : p
      );
      
      const updatedCoupons = appliedCouponCode ? (prev.coupons || []).map((c: any) => 
        c.code.toUpperCase() === appliedCouponCode.toUpperCase().trim() ? { 
          ...c, 
          usesCount: c.usesCount + 1,
          revenueUSD: (c.revenueUSD || 0) + priceAfterCoupon
        } : c
      ) : prev.coupons;

      const orderObj = {
        id: `ord${Date.now()}`,
        productId: product.id,
        clientId: product.clientId, // to identify which store it belongs to
        amountUSD: totalUSD,
        subtotalUSD: priceAfterCoupon,
        ivaUSD,
        igtfUSD,
        paymentMethod,
        paymentReference,
        customerPhone,
        customerName,
        customerRif,
        paymentScreenshot: screenshotUrl,
        status: 'pending',
        timestamp: new Date().toISOString(),
        kPointsToBurn,
        appliedCouponCode: appliedCouponCode || null,
        couponDiscountUSD: couponDiscountUSD || 0
      };

      return {
        ...prev,
        products: updatedProducts,
        coupons: updatedCoupons,
        orders: [...(prev.orders || []), orderObj]
      };
    });

    showToast("Orden enviada a revisión del comercio.");
  };

  const approveOrder = (orderId: string, silent: boolean = false) => {
    const order = db.orders.find((o: any) => o.id === orderId);
    if (!order) return;

    const receiptNumber = `ONL-${Date.now().toString().slice(-4)}`;

    setDb((prev: any) => {
      const client = (prev.clients || []).find((c: any) => c.id === order.clientId);
      const kfsFeePercentage = client?.kfsFeePercentage || 0.03;
      const kreatekTotalFeeUSD = order.subtotalUSD * kfsFeePercentage; // Online orders do NOT have the $0.04 POS fee
      const kreatekTotalFeeEUR = (kreatekTotalFeeUSD * rates.USD) / rates.EUR;
      
      const promotoraFeeEUR = kreatekTotalFeeEUR * 0.20;
      const kreatekNetEUR = kreatekTotalFeeEUR - promotoraFeeEUR;
      const adBudgetEUR = kreatekNetEUR * 0.20;
      const finalNetEUR = kreatekNetEUR - adBudgetEUR;

      const updatedClients = (prev.clients || []).map((c: any) => 
        c.id === order.clientId ? { 
          ...c, 
          salesUSD: (c.salesUSD || 0) + order.subtotalUSD,
          kfsFeesOwedUSD: (c.kfsFeesOwedUSD || 0) + kreatekTotalFeeUSD 
        } : c
      );

      const updatedPromotoras = (prev.promotoras || []).map((p: any) => 
        p.id === client?.promotoraId ? {
          ...p,
          passiveEarningsEUR: (p.passiveEarningsEUR || 0) + promotoraFeeEUR
        } : p
      );

      const transactionObj = {
        id: `tx${Date.now()}`, 
        productId: order.productId, 
        amountUSD: order.amountUSD,
        subtotalUSD: order.subtotalUSD,
        ivaUSD: order.ivaUSD,
        igtfUSD: order.igtfUSD,
        paymentMethod: order.paymentMethod,
        receiptNumber,
        kreatekFeeEUR: kreatekTotalFeeEUR,
        reference: order.paymentReference,
        customerPhone: order.customerPhone,
        customerName: order.customerName,
        customerRif: order.customerRif,
        paymentScreenshot: order.paymentScreenshot,
        clientId: order.clientId,
        timestamp: new Date().toISOString(),
        shippingStatus: 'pending',
        appliedCouponCode: order.appliedCouponCode,
        couponDiscountUSD: order.couponDiscountUSD
      };

      // Handle CRM for online orders
      const pointsEarned = client?.loyaltyProgramActive ? order.amountUSD * 0.5 : 0;
      let updatedCrm = prev.crm || [];
      if (order.customerPhone) {
        const existing = updatedCrm.find((c: any) => c.phone === order.customerPhone);
        if (existing) {
          updatedCrm = updatedCrm.map((c: any) => c.phone === order.customerPhone ? {
            ...c, 
            totalSpent: c.totalSpent + order.amountUSD, 
            purchasesCount: c.purchasesCount + 1, 
            lastPurchase: new Date().toISOString(),
            kfsPoints: (c.kfsPoints || 0) + pointsEarned
          } : c);
        } else {
          updatedCrm = [...updatedCrm, { 
            id: `crm${Date.now()}`, 
            phone: order.customerPhone, 
            totalSpent: order.amountUSD, 
            purchasesCount: 1, 
            lastPurchase: new Date().toISOString(),
            kfsPoints: pointsEarned
          }];
        }
      }
      
      let updatedCustomers = prev.customers || [];
      if (order.customerPhone) {
        updatedCustomers = updatedCustomers.map((c: any) => {
          if (c.phone === order.customerPhone) {
            let newKP = c.k_points_balance || 0;
            if (order.kPointsToBurn > 0) {
              newKP = Math.max(0, newKP - order.kPointsToBurn);
            }
            // 1% cashback on online orders
            const cashbackKP = Math.round(order.amountUSD * 0.01 * 1000);
            newKP += cashbackKP;
            const newExpiry = cashbackKP > 0 ? new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString() : (newKP <= 0 ? null : c.k_points_expiry);
            
            return {
              ...c,
              k_points_balance: newKP,
              k_points_expiry: newExpiry
            };
          }
          return c;
        });
      }

      return {
        ...prev,
        clients: updatedClients,
        promotoras: updatedPromotoras,
        customers: updatedCustomers,
        crm: updatedCrm,
        orders: prev.orders.filter((o: any) => o.id !== orderId),
        transactions: [...prev.transactions, transactionObj],
        kreatekCore: {
          ...prev.kreatekCore,
          totalTransactions: (prev.kreatekCore?.totalTransactions || 0) + 1,
          earningsEUR: (prev.kreatekCore?.earningsEUR || 0) + kreatekTotalFeeEUR,
          netEarningsEUR: (prev.kreatekCore?.netEarningsEUR || 0) + finalNetEUR,
          adBudgetEUR: (prev.kreatekCore?.adBudgetEUR || 0) + adBudgetEUR,
          deletedKeys: [...(prev.kreatekCore?.deletedKeys || []), orderId]
        }
      };
    });
    showToast("Pago validado y orden procesada.");
    if (!silent) announcePaymentVoice(order.amountUSD || 0, order.paymentMethod || "online");
  };

  const rejectOrder = (orderId: string) => {
    setDb((prev: any) => {
      const order = prev.orders.find((o: any) => o.id === orderId);
      if (!order) return prev;
      
      const updatedProducts = (prev.products || []).map((p: any) => 
        p.id === order.productId && p.stock !== undefined ? { ...p, stock: p.stock + 1 } : p
      );
      
      const updatedCoupons = order.appliedCouponCode ? (prev.coupons || []).map((c: any) => 
        c.code.toUpperCase() === order.appliedCouponCode.toUpperCase() ? { ...c, usesCount: Math.max(0, c.usesCount - 1) } : c
      ) : prev.coupons;

      return {
        ...prev,
        products: updatedProducts,
        coupons: updatedCoupons,
        orders: prev.orders.filter((o: any) => o.id !== orderId),
        kreatekCore: {
          ...prev.kreatekCore,
          deletedKeys: [...(prev.kreatekCore?.deletedKeys || []), orderId]
        }
      };
    });
    showToast("Orden rechazada y el inventario fue restablecido.", "success");
  };

  const dispatchOrder = (txId: string, riderId?: string) => {
    setDb((prev: any) => {
      const updatedTxs = (prev.transactions || []).map((tx: any) => 
        tx.id === txId ? { ...tx, shippingStatus: 'dispatched', riderId: riderId || tx.riderId } : tx
      );
      return { ...prev, transactions: updatedTxs };
    });
    showToast("Orden marcada como ENVIADA exitosamente.");
  };

  const generateZReport = (vendedorId: string, clientId: string) => {
    let capturedZReport: any = null;
    setDb((prev: any) => {
      const shiftTxs = (prev.transactions || []).filter((tx: any) => tx.vendedorId === vendedorId && tx.clientId === clientId && !tx.zReported);
      
      if (shiftTxs.length === 0) {
        showToast("No hay transacciones nuevas para cerrar turno.", "error");
        return prev;
      }

      let totalUSD = 0;
      const breakdown: any = {};
      shiftTxs.forEach((tx: any) => {
        totalUSD += tx.amountUSD;
        breakdown[tx.paymentMethod] = (breakdown[tx.paymentMethod] || 0) + tx.amountUSD;
      });

      const zReportObj = {
        id: `z${Date.now()}`,
        vendedorId,
        clientId,
        totalUSD,
        breakdown,
        txCount: shiftTxs.length,
        timestamp: new Date().toISOString()
      };
      capturedZReport = zReportObj;

      const cashierObj = (prev.vendedores || []).find((v: any) => v.id === vendedorId) || (prev.clients || []).find((c: any) => c.id === vendedorId);
      const logObj = {
        id: `flog_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString(),
        clientId: clientId,
        cashierId: vendedorId,
        cashierName: cashierObj?.name || "Vendedor",
        command: "REPORTE Z",
        details: `Corte de caja Z realizado. Transacciones: ${shiftTxs.length}. Total facturado: ${totalUSD} USD.`
      };
      
      const updatedTxs = (prev.transactions || []).map((tx: any) => 
        (tx.vendedorId === vendedorId && tx.clientId === clientId && !tx.zReported) 
          ? { ...tx, zReported: true } 
          : tx
      );

      showToast("Corte de Caja Exitoso (Reporte Z Generado).");
      return {
        ...prev,
        transactions: updatedTxs,
        zReports: [...(prev.zReports || []), zReportObj],
        fiscalLogs: [logObj, ...(prev.fiscalLogs || [])]
      };
    });
    if (capturedZReport) {
      syncSingleZReport(capturedZReport);
    }
  };

  const processBlindCashCount = (auditInput: {
    vendedorId: string;
    clientId: string;
    terminalName?: string;
    declaredUSD: number;
    declaredBs: number;
    declaredDigitalUSD: number;
    notes?: string;
  }) => {
    let resultAudit: any = null;
    setDb((prev: any) => {
      const shiftTxs = (prev.transactions || []).filter(
        (tx: any) => tx.vendedorId === auditInput.vendedorId && tx.clientId === auditInput.clientId && !tx.zReported
      );

      let systemUSD = 0;
      shiftTxs.forEach((tx: any) => {
        systemUSD += (tx.amountUSD || 0);
      });

      const bcvRate = rates?.USD || 745.64;
      const bsInUSD = bcvRate > 0 ? (auditInput.declaredBs || 0) / bcvRate : 0;
      const declaredTotalUSD = (auditInput.declaredUSD || 0) + bsInUSD + (auditInput.declaredDigitalUSD || 0);
      const diffUSD = declaredTotalUSD - systemUSD;

      const status = Math.abs(diffUSD) < 0.05 ? "exact" : diffUSD > 0 ? "surplus" : "shortage";

      const cashierObj = (prev.vendedores || []).find((v: any) => v.id === auditInput.vendedorId) ||
        (prev.clients || []).find((c: any) => c.id === auditInput.vendedorId);

      resultAudit = {
        id: `blind_${Date.now()}`,
        vendedorId: auditInput.vendedorId,
        cashierName: cashierObj?.name || "Cajero",
        clientId: auditInput.clientId,
        terminalName: auditInput.terminalName || "Caja Principal",
        systemTotalUSD: Number(systemUSD.toFixed(2)),
        declaredCashUSD: auditInput.declaredUSD,
        declaredCashBs: auditInput.declaredBs,
        declaredDigitalUSD: auditInput.declaredDigitalUSD,
        declaredTotalUSD: Number(declaredTotalUSD.toFixed(2)),
        diffUSD: Number(diffUSD.toFixed(2)),
        status,
        txCount: shiftTxs.length,
        notes: auditInput.notes || "Sin novedades declaradas",
        timestamp: new Date().toISOString()
      };

      return {
        ...prev,
        blindAudits: [resultAudit, ...(prev.blindAudits || [])]
      };
    });

    logAction(
      auditInput.vendedorId,
      "BLIND_CASH_AUDIT",
      `Arqueo ciego completado: Declarado $${resultAudit?.declaredTotalUSD || 0} vs Sistema $${resultAudit?.systemTotalUSD || 0}. Diferencia: $${resultAudit?.diffUSD || 0} (${resultAudit?.status})`
    );

    // Ejecuta el cierre Z de turno
    generateZReport(auditInput.vendedorId, auditInput.clientId);

    if (resultAudit?.status === "exact") {
      showToast("¡Cuadre de caja perfecto! Reporte Z emitido sin discrepancias.", "success");
    } else if (resultAudit?.status === "surplus") {
      showToast(`Arqueo Z completado con SOBRANTE de +$${resultAudit?.diffUSD?.toFixed(2)} USD.`, "info");
    } else {
      showToast(`Arqueo Z completado con FALTANTE de -$${Math.abs(resultAudit?.diffUSD || 0).toFixed(2)} USD.`, "error");
    }

    return resultAudit;
  };

  const smsConciliator = (smsText: string) => {
    let bank = "Pago Móvil";
    let amount = 0;
    let reference = "";
    let phone = "";

    const text = smsText.toLowerCase();

    if (text.includes("mercantil")) bank = "Mercantil";
    else if (text.includes("banesco")) bank = "Banesco";
    else if (text.includes("provincial") || text.includes("bbva")) bank = "BBVA Provincial";
    else if (text.includes("venezuela") || text.includes("bdv")) bank = "Banco de Venezuela";
    else if (text.includes("bancamiga")) bank = "Bancamiga";
    else if (text.includes("bnc") || text.includes("nacional de credito")) bank = "BNC";
    else if (text.includes("tesoro")) bank = "Banco del Tesoro";
    else if (text.includes("bicentenario")) bank = "Banco Bicentenario";
    else if (text.includes("banplus")) bank = "Banplus";
    else if (text.includes("exterior")) bank = "Banco Exterior";
    else if (text.includes("caroni")) bank = "Banco Caroní";
    else if (text.includes("activo")) bank = "Banco Activo";
    else if (text.includes("del sur") || text.includes("delsur")) bank = "Del Sur";
    else if (text.includes("banfanb")) bank = "Banfanb";
    else if (text.includes("mi banco") || text.includes("mibanco")) bank = "Mi Banco";
    else if (text.includes("bancrecer")) bank = "Bancrecer";
    else if (text.includes("sofitasa")) bank = "Sofitasa";
    else if (text.includes("bod")) bank = "BOD";
    else if (text.includes("zinli")) bank = "Zinli";
    else if (text.includes("airtm")) bank = "AirTM";
    else if (text.includes("wally")) bank = "Wally Tech";
    else if (text.includes("ubbi")) bank = "Ubbi App";

    // Extract reference
    const refMatch = smsText.match(/(?:ref|referencia|nro|aprobacion|confirmacion)[:\s#]*([0-9]+)/i) || smsText.match(/\b([0-9]{6,12})\b/);
    if (refMatch) {
      reference = refMatch[1];
    }

    // Extract amount
    const amtMatch = smsText.match(/(?:bs\.?\s*|usd\s*|\$\s*)([0-9.,]+)/i) || smsText.match(/([0-9.,]+)\s*(?:bs|usd)/i);
    if (amtMatch) {
      const rawAmt = amtMatch[1];
      if (rawAmt.includes('.') && rawAmt.includes(',')) {
        amount = parseFloat(rawAmt.replace(/\./g, '').replace(/,/g, '.'));
      } else if (rawAmt.includes(',')) {
        amount = parseFloat(rawAmt.replace(/,/g, '.'));
      } else {
        amount = parseFloat(rawAmt);
      }
    }

    // Extract phone
    const phoneMatch = smsText.match(/\b(04\d{9})\b/);
    if (phoneMatch) {
      phone = phoneMatch[1];
    }

    if (!reference) {
      return { matched: false, error: "No se detectó un número de referencia válido en el SMS." };
    }

    // Search pending online orders by reference
    const pendingOrder = (db.orders || []).find((o: any) => {
      if (o.status !== 'pending') return false;
      const refClean = String(o.paymentReference || "").trim();
      return refClean === reference || (refClean.length >= 4 && reference.endsWith(refClean));
    });

    if (pendingOrder) {
      const merchant = (db.clients || []).find((c: any) => c.id === pendingOrder.clientId);
      const reconConfig = merchant?.paymentMethods?.reconciliationConfig || {};
      const tolerancePercent = reconConfig.tolerancePercent !== undefined ? (reconConfig.tolerancePercent / 100) : 0.01;
      const bcvRate = rates?.USD || 745.64;
      const orderDueBs = (pendingOrder.amountUSD || 0) * bcvRate;
      // Compare transferred Bolívares with live BCV rate using configured tolerance
      const isAmountMatching = amount <= 0 || amount >= orderDueBs * (1 - tolerancePercent);

      if (isAmountMatching) {
        announcePaymentVoice(pendingOrder.amountUSD || 0, "pago_movil", `Referencia ${String(reference || "").slice(-4)}`);
        if (reconConfig.autoApprove !== false) {
          approveOrder(pendingOrder.id);
        }
        return {
          matched: true,
          order: pendingOrder,
          bank,
          amount,
          reference,
          phone
        };
      } else {
        return {
          matched: false,
          bank,
          amount,
          reference,
          phone,
          error: `Referencia ${reference} detectada, pero el monto recibido (Bs. ${amount.toFixed(2)}) no cubre el total de la orden (Bs. ${orderDueBs.toFixed(2)} a tasa oficial BCV).`
        };
      }
    }

    return {
      matched: false,
      bank,
      amount,
      reference,
      phone,
      error: `Pago de Bs. ${amount} (Ref: ${reference}) leído con éxito, pero no coincide con ninguna orden online pendiente.`
    };
  };

  const registerCrmExpress = (idCard: string, name: string, surname: string, phone: string = "") => {
    setDb((prev: any) => {
      let updatedCrm = prev.crm || [];
      const existing = updatedCrm.find((c: any) => c.idCard === idCard);
      if (existing) {
        updatedCrm = updatedCrm.map((c: any) => c.idCard === idCard ? {
          ...c, name, surname, phone: phone || c.phone, lastPurchase: new Date().toISOString()
        } : c);
      } else {
        updatedCrm = [...updatedCrm, {
          id: `crm${Date.now()}`,
          idCard,
          name,
          surname,
          phone: phone || `0414-${Math.floor(1000000 + Math.random() * 9000000)}`,
          totalSpent: 0,
          purchasesCount: 0,
          lastPurchase: new Date().toISOString()
        }];
      }
      return {
        ...prev,
        crm: updatedCrm
      };
    });
  };

  const createVale = (valeData: any) => {
    const newVale = {
      ...valeData,
      id: `VALE-${Date.now().toString().slice(-4)}`,
      totalDueUSD: valeData.amountUSD * (1 + (valeData.surchargePct || 0)),
      status: "pending",
      timestamp: new Date().toISOString()
    };
    setDb((prev: any) => ({
      ...prev,
      vales: [...(prev.vales || []), newVale]
    }));
    syncSingleVale(newVale);
    showToast(`Vale emitido con éxito: ${newVale.id}`);
  };

  const payVale = (valeId: string, amount: number) => {
    setDb((prev: any) => {
      const updatedVales = (prev.vales || []).map((v: any) => {
        if (v.id === valeId) {
          const rem = Math.max(0, v.totalDueUSD - amount);
          return {
            ...v,
            totalDueUSD: rem,
            status: rem <= 0.01 ? "paid" : v.status
          };
        }
        return v;
      });
      return { ...prev, vales: updatedVales };
    });
    showToast(`Abono registrado para vale: ${valeId}`);
  };

  const processPayroll = (vendedorId: string, baseSalaryUSD: number) => {
    setDb((prev: any) => {
      const pendingVales = (prev.vales || []).filter((v: any) => v.targetId === vendedorId && v.status === "pending");
      let totalDeductions = 0;
      const updatedVales = (prev.vales || []).map((v: any) => {
        if (v.targetId === vendedorId && v.status === "pending") {
          totalDeductions += v.totalDueUSD;
          return { ...v, status: "paid", totalDueUSD: 0 };
        }
        return v;
      });
      
      const netPayout = Math.max(0, baseSalaryUSD - totalDeductions);
      
      const newLog = {
        id: `payroll_${Date.now()}`,
        date: new Date().toISOString(),
        actor: "System",
        action: "PROCESS_PAYROLL",
        details: `Nómina liquidada para vendedor ${vendedorId}. Base: $${baseSalaryUSD.toFixed(2)}. Descuentos: $${totalDeductions.toFixed(2)}. Neto: $${netPayout.toFixed(2)}.`
      };

      return {
        ...prev,
        vales: updatedVales,
        auditLogs: [...(prev.auditLogs || []), newLog]
      };
    });
    showToast(`Nómina liquidada. Descuentos aplicados automáticamente.`, "success");
  };

  const registerPosTerminal = (posData: any) => {
    if (!posData || !posData.name || !posData.connectionInfo) {
      showToast("Error: Nombre y Datos de Conexión del POS son obligatorios", "error");
      return;
    }
    const newPos = {
      ...posData,
      id: `POS-${Date.now().toString().slice(-4)}`,
      status: "connected",
      transactionsCount: 0,
      totalAmountUSD: 0,
      timestamp: new Date().toISOString()
    };
    setDb((prev: any) => ({
      ...prev,
      posTerminals: [...(prev.posTerminals || []), newPos]
    }));
    showToast(`Punto de Venta registrado con éxito: ${newPos.name}`, "success");
  };

  const deletePosTerminal = (posId: string) => {
    setDb((prev: any) => ({
      ...prev,
      posTerminals: (prev.posTerminals || []).filter((p: any) => p.id !== posId),
      kreatekCore: {
        ...(prev.kreatekCore || {}),
        deletedKeys: [...(prev.kreatekCore?.deletedKeys || []), posId]
      }
    }));
    showToast("Terminal POS eliminado", "success");
  };

  const toggleLoyaltyProgram = (clientId: string, isActive: boolean) => {
    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) => c.id === clientId ? { ...c, loyaltyProgramActive: isActive } : c)
    }));
    showToast(`Programa de Fidelización ${isActive ? "Activado" : "Desactivado"}.`, "success");
  };

  const triggerGhostTrap = (vendedorId: string, amount: number, method: string) => {
    const newLog = {
      id: `gt-${Date.now()}`,
      vendedorId,
      amountUSD: amount,
      method,
      timestamp: new Date().toISOString()
    };
    setDb((prev: any) => ({
      ...prev,
      ghostLogs: [...(prev.ghostLogs || []), newLog]
    }));
    // Silent execution, no toast for the employee
    console.log(`[Ghost Protocol] Detonando captura forense: Vendedor ${vendedorId} intentó anular ${amount} USD.`);
  };

  const queryGlobalBarcode = async (barcode: string) => {
    if (!barcode) return null;
    
    // 1. Catálogo local de alta velocidad (Garantía de Offline-First)
    if (VENEZUELAN_PRODUCTS_CATALOG[barcode]) {
      console.log(`[${KFS_BRAND.productAcronym} Offline Catalog] Encontrado localmente:`, VENEZUELAN_PRODUCTS_CATALOG[barcode]);
      return {
        barcode,
        ...VENEZUELAN_PRODUCTS_CATALOG[barcode],
        source: "local_venezuela"
      };
    }
    
    // 2. Consulta en la base de datos de Supabase Cloud
    if (isSupabaseConfigured && networkState === "online") {
      try {
        const { data, error } = await supabase
          .from("kfs_global_products_catalog")
          .select("*")
          .eq("barcode", barcode)
          .single();
        
        if (data && !error) {
          console.log(`[${KFS_BRAND.productAcronym} Supabase Catalog] Encontrado en la nube:`, data);
          return {
            barcode: data.barcode,
            name: data.name,
            imgUrl: data.image_url,
            category: data.category,
            brand: data.brand,
            source: "supabase_cloud"
          };
        }
      } catch (err) {
        console.warn(`[${KFS_BRAND.productAcronym} Supabase Catalog] Error consultando Supabase:`, err);
      }
    }
    
    // 3. Consulta en tiempo real vía Endpoint Inteligente (/api/barcode/[code]) con fallback a Open Food Facts
    try {
      const res = await fetch(`/api/barcode/${encodeURIComponent(barcode)}`);
      if (res.ok) {
        const json = await res.json();
        if (json.found && json.product) {
          console.log(`[${KFS_BRAND.productAcronym} Barcode API] Encontrado vía API:`, json.product);
          return {
            ...json.product,
            source: json.source || "api_resolver"
          };
        }
      }
    } catch (_) {
      // Silencioso en modo sin red
    }
    
    return null;
  };

  const updateStoreSettings = (clientId: string, settings: any) => {
    let updatedClient: any = null;
    setDb((prev: any) => {
      const updatedClients = (prev.clients || []).map((c: any) => {
        if (c.id === clientId) {
          updatedClient = { ...c, storeSettings: { ...(c.storeSettings || {}), ...settings } };
          return updatedClient;
        }
        return c;
      });
      return { ...prev, clients: updatedClients };
    });
    if (updatedClient) {
      syncSingleClient(updatedClient);
    }
    setCurrentUser((prev: any) => {
      if (prev && prev.id === clientId) {
        return {
          ...prev,
          storeSettings: { ...(prev.storeSettings || {}), ...settings }
        };
      }
      return prev;
    });
    showToast("Configuración de tienda actualizada exitosamente.");
  };

  const toggleProductFeatured = (productId: string, isFeatured: boolean) => {
    setDb((prev: any) => ({
      ...prev,
      products: (prev.products || []).map((p: any) => 
        p.id === productId ? { ...p, isFeatured } : p
      )
    }));
    showToast(isFeatured ? "Producto marcado como Estrella ⭐" : "Producto quitado de Destacados");
  };

  const updatePaymentMethods = (clientId: string, methods: any) => {
    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) => c.id === clientId ? { ...c, paymentMethods: methods } : c)
    }));
    setCurrentUser((prev: any) => {
      if (prev && prev.id === clientId) {
        return {
          ...prev,
          paymentMethods: methods
        };
      }
      return prev;
    });
    showToast("Métodos de pago guardados exitosamente en la bóveda", "success");
    logAction("Dueño", "UPDATE_PAYMENT_METHODS", "Se actualizaron los métodos de pago.");
  };

  const registerCandidate = async (candidateData: any, customerId: string) => {
    const cvUrl = candidateData.cvFile && candidateData.cvFile.startsWith("data:")
      ? await uploadAsset(`cvs/${candidateData.phone || "anon"}_cv.pdf`, candidateData.cvFile)
      : candidateData.cvFile;

    const rawProof = candidateData.registrationPaymentProof || candidateData.registrationPaymentScreenshot || "";
    const screenshotUrl = rawProof && rawProof.startsWith("data:")
      ? await uploadAsset(`screenshots/${candidateData.phone || "anon"}_payment.png`, rawProof)
      : rawProof;

    let deductionSuccessful = false;

    setDb((prev: any) => {
      const existingCandidates = prev.candidates || [];
      const filtered = existingCandidates.filter((c: any) => c.phone !== candidateData.phone);
      
      const customerIdx = prev.customers?.findIndex((c: any) => c.id === customerId);
      const updatedCustomers = [...(prev.customers || [])];

      if (candidateData.registrationPaymentStatus !== "approved") {
        if (customerIdx !== undefined && customerIdx !== -1 && updatedCustomers[customerIdx]?.walletUSD >= 1) {
          updatedCustomers[customerIdx] = {
            ...updatedCustomers[customerIdx],
            walletUSD: updatedCustomers[customerIdx].walletUSD - 1
          };
          deductionSuccessful = true;
        }
        candidateData.registrationPaymentStatus = "pending_approval";
      } else {
        deductionSuccessful = true;
      }

      const newCandidate = {
        ...candidateData,
        cvFile: cvUrl,
        registrationPaymentProof: screenshotUrl,
        registrationPaymentScreenshot: screenshotUrl,
        id: candidateData.id || `cand_${Date.now()}`,
        status: candidateData.status || "pending",
        createdAt: new Date().toISOString()
      };

      return {
        ...prev,
        customers: updatedCustomers,
        candidates: [...filtered, newCandidate]
      };
    });

    if (deductionSuccessful) {
      showToast(`Perfil laboral publicado. Se debitó $1.00 USD de tu saldo. En espera de aprobación por el ${KFS_BRAND.productAcronym} Core.`, "success");
    } else {
      showToast(`Perfil laboral publicado con tu comprobante de Pago Móvil ($1.00 USD). En espera de aprobación por el ${KFS_BRAND.productAcronym} Core.`, "success");
    }
  };

  const unlockCandidateContact = async (candidateId: string, clientId: string) => {
    let deductionSuccessful = false;

    setDb((prev: any) => {
      const clientIdx = prev.clients?.findIndex((c: any) => c.id === clientId);
      if (clientIdx === -1) return prev;

      const updatedClients = [...(prev.clients || [])];
      
      if (updatedClients[clientIdx].walletBalanceUSD >= 10) {
        updatedClients[clientIdx] = {
          ...updatedClients[clientIdx],
          walletBalanceUSD: updatedClients[clientIdx].walletBalanceUSD - 10
        };
        deductionSuccessful = true;
      } else {
        setTimeout(() => showToast("Saldo insuficiente. Necesitas al menos $10 USD en tu Reserva Central para desbloquear.", "error"), 50);
        return prev;
      }

      const newUnlock = {
        id: `unl_${Date.now()}`,
        clientId,
        candidateId,
        status: "approved", // Inmediatamente aprobado por deducción automática
        paymentMethod: "internal_balance",
        amountUSD: 10,
        timestamp: new Date().toISOString()
      };

      // Distribute {KFS_BRAND.productAcronym} Core earnings
      const feeEUR = (10 * prev.kreatekCore.wipeVersion || 1) > 0 ? (10 * rates.USD) / rates.EUR : 10;
      const promoCut = feeEUR * 0.20;
      const finalNetEUR = feeEUR - promoCut;

      const updatedPromotoras = (prev.promotoras || []).map((p: any) =>
        p.id === updatedClients[clientIdx].promotoraId
          ? { ...p, passiveEarningsEUR: (p.passiveEarningsEUR || 0) + promoCut }
          : p
      );

      return {
        ...prev,
        clients: updatedClients,
        promotoras: updatedPromotoras,
        kreatekCore: {
          ...prev.kreatekCore,
          earningsEUR: (prev.kreatekCore?.earningsEUR || 0) + feeEUR,
          netEarningsEUR: (prev.kreatekCore?.netEarningsEUR || 0) + finalNetEUR
        },
        unlockedContacts: [...(prev.unlockedContacts || []), newUnlock]
      };
    });

    if (deductionSuccessful) {
      setTimeout(() => showToast("¡Contacto desbloqueado! Se debitaron $10 USD de tu Reserva Central.", "success"), 50);
    }
  };

  const addCandidateNotification = (candidate: any, title: string, message: string) => {
    const newNotif = {
      id: `notif_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      title,
      message,
      timestamp: new Date().toISOString(),
      read: false
    };
    return {
      ...candidate,
      notifications: [...(candidate.notifications || []), newNotif]
    };
  };

  const approveUnlock = (unlockId: string) => {
    setDb((prev: any) => {
      const unlock = prev.unlockedContacts?.find((u: any) => u.id === unlockId);
      if (!unlock) return prev;

      const client = (prev.clients || []).find((c: any) => c.id === unlock.clientId);
      const feeEUR = (10 * rates.USD) / rates.EUR;
      const promoCut = feeEUR * 0.20;
      const finalNetEUR = feeEUR - promoCut;

      const updatedPromotoras = (prev.promotoras || []).map((p: any) =>
        p.id === client?.promotoraId ? { ...p, passiveEarningsEUR: (p.passiveEarningsEUR || 0) + promoCut } : p
      );

      const updatedCore = {
        ...prev.kreatekCore,
        earningsEUR: (prev.kreatekCore.earningsEUR || 0) + feeEUR,
        netEarningsEUR: (prev.kreatekCore.netEarningsEUR || 0) + finalNetEUR
      };

      const updatedCandidates = prev.candidates.map((c: any) => {
        if (c.id === unlock.candidateId) {
          const updated = { ...c, hiringState: "interviewing", interviewingClientId: unlock.clientId };
          return addCandidateNotification(
            updated,
            "Contacto Desbloqueado / Entrevista Iniciada 💬",
            `El comercio "${client?.company || "Un comercio"}" ha desbloqueado tus datos de contacto y ha iniciado un proceso de entrevista contigo.`
          );
        }
        return c;
      });

      setTimeout(() => showToast("Pago de desbloqueo aprobado.", "success"), 50);

      return {
        ...prev,
        promotoras: updatedPromotoras,
        kreatekCore: updatedCore,
        candidates: updatedCandidates,
        unlockedContacts: prev.unlockedContacts.map((u: any) =>
          u.id === unlockId ? { ...u, status: "approved" } : u
        )
      };
    });
  };

  const rejectUnlock = (unlockId: string) => {
    setDb((prev: any) => {
      setTimeout(() => showToast("Pago de desbloqueo rechazado.", "error"), 50);
      return {
        ...prev,
        unlockedContacts: prev.unlockedContacts.map((u: any) =>
          u.id === unlockId ? { ...u, status: "rejected" } : u
        )
      };
    });
  };

  const toggleCandidateBacking = (candidateId: string) => {
    setDb((prev: any) => {
      const updatedCandidates = prev.candidates.map((c: any) => {
        if (c.id === candidateId) {
          const newStatus = c.status === "backed" ? "pending" : "backed";
          setTimeout(() => showToast(newStatus === "backed" ? `Candidato ahora respaldado por ${KFS_BRAND.productAcronym} OS` : `Respaldo ${KFS_BRAND.productAcronym} OS removido`, "success"), 50);
          const updated = { ...c, status: newStatus };
          return addCandidateNotification(
            updated,
            newStatus === "backed" ? "Sello de Aval Otorgado 🏆" : `Aval ${KFS_BRAND.productAcronym} OS Removido`,
            newStatus === "backed"
              ? `¡Felicidades! Tu perfil ha recibido el Sello Dorado de Aval por parte del soporte de ${KFS_BRAND.productAcronym} OS.`
              : `El Aval de ${KFS_BRAND.productAcronym} OS ha sido removido de tu perfil.`
          );
        }
        return c;
      });
      return {
        ...prev,
        candidates: updatedCandidates
      };
    });
  };

  const approveCandidateRegistration = (candidateId: string) => {
    setDb((prev: any) => {
      const feeEUR = (1 * rates.USD) / rates.EUR;
      const updatedCore = {
        ...prev.kreatekCore,
        earningsEUR: (prev.kreatekCore.earningsEUR || 0) + feeEUR,
        netEarningsEUR: (prev.kreatekCore.netEarningsEUR || 0) + feeEUR
      };
      
      const updatedCandidates = prev.candidates.map((c: any) => {
        if (c.id === candidateId) {
          const updated = { ...c, registrationPaymentStatus: "approved", hiringState: "available" };
          return addCandidateNotification(
            updated,
            "Postulación Aprobada ($1 USD) 🟢",
            `Tu pago de $1 USD fue verificado con éxito. Tu perfil ya está activo y visible para los comercios de ${KFS_BRAND.productAcronym} OS.`
          );
        }
        return c;
      });

      setTimeout(() => showToast("Registro de candidato aprobado ($1 USD).", "success"), 50);
      return {
        ...prev,
        kreatekCore: updatedCore,
        candidates: updatedCandidates
      };
    });
  };

  const rejectCandidateRegistration = (candidateId: string) => {
    setDb((prev: any) => {
      const updatedCandidates = prev.candidates.map((c: any) => {
        if (c.id === candidateId) {
          const updated = { ...c, registrationPaymentStatus: "rejected" };
          return addCandidateNotification(
            updated,
            "Pago de Postulación Rechazado ⚠️",
            "Tu reporte de pago de $1 USD fue rechazado por discrepancias de conciliación. Por favor, reenvía los datos de transferencia en tu portal."
          );
        }
        return c;
      });
      setTimeout(() => showToast("Registro de candidato rechazado.", "error"), 50);
      return {
        ...prev,
        candidates: updatedCandidates
      };
    });
  };

  const hireCandidate = (candidateId: string, clientId: string) => {
    setDb((prev: any) => {
      const client = (prev.clients || []).find((cl: any) => cl.id === clientId);
      const updatedCandidates = prev.candidates.map((c: any) => {
        if (c.id === candidateId) {
          const updated = { ...c, hiringState: "hired", interviewingClientId: clientId };
          return addCandidateNotification(
            updated,
            "¡Has sido Contratado! 🎉",
            `¡Felicitaciones! Has sido marcado como CONTRATADO por el comercio "${client?.company || "el comercio"}".`
          );
        }
        return c;
      });
      setTimeout(() => showToast("Candidato marcado como CONTRATADO.", "success"), 50);
      return {
        ...prev,
        candidates: updatedCandidates
      };
    });
  };

  const releaseCandidate = (candidateId: string, clientId: string, reviewData?: { rating: number; comment: string }) => {
    setDb((prev: any) => {
      const candidate = prev.candidates.find((c: any) => c.id === candidateId);
      if (!candidate) return prev;

      const client = (prev.clients || []).find((cl: any) => cl.id === clientId);
      
      let updatedReviews = candidate.reviews || [];
      if (reviewData && reviewData.rating > 0) {
        updatedReviews = [
          ...updatedReviews,
          {
            id: `rev_${Date.now()}`,
            rating: reviewData.rating,
            comment: reviewData.comment || "",
            clientName: client?.company || "Comercio",
            timestamp: new Date().toISOString()
          }
        ];
      }

      const updatedCandidates = prev.candidates.map((c: any) => {
        if (c.id === candidateId) {
          const updated = {
            ...c,
            hiringState: "available",
            interviewingClientId: null,
            reviews: updatedReviews
          };
          return addCandidateNotification(
            updated,
            "Proceso de Entrevista Concluido 🔓",
            `Tu proceso con "${client?.company || "el comercio"}" ha terminado. Tu perfil vuelve a estar disponible para todos los comercios.`
          );
        }
        return c;
      });

      setTimeout(() => showToast("Candidato liberado y devuelto a la bolsa.", "success"), 50);

      return {
        ...prev,
        candidates: updatedCandidates
      };
    });
  };

  const markNotificationsAsRead = (userIdOrCandidateId?: string) => {
    setDb((prev: any) => ({
      ...prev,
      candidates: (prev.candidates || []).map((c: any) =>
        !userIdOrCandidateId || c.id === userIdOrCandidateId
          ? {
              ...c,
              notifications: (c.notifications || []).map((n: any) => ({ ...n, read: true }))
            }
          : c
      ),
      notifications: (prev.notifications || []).map((n: any) => ({ ...n, read: true }))
    }));
  };

  const updateCvBuilderOption = (candidateId: string, useBuilder: boolean) => {
    setDb((prev: any) => ({
      ...prev,
      candidates: (prev.candidates || []).map((c: any) =>
        c.id === candidateId ? { ...c, useKfsCvBuilder: useBuilder } : c
      )
    }));
    showToast(useBuilder ? `CV Digital ${KFS_BRAND.productAcronym} activado.` : `CV Digital ${KFS_BRAND.productAcronym} desactivado.`);
  };

  // ==========================================
  // DELIVERY RIDER FUNCTIONS
  // ==========================================

  const registerRider = async (riderData: any) => {
    const cleanPhone = (riderData.phone || "").replace(/[^0-9]/g, "");
    const cleanEmail = (riderData.email || "").trim().toLowerCase();
    const existing = db.riders?.find((r: any) => {
      const rEmail = (r.email || "").trim().toLowerCase();
      const rPhone = (r.phone || "").replace(/[^0-9]/g, "");
      return (cleanEmail && rEmail === cleanEmail) || (cleanPhone && rPhone === cleanPhone);
    });
    if (existing) {
      const hashedPass = await hashPassword(riderData.password || "");
      if (!existing.password || existing.password === riderData.password || existing.password === hashedPass || (existing.id === DEMO_COMMERCE_ID && riderData.password === "000")) {
        setCurrentUser({ ...existing, role: "rider" });
        setView("rider");
        showToast(`Rider existente detectado. Sesión iniciada: ${existing.name}`, "success");
        return;
      }
      showToast("Este correo o teléfono ya está registrado como rider.", "error");
      return;
    }
    // Supabase Auth Integration
    try {
      const { error } = await supabase.auth.signUp({
        email: riderData.email,
        password: riderData.password,
        options: { data: { full_name: riderData.name, role: "rider" } }
      });
      if (error) {
        showToast("Aviso Supabase (Nube): " + error.message, "warning");
      }
    } catch (e: any) {
      showToast("Supabase no configurado o sin conexión: " + e.message, "warning");
    }

    const newRider = {
      ...riderData,
      password: await hashPassword(riderData.password),
      id: `rider_${Date.now()}`,
      status: "pending",
      associatedBusinesses: [],
      deliveriesCompleted: 0,
      totalEarningsUSD: 0,
      isWorking: false,
      sessionStart: null,
      totalHours: 0,
      createdAt: new Date().toISOString()
    };
    setDb((prev: any) => ({
      ...prev,
      riders: [...(prev.riders || []), newRider]
    }));
    syncSingleRider(newRider);
    logAction("System", "REGISTER_RIDER", `Rider solicitó registro: ${riderData.name}`);
    showToast("Solicitud de Delivery enviada. Esperando aprobación del Arquitecto.");
    setView("login");
  };

  const approveRider = (riderId: string) => {
    setDb((prev: any) => ({
      ...prev,
      riders: (prev.riders || []).map((r: any) => r.id === riderId ? { ...r, status: "approved" } : r)
    }));
    logAction("Core", "APPROVE_RIDER", `Rider ${riderId} aprobado.`);
    showToast("Rider aprobado y activado.", "success");
  };

  const rejectRider = (riderId: string) => {
    setDb((prev: any) => ({
      ...prev,
      riders: Array.isArray(prev.riders) ? (prev.riders || []).filter((r: any) => r?.id !== riderId) : [],
      kreatekCore: {
        ...(prev.kreatekCore || {}),
        deletedKeys: Array.isArray(prev.kreatekCore?.deletedKeys) ? [...new Set([...prev.kreatekCore.deletedKeys, riderId])] : [riderId]
      }
    }));
    logAction("Core", "REJECT_RIDER", `Rider ${riderId} rechazado y eliminado.`);
    showToast("Solicitud de rider rechazada y eliminada.", "error");
  };

  const assignRiderToBusiness = (riderId: string, clientId: string) => {
    setDb((prev: any) => {
      const rider = (prev.riders || []).find((r: any) => r.id === riderId);
      if (!rider) return prev;
      if (rider.status !== "approved") {
        setTimeout(() => showToast("El rider debe estar aprobado primero.", "error"), 50);
        return prev;
      }
      if ((rider.associatedBusinesses || []).length >= 2) {
        setTimeout(() => showToast("Este rider ya está asociado al máximo de 2 negocios.", "error"), 50);
        return prev;
      }
      if ((rider.associatedBusinesses || []).includes(clientId)) {
        setTimeout(() => showToast("Este rider ya está asociado a este negocio.", "error"), 50);
        return prev;
      }
      // Check business rider limit (2)
      const businessRiderCount = (prev.riders || []).filter((r: any) => (r.associatedBusinesses || []).includes(clientId)).length;
      if (businessRiderCount >= 2) {
        setTimeout(() => showToast("Este negocio ya tiene el máximo de 2 riders.", "error"), 50);
        return prev;
      }
      const updatedRiders = (prev.riders || []).map((r: any) =>
        r.id === riderId ? { ...r, associatedBusinesses: [...(r.associatedBusinesses || []), clientId] } : r
      );
      setTimeout(() => showToast("Rider asociado al negocio exitosamente.", "success"), 50);
      return { ...prev, riders: updatedRiders };
    });
  };

  const removeRiderFromBusiness = (riderId: string, clientId: string) => {
    setDb((prev: any) => ({
      ...prev,
      riders: (prev.riders || []).map((r: any) =>
        r.id === riderId ? { ...r, associatedBusinesses: (r.associatedBusinesses || []).filter((id: string) => id !== clientId) } : r
      )
    }));
    showToast("Rider desasociado del negocio.", "success");
  };

  const assignDeliveryToOrder = (txId: string, clientId: string) => {
    setDb((prev: any) => {
      const businessRiders = (prev.riders || []).filter((r: any) => r.status === "approved" && (r.associatedBusinesses || []).includes(clientId));
      if (businessRiders.length === 0) {
        setTimeout(() => showToast("No hay riders disponibles para este negocio.", "error"), 50);
        return prev;
      }
      // Get current round-robin index for this client
      const client = (prev.clients || []).find((c: any) => c.id === clientId);
      const currentIndex = client?.deliveryRoundRobinIndex || 0;
      const assignedRider = businessRiders[currentIndex % businessRiders.length];
      const nextIndex = currentIndex + 1;

      const updatedClients = (prev.clients || []).map((c: any) =>
        c.id === clientId ? { ...c, deliveryRoundRobinIndex: nextIndex } : c
      );

      const updatedTransactions = (prev.transactions || []).map((tx: any) =>
        tx.id === txId ? {
          ...tx,
          assignedRiderId: assignedRider.id,
          assignedRiderName: assignedRider.name,
          deliveryFeeUSD: 2,
          deliveryStatus: "assigned",
          riderPagoMovil: assignedRider.pagoMovil || null,
          // Delivery destination address from business settings
          deliveryAddress: client?.storeSettings?.deliveryAddress || client?.address || "",
          deliveryCity: client?.storeSettings?.deliveryCity || "",
          deliveryReference: client?.storeSettings?.deliveryReference || "",
          deliveryBusinessName: client?.company || "",
        } : tx
      );

      const updatedRiders = (prev.riders || []).map((r: any) =>
        r.id === assignedRider.id ? {
          ...r,
          deliveriesCompleted: (r.deliveriesCompleted || 0) + 1,
          totalEarningsUSD: (r.totalEarningsUSD || 0) + 2
        } : r
      );

      setTimeout(() => showToast(`Delivery asignado a ${assignedRider.name}. Tarifa: $2 USD.`, "success"), 50);
      return { ...prev, clients: updatedClients, transactions: updatedTransactions, riders: updatedRiders };
    });
  };

  const updateRiderPagoMovil = (riderId: string, pagoMovil: any) => {
    setDb((prev: any) => ({
      ...prev,
      riders: (prev.riders || []).map((r: any) =>
        r.id === riderId ? { ...r, pagoMovil } : r
      )
    }));
    if (currentUser?.id === riderId) {
      setCurrentUser((prev: any) => ({ ...prev, pagoMovil }));
    }
    showToast("Datos de Pago Móvil actualizados.", "success");
  };

  // ========== DELIVERY LIFECYCLE ==========

  const riderCheckIn = (riderId: string) => {
    setDb((prev: any) => ({
      ...prev,
      riders: (prev.riders || []).map((r: any) =>
        r.id === riderId ? { ...r, isWorking: true, sessionStart: Date.now() } : r
      )
    }));
    showToast("Check-In exitoso. Sesión iniciada.", "success");
  };

  const riderCheckOut = (riderId: string) => {
    setDb((prev: any) => ({
      ...prev,
      riders: (prev.riders || []).map((r: any) => {
        if (r.id === riderId && r.sessionStart) {
          const hoursWorked = (Date.now() - r.sessionStart) / (1000 * 60 * 60);
          return { ...r, isWorking: false, sessionStart: null, totalHours: (r.totalHours || 0) + hoursWorked };
        }
        return r;
      })
    }));
    showToast("Check-Out exitoso. Horas registradas.", "success");
  };

  const markAsPickedUp = (txId: string) => {
    setDb((prev: any) => ({
      ...prev,
      transactions: (prev.transactions || []).map((tx: any) =>
        tx.id === txId ? { ...tx, shippingStatus: "picked_up", pickedUpAt: new Date().toISOString() } : tx
      )
    }));
    showToast("Pedido marcado como RECOGIDO. El cliente ha sido notificado.", "success");
  };

  const confirmDelivery = (txId: string) => {
    let deliveryFee = 2.0;
    let targetRiderId = "";

    setDb((prev: any) => {
      const tx = (prev.transactions || []).find((t: any) => t.id === txId);
      if (tx) {
        targetRiderId = tx.assignedRiderId;
        if (tx.deliveryFeeUSD && Number(tx.deliveryFeeUSD) > 0) {
          deliveryFee = Number(tx.deliveryFeeUSD);
        } else {
          const storePos = getStoreCoords(tx.clientId);
          const custPos = getCustomerCoords(tx.customerPhone || tx.customerId || "default_customer");
          deliveryFee = calculateDeliveryFeeUSD(storePos, custPos);
        }
      }

      return {
        ...prev,
        transactions: (prev.transactions || []).map((t: any) =>
          t.id === txId
            ? {
                ...t,
                shippingStatus: "delivered",
                deliveryStatus: "delivered",
                deliveredAt: new Date().toISOString(),
                deliveryFeeUSD: deliveryFee
              }
            : t
        ),
        riders: (prev.riders || []).map((r: any) =>
          r.id === targetRiderId
            ? {
                ...r,
                walletBalanceUSD: Number(((r.walletBalanceUSD || 0) + deliveryFee).toFixed(2))
              }
            : r
        )
      };
    });

    // Persistir entrega y abonar tarifa atómicamente a la billetera del rider en PostgreSQL (sin condición de carrera)
    if (isSupabaseConfigured && targetRiderId) {
      supabase
        .rpc("complete_rider_delivery", {
          p_tx_id: txId,
          p_rider_id: targetRiderId,
          p_fee_usd: deliveryFee
        })
        .then(({ data, error }: any) => {
          if (error) {
            console.warn("[Rider Delivery RPC Error]:", error.message);
          } else if (data?.new_wallet_balance !== undefined) {
            setDb((prev: any) => ({
              ...prev,
              riders: (prev.riders || []).map((r: any) =>
                r.id === targetRiderId ? { ...r, walletBalanceUSD: Number(data.new_wallet_balance) } : r
              )
            }));
          }
        });
    }

    showToast(`✅ Entrega confirmada. Tarifa de $${deliveryFee.toFixed(2)} USD abonada a la billetera del Rider.`, "success");
  };

  const rateRider = (txId: string, stars: number, comment: string = "") => {
    setDb((prev: any) => ({
      ...prev,
      transactions: (prev.transactions || []).map((tx: any) =>
        tx.id === txId ? { ...tx, riderRating: stars, riderRatingComment: comment, ratedAt: new Date().toISOString() } : tx
      ),
      riders: (prev.riders || []).map((r: any) => {
        const riderTxs = (prev.transactions || []).filter((tx: any) => tx.assignedRiderId === r.id && tx.riderRating);
        const newTx = { riderRating: stars };
        const allRatings = [...riderTxs, newTx].map((tx: any) => tx.riderRating);
        const avg = allRatings.reduce((a: number, b: number) => a + b, 0) / allRatings.length;
        return riderTxs.some((tx: any) => tx.id === txId) || (prev.transactions || []).find((tx: any) => tx.id === txId)?.assignedRiderId === r.id
          ? { ...r, averageRating: Math.round(avg * 10) / 10, totalRatings: allRatings.length }
          : r;
      })
    }));
    showToast(`\u2605 Calificación de ${stars} estrellas enviada. \u00a1Gracias!`, "success");
  };

  const updateRiderGPS = (riderId: string, lat: number, lng: number) => {
    setDb((prev: any) => ({
      ...prev,
      riders: (prev.riders || []).map((r: any) =>
        r.id === riderId ? { ...r, lastLat: lat, lastLng: lng, lastLocationAt: new Date().toISOString() } : r
      )
    }));
  };

  // ========== BUSINESS CONFIG ==========

  const toggleBusinessOpen = (clientId: string) => {
    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) =>
        c.id === clientId ? { ...c, isOpen: !c.isOpen } : c
      )
    }));
  };

  const updateBusinessConfig = (clientId: string, config: { schedule?: any; deliveryRadiusKm?: number }) => {
    setDb((prev: any) => ({
      ...prev,
      clients: (prev.clients || []).map((c: any) =>
        c.id === clientId ? { ...c, ...config } : c
      )
    }));
    showToast("Configuración del negocio actualizada.", "success");
  };

  const createCoupon = (couponData: any) => {
    const newCoupon = {
      id: `coup_${Date.now()}`,
      usesCount: 0,
      isActive: true,
      createdAt: new Date().toISOString(),
      ...couponData,
      code: couponData.code.toUpperCase().trim()
    };
    setDb((prev: any) => ({
      ...prev,
      coupons: [...(prev.coupons || []), newCoupon]
    }));
    showToast(`Cupón ${newCoupon.code} creado con éxito.`, "success");
    logAction(currentUser?.name || "System", "CREATE_COUPON", `Cupón ${newCoupon.code} creado.`);
  };

  const deleteCoupon = (couponId: string) => {
    setDb((prev: any) => ({
      ...prev,
      coupons: (prev.coupons || []).filter((c: any) => c.id !== couponId)
    }));
    showToast("Cupón eliminado.", "success");
  };

  const toggleCouponActive = (couponId: string) => {
    setDb((prev: any) => ({
      ...prev,
      coupons: (prev.coupons || []).map((c: any) => 
        c.id === couponId ? { ...c, isActive: !c.isActive } : c
      )
    }));
    showToast("Estado del cupón actualizado.", "success");
  };

  const logFiscalAction = (clientId: string, cashierId: string, cashierName: string, command: string, details: string) => {
    const newLog = {
      id: `flog_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString(),
      clientId,
      cashierId,
      cashierName,
      command,
      details
    };
    setDb((prev: any) => ({
      ...prev,
      fiscalLogs: [newLog, ...(prev.fiscalLogs || [])]
    }));
  };

  const editProduct = (productId: string, updatedFields: any) => {
    let updatedProduct: any = null;
    setDb((prev: any) => {
      const updatedProducts = (prev.products || []).map((p: any) => {
        if (p.id === productId) {
          updatedProduct = { ...p, ...updatedFields, priceUSD: updatedFields.priceUSD !== undefined ? Number(updatedFields.priceUSD) : p.priceUSD };
          return updatedProduct;
        }
        return p;
      });
      return { ...prev, products: updatedProducts };
    });
    if (updatedProduct) {
      syncSingleProduct(updatedProduct);
    }
    showToast("✅ Producto modificado exitosamente.", "success");
  };

  const createRewardTask = async (taskData: any) => {
    const newTask = {
      id: `task_${Date.now()}`,
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
      createdBy: currentUser?.name || currentUser?.company || "Arquitecto Core",
      ...taskData
    };
    setDb((prev: any) => ({
      ...prev,
      rewardTasks: [newTask, ...(prev.rewardTasks || [])]
    }));
    showToast("✅ Tarea de recompensa creada y desplegada", "success");
  };

  const updateRewardTask = async (taskId: string, updates: any) => {
    setDb((prev: any) => ({
      ...prev,
      rewardTasks: (prev.rewardTasks || []).map((t: any) => t.id === taskId ? { ...t, ...updates } : t)
    }));
    showToast("Tarea actualizada", "success");
  };

  const deleteRewardTask = async (taskId: string) => {
    setDb((prev: any) => ({
      ...prev,
      rewardTasks: (prev.rewardTasks || []).filter((t: any) => t.id !== taskId)
    }));
    showToast("Tarea eliminada", "success");
  };

  const toggleRewardTaskStatus = async (taskId: string) => {
    setDb((prev: any) => ({
      ...prev,
      rewardTasks: (prev.rewardTasks || []).map((t: any) => {
        if (t.id === taskId) {
          const nextStatus = t.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
          return { ...t, status: nextStatus };
        }
        return t;
      })
    }));
    showToast("Estado de tarea modificado", "success");
  };

  const submitRewardTaskProof = async (taskId: string, proofData: any) => {
    const targetTask = (db.rewardTasks || []).find((t: any) => t.id === taskId);
    if (!targetTask) throw new Error("Tarea no encontrada");

    const newSub = {
      id: `sub_${Date.now()}`,
      taskId,
      taskTitle: targetTask.title,
      userId: currentUser?.id || currentUser?.phone || currentUser?.email || "anon",
      userName: currentUser?.name || currentUser?.company || "Usuario Nitro",
      userRole: currentUser?.role || "CUSTOMER",
      userEmail: currentUser?.email || "",
      pointsAwarded: targetTask.pointsReward,
      submissionData: proofData,
      status: "PENDING",
      submittedAt: new Date().toISOString()
    };

    setDb((prev: any) => ({
      ...prev,
      rewardSubmissions: [newSub, ...(prev.rewardSubmissions || [])]
    }));

    showToast("🚀 Entrega enviada a revisión del Arquitecto", "success");
  };

  const approveRewardSubmission = async (submissionId: string, reviewerId: string = "Arquitecto Core") => {
    setDb((prev: any) => {
      const submissions = prev.rewardSubmissions || [];
      const subIndex = submissions.findIndex((s: any) => s.id === submissionId);
      if (subIndex === -1) return prev;

      const targetSub = submissions[subIndex];
      if (targetSub.status === "APPROVED") return prev;

      const updatedSubmissions = [...submissions];
      updatedSubmissions[subIndex] = {
        ...targetSub,
        status: "APPROVED",
        reviewedBy: reviewerId,
        reviewedAt: new Date().toISOString()
      };

      const updatedCustomers = (prev.customers || []).map((c: any) => {
        if (c.id === targetSub.userId || c.phone === targetSub.userId || c.email === targetSub.userEmail) {
          return {
            ...c,
            k_points_balance: (c.k_points_balance || 0) + (targetSub.pointsAwarded || 0)
          };
        }
        return c;
      });

      if (currentUser && (currentUser.id === targetSub.userId || currentUser.phone === targetSub.userId)) {
        setCurrentUser((curr: any) => ({
          ...curr,
          k_points_balance: (curr.k_points_balance || 0) + (targetSub.pointsAwarded || 0)
        }));
      }

      return {
        ...prev,
        rewardSubmissions: updatedSubmissions,
        customers: updatedCustomers,
        notifications: [
          {
            id: `notif_reward_${Date.now()}`,
            audience: "all",
            title: "🎉 ¡Entrega Aprobada!",
            message: `Se han acreditado +${targetSub.pointsAwarded} Axis Nitro Points a ${targetSub.userName} por completar "${targetSub.taskTitle}".`,
            date: new Date().toISOString(),
            destType: "none"
          },
          ...(prev.notifications || [])
        ]
      };
    });

    showToast("🎉 ¡Entrega Aprobada y Axis Nitro Points acreditados!", "success");
  };

  const rejectRewardSubmission = async (submissionId: string, reason: string, reviewerId: string = "Arquitecto Core") => {
    setDb((prev: any) => {
      const submissions = prev.rewardSubmissions || [];
      const subIndex = submissions.findIndex((s: any) => s.id === submissionId);
      if (subIndex === -1) return prev;

      const updatedSubmissions = [...submissions];
      updatedSubmissions[subIndex] = {
        ...submissions[subIndex],
        status: "REJECTED",
        rejectionReason: reason,
        reviewedBy: reviewerId,
        reviewedAt: new Date().toISOString()
      };

      return {
        ...prev,
        rewardSubmissions: updatedSubmissions
      };
    });

    showToast("Entrega rechazada", "error");
  };

  const loadDemoCommerce = useCallback((targetPersona: "dueño" | "vendedor" | "rider" | "customer" | "promotora" = "dueño") => {
    if (typeof window !== "undefined") {
      try {
        sessionStorage.setItem("kfs_demo_session", "true");
      } catch {}
    }

    let pendingLocalWebOrders: any[] = [];
    if (typeof window !== "undefined") {
      try {
        const rawWeb = localStorage.getItem("kfs_pending_web_orders");
        if (rawWeb) {
          const parsedWeb = JSON.parse(rawWeb);
          if (Array.isArray(parsedWeb)) {
            pendingLocalWebOrders = parsedWeb.filter((o: any) => o && o.clientId === DEMO_COMMERCE_ID);
          }
        }
      } catch {}
    }

    setDb((prev: any) => {
      const existingDemo = (prev.clients || []).find((c: any) => c.id === DEMO_COMMERCE_ID);
      const hasCurrentCatalog = existingDemo?.demoCatalogVersion === DEMO_CATALOG_VERSION &&
        !(prev.products || []).some((p: any) => p.clientId === DEMO_COMMERCE_ID && !p.image);
      const hasDemoTxs = (prev.transactions || []).some((t: any) => t.clientId === DEMO_COMMERCE_ID);

      if (!existingDemo || !hasCurrentCatalog || !hasDemoTxs) {
        const otherClients = (prev.clients || []).filter((c: any) => c.id !== DEMO_COMMERCE_ID);
        const otherProducts = (prev.products || []).filter((p: any) => p.clientId !== DEMO_COMMERCE_ID);
        const otherVendedores = (prev.vendedores || []).filter((v: any) => v.clientId !== DEMO_COMMERCE_ID);
        const otherVales = (prev.vales || []).filter((v: any) => v.clientId !== DEMO_COMMERCE_ID);
        const otherTxs = (prev.transactions || []).filter((t: any) => t.clientId !== DEMO_COMMERCE_ID);
        const otherOrders = (prev.orders || []).filter((o: any) => o.clientId !== DEMO_COMMERCE_ID);
        const otherZReports = (prev.zReports || []).filter((z: any) => z.clientId !== DEMO_COMMERCE_ID);
        const otherAudits = (prev.blindAudits || []).filter((b: any) => b.clientId !== DEMO_COMMERCE_ID);
        const otherCoupons = (prev.coupons || []).filter((c: any) => c.clientId !== DEMO_COMMERCE_ID);
        const otherExpenses = (prev.expenses || []).filter((e: any) => e.clientId !== DEMO_COMMERCE_ID);
        const otherRiders = (prev.riders || []).filter((r: any) => r.id !== "rider-demo-1");
        const otherCusts = (prev.customers || []).filter((c: any) => !c.id?.startsWith("cust-demo-"));

        return {
          ...prev,
          clients: [...otherClients, DEMO_COMMERCE_CLIENT],
          products: [...otherProducts, ...DEMO_COMMERCE_PRODUCTS],
          vendedores: [...otherVendedores, ...DEMO_COMMERCE_VENDEDORES],
          vales: [...otherVales, ...DEMO_COMMERCE_VALES],
          transactions: [...otherTxs, ...DEMO_COMMERCE_TRANSACTIONS],
          orders: [...otherOrders, ...pendingLocalWebOrders, ...DEMO_COMMERCE_ORDERS],
          zReports: [...otherZReports, DEMO_COMMERCE_ZREPORT],
          blindAudits: [...otherAudits, DEMO_COMMERCE_BLIND_AUDIT],
          coupons: [...otherCoupons, ...DEMO_COMMERCE_COUPONS],
          expenses: [...otherExpenses, ...DEMO_COMMERCE_EXPENSES],
          riders: [...otherRiders, ...DEMO_COMMERCE_RIDERS],
          customers: [...otherCusts, ...DEMO_COMMERCE_CUSTOMERS]
        };
      }

      if (pendingLocalWebOrders.length > 0) {
        const existingOrderIds = new Set((prev.orders || []).map((o: any) => o.id));
        const newOnes = pendingLocalWebOrders.filter((o: any) => !existingOrderIds.has(o.id));
        if (newOnes.length > 0) {
          return {
            ...prev,
            orders: [...newOnes, ...(prev.orders || [])]
          };
        }
      }
      return prev;
    });

    if (targetPersona === "dueño") {
      const demoClient = db.clients?.find((c: any) => c.id === DEMO_COMMERCE_ID) || DEMO_COMMERCE_CLIENT;
      setCurrentUser({ ...demoClient, role: "dueño", isDemoUser: true });
      const currentHash = typeof window !== "undefined" ? window.location.hash.replace("#", "").trim() : "";
      if (currentHash === "axis_nitro_pos" || currentHash === "nitro_pos") {
        setView("axis_nitro_pos");
      } else {
        setView("client");
      }
      showToast("🏪 Modo Demo Comercio: Bodegón & Market Gourmet Caracas activo (100% Offline).", "success");
    } else if (targetPersona === "vendedor") {
      const demoVendedor = db.vendedores?.find((v: any) => v.clientId === DEMO_COMMERCE_ID) || DEMO_COMMERCE_VENDEDORES[0];
      setCurrentUser({ ...demoVendedor, role: "vendedor", clientId: DEMO_COMMERCE_ID, merchantId: DEMO_COMMERCE_ID, isDemoUser: true });
      setView("vendedor");
      showToast("🛒 Modo Demo Cajero: Punto de Venta activo (Caja 1 Mostrador).", "success");
    } else if (targetPersona === "rider") {
      const demoRider = db.riders?.find((r: any) => r.id === "rider-demo-1") || DEMO_COMMERCE_RIDERS[0];
      setCurrentUser({ ...demoRider, role: "rider", isDemoUser: true });
      setView("rider");
      showToast("🛵 Modo Demo Delivery: Panel de Repartidor con GPS activo.", "success");
    } else if (targetPersona === "customer") {
      const demoCust = db.customers?.find((c: any) => c.id === "cust-demo-1") || DEMO_COMMERCE_CUSTOMERS[0];
      setCurrentUser({ ...demoCust, role: "customer", isDemoUser: true });
      setView("customer");
      showToast("📱 Modo Demo Cliente: Billetera y Marketplace activados.", "success");
    } else if (targetPersona === "promotora") {
      const demoPromo = {
        id: "promo-demo-1",
        name: "Valentina Rivas (Promotora Senior)",
        email: "promotora@demo.com",
        phone: "0414-8829104",
        role: "promotora",
        status: "active",
        isDemoUser: true,
        setups: 14,
        upgrades_sold: 14,
        walletBalanceUSD: 210.0,
        passiveEarningsEUR: 195.0,
        earningsEUR: 420.0,
        referralCode: "VALENTINA-KFS",
      };
      setDb((prev: any) => {
        const others = (prev.promotoras || []).filter((p: any) => p.id !== "promo-demo-1");
        return { ...prev, promotoras: [...others, demoPromo] };
      });
      setCurrentUser(demoPromo);
      setView("promotora");
      showToast("💼 Modo Demo Promotora: Panel de Afiliaciones y Comisiones activo.", "success");
    }
  }, [db, setCurrentUser, setView, showToast]);

  const resetDemoCommerceData = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("kfs_pending_web_orders");
      } catch {}
    }
    setDb((prev: any) => {
      const otherClients = (prev.clients || []).filter((c: any) => c.id !== DEMO_COMMERCE_ID);
      const otherProducts = (prev.products || []).filter((p: any) => p.clientId !== DEMO_COMMERCE_ID);
      const otherVendedores = (prev.vendedores || []).filter((v: any) => v.clientId !== DEMO_COMMERCE_ID);
      const otherVales = (prev.vales || []).filter((v: any) => v.clientId !== DEMO_COMMERCE_ID);
      const otherTxs = (prev.transactions || []).filter((t: any) => t.clientId !== DEMO_COMMERCE_ID);
      const otherOrders = (prev.orders || []).filter((o: any) => o.clientId !== DEMO_COMMERCE_ID);
      const otherRiders = (prev.riders || []).filter((r: any) => r.id !== "rider-demo-1");
      const otherCusts = (prev.customers || []).filter((c: any) => !c.id?.startsWith("cust-demo-"));
      const otherZReports = (prev.zReports || []).filter((z: any) => z.clientId !== DEMO_COMMERCE_ID);
      const otherAudits = (prev.blindAudits || []).filter((b: any) => b.clientId !== DEMO_COMMERCE_ID);
      const otherCoupons = (prev.coupons || []).filter((c: any) => c.clientId !== DEMO_COMMERCE_ID);
      const otherExpenses = (prev.expenses || []).filter((e: any) => e.clientId !== DEMO_COMMERCE_ID);

      const newDb = {
        ...prev,
        clients: [...otherClients, DEMO_COMMERCE_CLIENT],
        products: [...otherProducts, ...DEMO_COMMERCE_PRODUCTS],
        vendedores: [...otherVendedores, ...DEMO_COMMERCE_VENDEDORES],
        vales: [...otherVales, ...DEMO_COMMERCE_VALES],
        transactions: [...otherTxs, ...DEMO_COMMERCE_TRANSACTIONS],
        orders: [...otherOrders, ...DEMO_COMMERCE_ORDERS],
        zReports: [...otherZReports, DEMO_COMMERCE_ZREPORT],
        blindAudits: [...otherAudits, DEMO_COMMERCE_BLIND_AUDIT],
        coupons: [...otherCoupons, ...DEMO_COMMERCE_COUPONS],
        expenses: [...otherExpenses, ...DEMO_COMMERCE_EXPENSES],
        riders: [...otherRiders, ...DEMO_COMMERCE_RIDERS],
        customers: [...otherCusts, ...DEMO_COMMERCE_CUSTOMERS]
      };
      setIndexedDBValue("kfs_os_db_prod", newDb);
      return newDb;
    });
    showToast("🔄 Datos de demostración restaurados a su estado inicial impecable.", "success");
  }, [setDb, showToast]);

  const forceCloudSync = useCallback(async () => {
    await forceDirectCloudSync(db);
    if (typeof navigator !== "undefined" && navigator.onLine) {
      try {
        const res = await fetch("/api/bcv", { cache: "no-store" });
        if (res.ok) {
          const bcv = await res.json();
          if (bcv && Number(bcv.USD) > 0) {
            setRates((prev) => ({
              USD: Number(bcv.USD),
              EUR: Number(bcv.EUR) || prev.EUR,
              isWeekend: prev.isWeekend
            }));
          }
        }
      } catch (e) {
        console.warn("[forceCloudSync] BCV refresh fallback:", e);
      }
    }
    playSyncChime();
    showToast("¡Sincronización en la nube completada! Datos y tasas al día.", "success");
  }, [db, showToast]);

  const contextValue = useMemo(() => ({
    forceCloudSync,
    isClient, isBooting, view, setView, currentUser, setCurrentUser, updateUserAvatar,
    toast, showToast, rates, updateBcvRates, db, setDb, formatUSD, formatEUR,
    handleLogin, logout, registerClient, registerFreeUser, registerCommerceWithOffer, upgradeToPremium, registerPromotora, registerVendedor, approvePromotora, rejectPromotora, settlePromotoraEarnings,
    addProduct, editProduct, addExpense, processPurchase, submitOnlineOrder, approveOrder, rejectOrder, dispatchOrder, generateZReport, processBlindCashCount,
    originalUser, impersonateClient, stopImpersonating,
    loadDemoCommerce, resetDemoCommerceData,
    networkState, setNetworkState, smsConciliator, registerCrmExpress,
    ghostTrapLocked, setGhostTrapLocked, createVale, payVale, processPayroll, registerPosTerminal, deletePosTerminal,
    queryGlobalBarcode, toggleLoyaltyProgram, triggerGhostTrap, updateStoreSettings, updatePaymentMethods, toggleProductFeatured,
    sendNotification, requestNotificationPermission, assignPromotoraToClient, addGlobalProduct, paySubscription, approveSubscription, requestSubscriptionCancellation, finishOnboarding, hashPassword, logAction, createTicket, replyTicket, closeTicket, fundWallet, transferKFSPoints, fundCustomerWallet, requestTopUp, requestPayout, validateTopUp, processMonthlyBilling, convertAsset, claimFlowMaster, trimLocalDatabase, registerCustomer, blockClient, releaseClient, deleteClient, deleteCustomer, deletePromotora, deleteVendedor, deleteRider,
    registerCandidate, unlockCandidateContact, approveUnlock, rejectUnlock, approveCandidateRegistration, rejectCandidateRegistration, hireCandidate, releaseCandidate, toggleCandidateBacking, markNotificationsAsRead, updateCvBuilderOption,
    registerRider, approveRider, rejectRider, assignRiderToBusiness, removeRiderFromBusiness, assignDeliveryToOrder, updateRiderPagoMovil, confirmDelivery, markAsPickedUp, rateRider, updateRiderGPS, riderCheckIn, riderCheckOut,
    toggleBusinessOpen, updateBusinessConfig, createCoupon, deleteCoupon, toggleCouponActive, logFiscalAction,
    createRewardTask, updateRewardTask, deleteRewardTask, toggleRewardTaskStatus, submitRewardTaskProof, approveRewardSubmission, rejectRewardSubmission,
    // Multi-Tenant Core Hub
    allTenants, activeTenant, activeTenantId, switchTenant,
    tenantProducts, tenantTransactions, tenantVales, tenantVendedores, tenantPOSTerminals, resolveTenantInfo
  }), [
    isClient, isBooting, view, currentUser, toast, rates, db, originalUser, networkState, ghostTrapLocked, isDataLoaded,
    loadDemoCommerce, resetDemoCommerceData,
    allTenants, activeTenant, activeTenantId, switchTenant, tenantProducts, tenantTransactions, tenantVales, tenantVendedores, tenantPOSTerminals, resolveTenantInfo
  ]);

  return (
    <KFSContext.Provider value={contextValue}>
      {children}
    </KFSContext.Provider>
  );
}

export function useKFS() {
  const context = useContext(KFSContext);
  if (context === undefined) {
    throw new Error("useKFS must be used within a KFSProvider");
  }
  return context;
}
