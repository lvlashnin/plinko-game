import React from "react";
import { BetResponse } from "@/types/bet";
import { formatCredits, getRiskString, formatBetTime } from "@/lib/utils";
import { UI_STRINGS } from "@/lib/constants";

interface HistoryItemProps {
  bet: BetResponse;
}

const getProfitInfo = (amountStr: string, payoutStr: string): { text: string; isNegative: boolean } => {
  const amountVal = BigInt(amountStr);
  const payoutVal = BigInt(payoutStr);
  const profitVal = payoutVal - amountVal;

  if (profitVal === 0n) {
    return { text: "0.00", isNegative: false };
  }

  const isNegative = profitVal < 0n;
  const absVal = isNegative ? -profitVal : profitVal;
  const formatted = formatCredits(absVal.toString());

  return {
    text: `${isNegative ? "-" : "+"}${formatted}`,
    isNegative,
  };
};

const getMultiplierStyle = (multStr: string): string => {
  const val = Number(multStr) || 0;
  if (val >= 10) return "text-error";
  if (val >= 2) return "text-mult-orange";
  if (val >= 1) return "text-mult-yellow";
  return "text-mult-green";
};

const getRiskBadgeStyle = (riskStr: string): string => {
  const normalized = riskStr.toUpperCase();
  if (normalized === "HIGH") {
    return "bg-error/15 text-error border border-error/25";
  }
  if (normalized === "MEDIUM") {
    return "bg-mult-orange/15 text-mult-orange border border-mult-orange/25";
  }
  return "bg-mult-green/15 text-mult-green border border-mult-green/25";
};

export const HistoryItem: React.FC<HistoryItemProps> = React.memo(({ bet }) => {
  const riskStr = getRiskString(bet.risk);
  const profitInfo = getProfitInfo(bet.amount, bet.payout);

  return (
    <div className="w-full bg-game-surface/80 hover:bg-game-surface border border-game-border hover:border-game-border-hover/60 px-6 py-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-200 shadow-md">
      <div className="flex flex-wrap items-center gap-6 md:gap-10">
        <div className="flex flex-col gap-1 min-w-[140px]">
          <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
            {UI_STRINGS.COL_TIME}
          </span>
          <span className="text-xs font-semibold text-gray-300">
            {formatBetTime(bet.createdAt)}
          </span>
        </div>

        <div className="flex flex-col gap-1 min-w-[100px]">
          <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
            {UI_STRINGS.COL_BET_SETTINGS}
          </span>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs font-bold text-gray-300">
              {bet.rows} rows
            </span>
            {riskStr && (
              <span
                className={`px-1.5 py-0.5 rounded-[4px] text-[9px] font-black uppercase ${getRiskBadgeStyle(
                  riskStr
                )}`}
              >
                {riskStr}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1 min-w-[70px]">
          <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
            {UI_STRINGS.COL_MULTIPLIER}
          </span>
          <span
            className={`text-xs font-extrabold ${getMultiplierStyle(
              bet.multiplier
            )}`}
          >
            {Number(bet.multiplier).toFixed(1)}x
          </span>
        </div>

        <div className="flex flex-col gap-1 min-w-[90px]">
          <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
            {UI_STRINGS.BET_AMOUNT}
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_6px_var(--color-primary)]" />
            <span className="text-xs font-semibold text-gray-200">
              {formatCredits(bet.amount)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 min-w-[90px]">
          <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
            {UI_STRINGS.COL_PAYOUT}
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_6px_var(--color-primary)]" />
            <span className="text-xs font-semibold text-gray-200">
              {formatCredits(bet.payout)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 min-w-[90px]">
          <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
            {UI_STRINGS.COL_PROFIT}
          </span>
          <span
            className={`text-xs font-bold ${
              profitInfo.isNegative ? "text-error" : "text-mult-green"
            }`}
          >
            {profitInfo.text}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1 items-start md:items-end justify-center min-w-[130px] border-t md:border-t-0 border-game-border/50 pt-2.5 md:pt-0">
        <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
          {UI_STRINGS.COL_BALANCE_AFTER}
        </span>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_6px_var(--color-primary)]" />
          <span className="text-xs font-bold text-gray-100">
            {formatCredits(bet.balanceAfter)}
          </span>
        </div>
      </div>
    </div>
  );
});

HistoryItem.displayName = "HistoryItem";
