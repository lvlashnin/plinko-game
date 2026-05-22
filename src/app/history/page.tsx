"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Filter, Loader2 } from "lucide-react";
import { apiClient, getCookie } from "@/lib/api";
import { ACCESS_TOKEN_KEY, LOGIN_PATH } from "@/lib/constants";
import { BetResponse, BetListResponse } from "@/types/bet";
import { formatCredits } from "@/lib/utils";

export default function HistoryPage() {
  const router = useRouter();
  const [bets, setBets] = useState<BetResponse[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedRisk, setSelectedRisk] = useState<string>("all");
  const [selectedRows, setSelectedRows] = useState<string>("all");

  useEffect(() => {
    const token = getCookie(ACCESS_TOKEN_KEY);
    if (!token) {
      router.push(LOGIN_PATH);
    }
  }, [router]);

  const fetchBets = async (isLoadMore = false) => {
    setIsLoading(true);
    setError(null);
    try {
      let endpoint = `/api/v1/bets?limit=20`;
      if (isLoadMore && cursor) {
        endpoint += `&cursor=${cursor}`;
      }
      if (selectedRows !== "all") {
        endpoint += `&rows=${selectedRows}`;
      }

      const data = await apiClient<BetListResponse>(endpoint);
      if (data) {
        if (isLoadMore) {
          setBets((prev) => [...prev, ...data.items]);
        } else {
          setBets(data.items);
        }
        setCursor(data.nextCursor);
      }
    } catch (err: any) {
      setError(err.message || "Failed to fetch bet history");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBets(false);
  }, [selectedRows]);

  const handleLoadMore = () => {
    if (cursor && !isLoading) {
      fetchBets(true);
    }
  };

  const getRiskString = (riskField: any): string => {
    if (!riskField) return "";
    if (typeof riskField === "string") return riskField.toUpperCase();
    if (typeof riskField === "object") {
      return (riskField.name || riskField.key || riskField.value || "").toUpperCase();
    }
    return "";
  };

  const filteredBets = bets.filter((bet) => {
    if (selectedRisk === "all") return true;
    const rStr = getRiskString(bet.risk);
    return rStr === selectedRisk.toUpperCase();
  });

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

  return (
    <div className="min-h-screen w-full bg-[#0b0f19] text-white p-6 lg:p-10 select-none">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
        <div className="flex items-center gap-4">
          <Link
            href="/game"
            className="flex items-center gap-2 bg-[#111928] hover:bg-[#1f2a37] border border-[#1f2a37] hover:border-[#374151] px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
          >
            <ArrowLeft className="h-4 w-4 text-[#10b981]" />
            <span>Back to Game</span>
          </Link>
          <h1 className="text-2xl font-black text-white tracking-wide">
            Bet History
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-4 bg-[#111928] border border-[#1f2a37] p-4 rounded-xl shadow-xl">
          <div className="flex items-center gap-1.5 text-xs font-extrabold tracking-wider text-gray-400 uppercase mr-2">
            <Filter className="h-4.5 w-4.5 text-[#10b981]" />
            <span>Filters:</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-400">Risk:</span>
            <select
              value={selectedRisk}
              onChange={(e) => setSelectedRisk(e.target.value)}
              className="bg-[#1f2a37] text-white border border-[#374151] rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#10b981]"
            >
              <option value="all">All</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-400">Rows:</span>
            <select
              value={selectedRows}
              onChange={(e) => setSelectedRows(e.target.value)}
              className="bg-[#1f2a37] text-white border border-[#374151] rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#10b981]"
            >
              <option value="all">All</option>
              {Array.from({ length: 9 }, (_, i) => i + 8).map((r) => (
                <option key={r} value={r.toString()}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="bg-[#ef4444]/10 border border-[#ef4444]/25 text-[#ef4444] rounded-xl p-4 text-sm font-semibold">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3">
          {filteredBets.map((bet) => {
            const riskStr = getRiskString(bet.risk);
            const profitInfo = getProfitInfo(bet.amount, bet.payout);

            return (
              <div
                key={bet.betId}
                className="w-full bg-[#111928]/80 hover:bg-[#111928] border border-[#1f2a37] hover:border-[#374151]/60 px-6 py-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-200 shadow-md"
              >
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
          })}

          {!isLoading && filteredBets.length === 0 && (
            <div className="w-full bg-[#111928]/40 border border-[#1f2a37]/50 p-10 rounded-xl text-center text-gray-500 font-medium text-sm">
              No bet history entries found
            </div>
          )}

          {isLoading && (
            <div className="w-full flex items-center justify-center p-6">
              <Loader2 className="h-6 w-6 text-[#10b981] animate-spin" />
            </div>
          )}

          {cursor && !isLoading && (
            <button
              onClick={handleLoadMore}
              className="w-full mt-2 rounded-xl py-3 border border-[#1f2a37] hover:border-[#374151] bg-[#111928] hover:bg-[#1f2a37] text-sm font-semibold text-gray-300 hover:text-white transition-all active:scale-[0.99]"
            >
              Load More
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
