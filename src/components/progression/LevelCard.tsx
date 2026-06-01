import React from "react";
import { TrendingUp } from "lucide-react";
import { getProgressPercent } from "@/lib/utils";
import { PROGRESSION_STRINGS } from "@/lib/constants/progression";

interface LevelCardProps {
  level: number;
  xpInto: number;
  xpSpan: number;
  xpRemaining: number;
}

export const LevelCard: React.FC<LevelCardProps> = React.memo(
  ({ level, xpInto, xpSpan, xpRemaining }) => {
    const percent = getProgressPercent(xpInto, xpSpan);

    return (
      <div className="w-full bg-game-surface border border-game-border rounded-xl p-5 shadow-md">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            <span className="text-sm font-bold text-white">
              {PROGRESSION_STRINGS.LEVEL} {level}
            </span>
          </div>
          <span className="text-xs font-semibold text-gray-400">
            {xpInto} / {xpSpan} {PROGRESSION_STRINGS.XP}
          </span>
        </div>

        <div className="w-full h-2 bg-game-bg rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>

        <span className="mt-2 block text-[11px] font-medium text-gray-500">
          {xpRemaining} {PROGRESSION_STRINGS.XP_TO_LEVEL} {level + 1}
        </span>
      </div>
    );
  }
);

LevelCard.displayName = "LevelCard";
