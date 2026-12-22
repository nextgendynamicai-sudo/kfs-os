"use client";

import React from "react";
import { useKFS } from "../../context/KFSContext";
import { RiderDashboard } from "../../components/dashboards/RiderDashboard";
import { AppEnforcer } from "../../components/AppEnforcer";
import { RouteAuthGuard } from "../../components/RouteAuthGuard";

export default function RiderPage() {
  const kfs = useKFS() as any;
  const { db, currentUser, setView, confirmDelivery, markAsPickedUp, updateRiderGPS, riderCheckIn, riderCheckOut, logout } = kfs;

  return (
    <RouteAuthGuard allowedRoles={["rider"]}>
      <div suppressHydrationWarning className="min-h-screen">
        <AppEnforcer currentUser={currentUser} updatePwaStatus={() => {}}>
          <RiderDashboard
            db={db}
            currentUser={currentUser}
            setView={setView}
            confirmDelivery={confirmDelivery}
            markAsPickedUp={markAsPickedUp}
            updateRiderGPS={updateRiderGPS}
            riderCheckIn={riderCheckIn}
            riderCheckOut={riderCheckOut}
            logout={logout}
          />
        </AppEnforcer>
      </div>
    </RouteAuthGuard>
  );
}
