import React from "react";
import { SlidersHorizontal, Layers } from "lucide-react";
import { UI_STRINGS } from "@/lib/constants";

// Memoize lucide icons to avoid re-creation/re-rendering on parent render
const MemoizedSlidersHorizontal = React.memo(SlidersHorizontal);
const MemoizedLayers = React.memo(Layers);

interface HistoryFiltersProps {
  selectedRisk: string;
  onRiskChange: (risk: string) => void;
  selectedRows: string;
  onRowsChange: (rows: string) => void;
}

export const HistoryFilters: React.FC<HistoryFiltersProps> = ({
  selectedRisk,
  onRiskChange,
  selectedRows,
  onRowsChange,
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center bg-game-surface p-5 rounded-2xl border border-game-border/80">
      <div className="flex flex-col gap-1.5 w-full sm:w-[200px]">
        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
          <MemoizedSlidersHorizontal className="h-3.5 w-3.5 text-primary" />
          {UI_STRINGS.RISK_LEVEL}
        </label>
        <select
          value={selectedRisk}
          onChange={(e) => onRiskChange(e.target.value)}
          className="w-full bg-game-bg border border-game-border text-xs font-semibold text-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors cursor-pointer select-none"
        >
          <option value="all">{UI_STRINGS.ALL_RISKS}</option>
          <option value="low">{UI_STRINGS.LOW_RISK}</option>
          <option value="medium">{UI_STRINGS.MEDIUM_RISK}</option>
          <option value="high">{UI_STRINGS.HIGH_RISK}</option>
        </select>
      </div>

      <div className="flex flex-col gap-1.5 w-full sm:w-[200px]">
        <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest flex items-center gap-1.5">
          <MemoizedLayers className="h-3.5 w-3.5 text-primary" />
          {UI_STRINGS.ROWS_PINS}
        </label>
        <select
          value={selectedRows}
          onChange={(e) => onRowsChange(e.target.value)}
          className="w-full bg-game-bg border border-game-border text-xs font-semibold text-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-primary transition-colors cursor-pointer select-none"
        >
          <option value="all">{UI_STRINGS.ALL_ROWS}</option>
          <option value="8">8 Rows</option>
          <option value="9">9 Rows</option>
          <option value="10">10 Rows</option>
          <option value="11">11 Rows</option>
          <option value="12">12 Rows</option>
          <option value="13">13 Rows</option>
          <option value="14">14 Rows</option>
          <option value="15">15 Rows</option>
          <option value="16">16 Rows</option>
        </select>
      </div>
    </div>
  );
};
