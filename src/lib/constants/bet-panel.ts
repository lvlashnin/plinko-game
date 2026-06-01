import { RiskLevel } from "@/types/game";

export const RISK_ACTIVE_STYLES: Record<RiskLevel, string> = {
  low: "border-[#10b981] text-[#10b981] bg-[#10b981]/5 shadow-[0_0_12px_rgba(16,185,129,0.1)]",
  medium: "border-[#eab308] text-[#eab308] bg-[#eab308]/5 shadow-[0_0_12px_rgba(234,179,8,0.1)]",
  high: "border-[#ef4444] text-[#ef4444] bg-[#ef4444]/5 shadow-[0_0_12px_rgba(239,68,68,0.1)]",
};

export const ACTION_BUTTON_STYLES = {
  STOP: "bg-gradient-to-r from-[#FB2C36] to-[#E7000B] hover:brightness-110 active:scale-[0.98]",
  BET: "bg-gradient-to-r from-[#00C950] to-[#009966] hover:brightness-110 active:scale-[0.98]",
} as const;

// Mobile bet summary trigger
export const BET_SUMMARY_SEPARATOR = "·";
export const ROWS_UNIT_LABEL = "rows";
