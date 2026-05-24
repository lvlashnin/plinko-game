"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { apiClient } from "@/lib/api";
import { BetResponse, BetListResponse } from "@/types/bet";
import { HistoryHeader } from "@/components/history/HistoryHeader";
import { HistoryFilters } from "@/components/history/HistoryFilters";
import { HistoryItem } from "@/components/history/HistoryItem";

const HistoryPage = () => {
  const [state, setState] = useState({
    bets: [] as BetResponse[],
    cursor: null as string | null,
    isLoading: false,
    error: null as string | null,
  });

  const [selectedRisk, setSelectedRisk] = useState<string>("all");
  const [selectedRows, setSelectedRows] = useState<string>("all");

  const { bets, cursor, isLoading, error } = state;

  const LIMIT = 20;

  const fetchBets = async (isLoadMore = false) => {
    setState((prev) => ({ ...prev, isLoading: true, error: null }));
    try {
      let endpoint = `/api/v1/bets?limit=${LIMIT}`;
      if (isLoadMore && cursor) {
        endpoint += `&cursor=${cursor}`;
      }
      if (selectedRows !== "all") {
        endpoint += `&rows=${selectedRows}`;
      }

      const data = await apiClient<BetListResponse>(endpoint);
      if (data) {
        // If the API returns fewer items than the requested limit, there are no more items in the DB
        const hasMore = data.items.length === LIMIT;
        setState((prev) => ({
          ...prev,
          bets: isLoadMore ? [...prev.bets, ...data.items] : data.items,
          cursor: hasMore ? data.nextCursor : null,
          isLoading: false,
        }));
      } else {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    } catch (err: any) {
      setState((prev) => ({
        ...prev,
        error: err.message || "Failed to fetch bet history",
        isLoading: false,
      }));
    }
  };

  useEffect(() => {
    setState((prev) => ({ ...prev, bets: [], cursor: null }));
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

  return (
    <div className="min-h-screen w-full bg-[#0b0f19] text-white p-6 lg:p-10 select-none">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">
        
        <HistoryHeader backHref="/game" title="Bet History" />

        <HistoryFilters
          selectedRisk={selectedRisk}
          onRiskChange={setSelectedRisk}
          selectedRows={selectedRows}
          onRowsChange={setSelectedRows}
        />

        {error && (
          <div className="bg-[#ef4444]/10 border border-[#ef4444]/25 text-[#ef4444] rounded-xl p-4 text-sm font-semibold">
            {error}
          </div>
        )}

        <div className="flex flex-col gap-3">
          {filteredBets.map((bet) => (
            <HistoryItem key={bet.betId} bet={bet} />
          ))}

          {!isLoading && filteredBets.length === 0 && (
            <div className="w-full bg-[#111928]/40 border border-[#1f2a37]/50 p-10 rounded-xl text-center text-gray-500 font-medium text-sm">
              No bet history entries found
            </div>
          )}

          {isLoading && (
            <div className="w-full flex items-center justify-center p-6">
              <Loader2 className="h-6 w-6 animate-spin text-[#10b981]" />
            </div>
          )}

          {cursor && !isLoading && (
            <button
              onClick={handleLoadMore}
              className="mt-4 mx-auto bg-[#111928] hover:bg-[#1f2a37] border border-[#1f2a37] hover:border-[#374151] px-6 py-3 rounded-xl text-xs font-black text-[#10b981] hover:text-[#34d399] uppercase tracking-widest transition-all duration-200 shadow-md active:scale-95 cursor-pointer select-none"
            >
              Load More History
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default HistoryPage;
