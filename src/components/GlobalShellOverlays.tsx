"use client";

import React from "react";
import { useKFS } from "../context/KFSContext";
import { Toast } from "./Toast";
import { CommandPalette } from "./CommandPalette";
import { DemoSwitcherBar } from "./DemoSwitcherBar";

export function GlobalShellOverlays() {
  const { toast } = useKFS() as any;

  return (
    <>
      <Toast toast={toast} />
      <CommandPalette />
      <DemoSwitcherBar />
    </>
  );
}
