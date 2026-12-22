"use client";

import React from "react";
import { useKFS } from "../../context/KFSContext";
import { AxisNitroPOS } from "../../components/AxisNitroPOS";
import { AppEnforcer } from "../../components/AppEnforcer";
import { RouteAuthGuard } from "../../components/RouteAuthGuard";

export default function PosPage() {
  const kfs = useKFS() as any;
  const { currentUser, setView } = kfs;

  return (
    <RouteAuthGuard allowedRoles={["dueño", "client", "comercio", "vendedor", "core", "arquitecto"]}>
      <div suppressHydrationWarning className="min-h-screen">
        <AppEnforcer currentUser={currentUser} updatePwaStatus={() => {}}>
          <AxisNitroPOS setView={setView} />
        </AppEnforcer>
      </div>
    </RouteAuthGuard>
  );
}
