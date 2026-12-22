"use client";

import React from "react";
import { useKFS } from "../../context/KFSContext";
import { VendedorDashboard } from "../../components/dashboards/VendedorDashboard";
import { AppEnforcer } from "../../components/AppEnforcer";
import { RouteAuthGuard } from "../../components/RouteAuthGuard";

export default function VendedorPage() {
  const kfs = useKFS() as any;
  const {
    db, setDb, currentUser, setView, addProduct, processPurchase,
    triggerGhostTrap, logout, showToast, formatUSD, approveOrder,
    rejectOrder, generateZReport, registerCrmExpress
  } = kfs;

  return (
    <RouteAuthGuard allowedRoles={["vendedor", "dueño", "client"]}>
      <AppEnforcer currentUser={currentUser} updatePwaStatus={() => {}}>
        <VendedorDashboard
          db={db}
          setDb={setDb}
          currentUser={currentUser}
          setView={setView}
          addProduct={addProduct}
          processPurchase={processPurchase}
          triggerGhostTrap={triggerGhostTrap}
          approveOrder={approveOrder}
          rejectOrder={rejectOrder}
          generateZReport={generateZReport}
          registerCrmExpress={registerCrmExpress}
          logout={logout}
          showToast={showToast}
          formatUSD={formatUSD}
        />
      </AppEnforcer>
    </RouteAuthGuard>
  );
}
