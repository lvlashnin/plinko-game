import React from "react";
import { Gift, Zap } from "lucide-react";
import { formatCredits, formatBetTime } from "@/lib/utils";
import { DAILY_STREAK_CYCLE, PROGRESSION_STRINGS } from "@/lib/constants/progression";
import type { DailyReward } from "@/types/progression";

interface DailyRewardCardProps {
  daily: DailyReward;
  onClaim: () => void;
  isClaiming: boolean;
}

export const DailyRewardCard: React.FC<DailyRewardCardProps> = React.memo(
  ({ daily, onClaim, isClaiming }) => {
    const displayDay =
      daily.streak === 0 ? 1 : ((daily.streak - 1) % DAILY_STREAK_CYCLE) + 1;

    return (
      <div className="w-full bg-game-surface border border-game-border rounded-xl p-5 shadow-md">
        <div className="flex items-start justify-between mb-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Gift className="h-4 w-4 text-mult-orange" />
              <span className="text-sm font-bold text-white">
                {PROGRESSION_STRINGS.DAILY_REWARD}
              </span>
            </div>
            <span className="text-xs font-medium text-gray-400">
              {PROGRESSION_STRINGS.DAY} {displayDay} {PROGRESSION_STRINGS.OF}{" "}
              {DAILY_STREAK_CYCLE}
            </span>
          </div>

          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-primary shadow-[0_0_6px_var(--color-primary)]" />
              <span className="text-sm font-extrabold text-primary">
                {formatCredits(daily.reward.credits)}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="h-3 w-3 text-mult-yellow" />
              <span className="text-xs font-bold text-mult-yellow">
                +{daily.reward.xp} {PROGRESSION_STRINGS.XP}
              </span>
            </div>
          </div>
        </div>

        {daily.canClaim ? (
          <button
            onClick={onClaim}
            disabled={isClaiming}
            className="w-full bg-gradient-to-r from-mult-orange to-error hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black uppercase tracking-wider text-sm py-3 rounded-xl transition-all active:scale-[0.99] shadow-lg cursor-pointer"
          >
            {isClaiming ? PROGRESSION_STRINGS.CLAIMING : PROGRESSION_STRINGS.CLAIM_NOW}
          </button>
        ) : (
          <div className="w-full bg-game-bg border border-game-border text-gray-400 font-semibold text-xs py-3 rounded-xl text-center">
            {PROGRESSION_STRINGS.NEXT_CLAIM}: {formatBetTime(daily.nextClaimAt)}
          </div>
        )}

        <div className="flex items-center justify-between mt-3">
          <span className="text-[11px] font-medium text-gray-500">
            {PROGRESSION_STRINGS.CURRENT_STREAK}
          </span>
          <div className="flex items-center gap-1">
            <Zap className="h-3 w-3 text-mult-orange" />
            <span className="text-xs font-bold text-mult-orange">
              {daily.streak} {PROGRESSION_STRINGS.DAYS}
            </span>
          </div>
        </div>
      </div>
    );
  }
);

DailyRewardCard.displayName = "DailyRewardCard";
