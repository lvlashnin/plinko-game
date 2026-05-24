import React from "react";
import { BetResponse } from "@/types/bet";
import { formatCredits } from "@/lib/utils";

interface HistoryItemProps {
  bet: BetResponse;
}

const getRiskString = (riskField: any): string => {
  if (!riskField) return "";
  if (typeof riskField === "string") return riskField.toUpperCase();
  if (typeof riskField === "object") {
    return (riskField.name || riskField.key || riskField.value || "").toUpperCase();
  }
  return "";
};

const formatBetTime = (isoString?: string): string => {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    const pad = (num: number) => num.toString().padStart(2, "0");
    const day = pad(date.getDate());
    const month = pad(date.getMonth() + 1);
    const year = date.getFullYear();
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());
    return `${day}/${month}/${year}, ${hours}:${minutes}:${seconds}`;
  } catch {
    return "";
  }
};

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
  const val = parseFloat(multStr) || 0;
  if (val >= 10) return "text-[#ef4444]";
  if (val >= 2) return "text-[#f97316]";
  if (val >= 1) return "text-[#eab308]";
  return "text-[#22c55e]";
};

const getRiskBadgeStyle = (riskStr: string): string => {
  const normalized = riskStr.toUpperCase();
  if (normalized === "HIGH") {
    return "bg-[#ef4444]/15 text-[#ef4444] border border-[#ef4444]/25";
  }
  if (normalized === "MEDIUM") {
    return "bg-[#f97316]/15 text-[#f97316] border border-[#f97316]/25";
  }
  return "bg-[#22c55e]/15 text-[#22c55e] border border-[#22c55e]/25";
};

export const HistoryItem: React.FC<HistoryItemProps> = React.memo(({ bet }) => {
  const riskStr = getRiskString(bet.risk);
  const profitInfo = getProfitInfo(bet.amount, bet.payout);

  return (
    <div className="w-full bg-[#111928]/80 hover:bg-[#111928] border border-[#1f2a37] hover:border-[#374151]/60 px-6 py-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-200 shadow-md">
      <div className="flex flex-wrap items-center gap-6 md:gap-10">
        <div className="flex flex-col gap-1 min-w-[140px]">
          <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
            Time
          </span>
          <span className="text-xs font-semibold text-gray-300">
            {formatBetTime(bet.createdAt)}
          </span>
        </div>

        <div className="flex flex-col gap-1 min-w-[100px]">
          <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
            Settings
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
            Multiplier
          </span>
          <span
            className={`text-xs font-extrabold ${getMultiplierStyle(
              bet.multiplier
            )}`}
          >
            {parseFloat(bet.multiplier).toFixed(1)}x
          </span>
        </div>

        <div className="flex flex-col gap-1 min-w-[90px]">
          <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
            Bet Amount
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] shadow-[0_0_6px_#10b981]" />
            <span className="text-xs font-semibold text-gray-200">
              {formatCredits(bet.amount)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 min-w-[90px]">
          <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
            Payout
          </span>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] shadow-[0_0_6px_#10b981]" />
            <span className="text-xs font-semibold text-gray-200">
              {formatCredits(bet.payout)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1 min-w-[90px]">
          <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
            Profit
          </span>
          <span
            className={`text-xs font-bold ${
              profitInfo.isNegative ? "text-[#ef4444]" : "text-[#22c55e]"
            }`}
          >
            {profitInfo.text}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-1 items-start md:items-end justify-center min-w-[130px] border-t md:border-t-0 border-[#1f2a37]/50 pt-2.5 md:pt-0">
        <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
          Balance After
        </span>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] shadow-[0_0_6px_#10b981]" />
          <span className="text-xs font-bold text-gray-100">
            {formatCredits(bet.balanceAfter)}
          </span>
        </div>
      </div>
    </div>
  );
});

HistoryItem.displayName = "HistoryItem";
