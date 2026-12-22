"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useKFS } from "../context/KFSContext";
import { LoginView } from "./dashboards/LoginView";

export function RouteAuthGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: string[];
  children: React.ReactNode;
}) {
  const kfs = useKFS() as any;
  const router = useRouter();
  const { isBooting, currentUser, handleLogin, registerClient, registerPromotora, db, setView, logout } = kfs;

  const normalizedRole = (currentUser?.role || "").toLowerCase();
  const isAuthorized =
    Boolean(currentUser) &&
    allowedRoles.some((r) => r.toLowerCase() === normalizedRole);

  useEffect(() => {
    if (!isBooting && currentUser && !isAuthorized && currentUser.isImpersonated) {
      // Only redirect to root SPA view when Architect actively triggered impersonateClient
      router.push("/");
    }
  }, [isBooting, currentUser, isAuthorized, router]);

  if (isBooting) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white font-mono text-xs tracking-widest uppercase">
        Verificando credenciales seguras...
      </div>
    );
  }

  if (!currentUser || !isAuthorized) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <LoginView
          handleLogin={handleLogin}
          registerClient={registerClient}
          registerPromotora={registerPromotora}
          db={db}
          setView={setView}
          currentUser={null}
          logout={logout}
        />
      </div>
    );
  }

  return <>{children}</>;
}
