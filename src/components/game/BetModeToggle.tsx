"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { UI_STRINGS } from "@/lib/constants";
import type { GameMode } from "@/types/game";

interface BetModeToggleProps {
  mode: GameMode;
  disabled: boolean;
  onModeChange: (mode: GameMode) => void;
  className?: string;
}

const TAB_BASE =
  "flex-1 rounded-full py-2.5 text-center text-sm font-semibold transition-all duration-200 disabled:opacity-50";

const tabClass = (active: boolean) =>
  cn(TAB_BASE, active ? "bg-[#2d3748] text-white shadow-sm" : "text-gray-400 hover:text-white");

export const BetModeToggle: React.FC<BetModeToggleProps> = ({
  mode,
  disabled,
  onModeChange,
  className,
}) => (
  <div className={cn("flex rounded-full bg-[#1f2a37]/80 p-1", className)}>
    <button onClick={() => onModeChange("manual")} disabled={disabled} className={tabClass(mode === "manual")}>
      {UI_STRINGS.MANUAL}
    </button>
    <button onClick={() => onModeChange("auto")} disabled={disabled} className={tabClass(mode === "auto")}>
      {UI_STRINGS.AUTO}
    </button>
  </div>
);
