"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { HistoryHeader } from "@/components/history/HistoryHeader";
import { HistoryFilters } from "@/components/history/HistoryFilters";
import { HistoryItem } from "@/components/history/HistoryItem";
import { useHistoryQuery } from "@/hooks/history/useHistoryQuery";
import { useHistoryFilters } from "@/hooks/history/useHistoryFilters";
import { GAME_PATH, UI_STRINGS } from "@/lib/constants";

const HistoryPage = () => {
  const { selectedRisk, setSelectedRisk, selectedRows, setSelectedRows } = useHistoryFilters();
  const { bets, hasMore, fetchMore, isFetchingMore } = useHistoryQuery({ selectedRows, selectedRisk });

  return (
    <div className="min-h-screen w-full bg-game-bg text-white p-6 lg:p-10 select-none">
      <div className="max-w-6xl mx-auto flex flex-col gap-6">

        <HistoryHeader backHref={GAME_PATH} title={UI_STRINGS.BET_HISTORY} />

        <HistoryFilters
          selectedRisk={selectedRisk}
          onRiskChange={setSelectedRisk}
          selectedRows={selectedRows}
          onRowsChange={setSelectedRows}
        />

        <div className="flex flex-col gap-3">
          {bets.map((bet) => (
            <HistoryItem key={bet.betId} bet={bet} />
          ))}

          {!isFetchingMore && bets.length === 0 && (
            <div className="w-full bg-game-surface/40 border border-game-border/50 p-10 rounded-xl text-center text-gray-500 font-medium text-sm">
              No bet history entries found
            </div>
          )}

          {isFetchingMore && (
            <div className="w-full flex items-center justify-center p-6">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}

          {hasMore && !isFetchingMore && (
            <button
              onClick={() => fetchMore()}
              className="mt-4 mx-auto bg-game-surface hover:bg-game-border border border-game-border hover:border-game-border-hover px-6 py-3 rounded-xl text-xs font-black text-primary hover:text-primary-hover uppercase tracking-widest transition-all duration-200 shadow-md active:scale-95 cursor-pointer select-none"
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
