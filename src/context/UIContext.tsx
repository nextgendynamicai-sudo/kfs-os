"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type ViewType = string;

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastState {
  show: boolean;
  message: string;
  type: string;
  action?: ToastAction;
}

interface UIContextType {
  view: ViewType;
  setView: (v: ViewType) => void;
  toast: ToastState;
  showToast: (message: string, type?: "success" | "error" | "info" | "warning", action?: ToastAction) => void;
  networkState: "online" | "offline" | "syncing" | "mesh";
  setNetworkState: (state: "online" | "offline" | "syncing" | "mesh") => void;
  ghostTrapLocked: boolean;
  setGhostTrapLocked: (locked: boolean) => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export const UIProvider = ({ children }: { children: ReactNode }) => {
  const [view, setViewInternal] = useState<ViewType | string>(() => {
    if (typeof window !== "undefined") {
      const pathname = window.location.pathname.toLowerCase().replace(/^\/+|\/+$/g, "");
      const searchParams = new URLSearchParams(window.location.search);
      const hash = window.location.hash.replace("#", "").trim();
      const role = searchParams.get("role");
      const ref = searchParams.get("ref") || searchParams.get("referral") || searchParams.get("referralCode") || searchParams.get("code") || searchParams.get("promotoraId");

      // 1. Sincronización prioritaria por ruta de Next.js (F5 en subrutas dedicadas)
      if (pathname === "client" || pathname === "comercio") return "client";
      if (pathname === "core" || pathname === "arquitecto") return "core";
      if (pathname === "pos") return "axis_nitro_pos";
      if (pathname === "rider") return "rider";
      if (pathname === "vendedor") return "vendedor";
      if (pathname === "promotora") return "promotora";

      // 2. Sincronización por Hash en la URL
      if (hash && hash !== "landing") {
        return hash;
      }

      // 3. Parámetros de onboarding o demostración
      if (searchParams.get("demo") === "true" || searchParams.get("mode") === "s25" || searchParams.get("s25") === "true") {
        const requestedView = searchParams.get("view");
        if (
          requestedView &&
          ["client", "axis_nitro_pos", "self-checkout-kiosk", "rider", "vendedor", "customer", "promotora", "marketplace"].includes(requestedView)
        ) {
          return requestedView;
        }
        return "client";
      }
      if (searchParams.get("view") === "b2b-onboarding") {
        return "b2b-onboarding";
      }
      if (role || ref) {
        return "login";
      }

      // 4. Restauración de vista activa persistida para evitar expulsión a la landing tras recargar (F5)
      try {
        const savedView = localStorage.getItem("kfs_os_active_view");
        const savedUserRaw = localStorage.getItem("kfs_os_current_user");
        if (savedUserRaw) {
          const user = JSON.parse(savedUserRaw);
          if (savedView && savedView !== "landing") return savedView;
          if (user.role === "dueño" || user.role === "client") return "client";
          if (user.role === "core" || user.role === "arquitecto") return "core";
          if (user.role === "rider") return "rider";
          if (user.role === "vendedor") return "vendedor";
          if (user.role === "promotora") return "promotora";
          if (user.role === "customer") return "customer";
        }
      } catch (_) {}
    }
    return "landing";
  });
  
  const setView = (newView: ViewType | string) => {
    setViewInternal(newView);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("kfs_os_active_view", newView);
      } catch (_) {}

      if (window.history) {
        if (window.location.pathname === "/" || window.location.pathname === "") {
          window.history.pushState({ view: newView }, "", `#${newView}`);
        }
      }
    }
  };

  const [toast, setToast] = useState<ToastState>({ show: false, message: "", type: "success" });
  const [networkState, setNetworkState] = useState<"online" | "offline" | "syncing" | "mesh">(() => typeof navigator !== 'undefined' ? (navigator.onLine ? "online" : "offline") : "online");
  const [ghostTrapLocked, setGhostTrapLocked] = useState(false);

  const showToast = React.useCallback((message: string, type: "success" | "error" | "info" | "warning" = "success", action?: ToastAction) => {
    setToast({ show: true, message, type, action });
    const duration = action ? 5000 : 3000;
    setTimeout(() => {
      setToast(prev => (prev.message === message ? { show: false, message: "", type: "success", action: undefined } : prev));
    }, duration);
    
    // Native Push Notification Support
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted" && type === "success") {
      try {
        new Notification(`KFS OS`, { body: message, icon: "/kfs-logo.png" });
      } catch (e) {
        console.warn("Native notification failed", e);
      }
    }
  }, []);

  useEffect(() => {
    const handleOnline = async () => {
      setNetworkState("syncing");
      const { processOfflineQueue } = await import("../lib/offlineSync");
      const { syncToRelational } = await import("../lib/supabaseSync");
      const { syncedCount } = await processOfflineQueue(syncToRelational);
      
      setNetworkState("online");
      if (syncedCount > 0) {
        showToast(`⚡ Sincronización offline completada: ${syncedCount} operaciones subidas a la nube con éxito.`, "success");
      } else {
        showToast("Conexión restaurada con el Ecosistema.", "success");
      }
    };
    const handleOffline = () => {
      setNetworkState("offline");
      showToast("Sin conexión. Modo Offline activo: Las operaciones se guardarán localmente.", "warning");
    };
    
    if (typeof window !== "undefined") {
      window.addEventListener("online", handleOnline);
      window.addEventListener("offline", handleOffline);
      return () => {
        window.removeEventListener("online", handleOnline);
        window.removeEventListener("offline", handleOffline);
      };
    }
  }, [showToast]);

  return (
    <UIContext.Provider value={{
      view, setView,
      toast, showToast,
      networkState, setNetworkState,
      ghostTrapLocked, setGhostTrapLocked
    }}>
      {children}
    </UIContext.Provider>
  );
};

export const useUI = () => {
  const context = useContext(UIContext);
  if (!context) throw new Error("useUI must be used within UIProvider");
  return context;
};
