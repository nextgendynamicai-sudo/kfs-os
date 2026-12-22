"use client";

import React from "react";
import { useKFS } from "../../context/KFSContext";
import { CoreDashboard } from "../../components/dashboards/CoreDashboard";
import { AppEnforcer } from "../../components/AppEnforcer";
import { RouteAuthGuard } from "../../components/RouteAuthGuard";

export default function ArquitectoPage() {
  const kfs = useKFS() as any;
  const { db, setDb, approvePromotora, rejectPromotora, settlePromotoraEarnings, showToast, formatUSD, formatEUR, currentUser, logout, approveSubscription, setView } = kfs;

  return (
    <RouteAuthGuard allowedRoles={["core", "arquitecto", "kreatekCore"]}>
      <AppEnforcer currentUser={currentUser} updatePwaStatus={() => {}}>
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
          logout={logout}
          approveSubscription={approveSubscription}
          setView={setView}
        />
      </AppEnforcer>
    </RouteAuthGuard>
  );
}
