import React from "react";
import { Target, Zap, Clock } from "lucide-react";
import { formatCredits, getProgressPercent } from "@/lib/utils";
import { DAILY_RESET_LABEL, PROGRESSION_STRINGS } from "@/lib/constants/progression";
import type { Mission } from "@/types/progression";

interface MissionCardProps {
  mission: Mission;
  onClaim: (id: string) => void;
  isClaiming: boolean;
  showResetTime: boolean;
}

export const MissionCard: React.FC<MissionCardProps> = React.memo(
  ({ mission, onClaim, isClaiming, showResetTime }) => {
    const percent = getProgressPercent(mission.progress, mission.target);

    return (
      <div className="w-full bg-game-surface border border-game-border rounded-xl p-4 shadow-md flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary/15 border border-primary/25 flex-shrink-0">
            <Target className="h-4 w-4 text-primary" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col">
                <span className="text-sm font-bold text-white">{mission.title}</span>
                <span className="text-xs font-medium text-gray-400">
                  {mission.description}
                </span>
              </div>
              <span className="text-xs font-semibold text-gray-400 flex-shrink-0">
                {mission.progress} / {mission.target}
              </span>
            </div>
          </div>
        </div>

        <div className="w-full h-1.5 bg-game-bg rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_6px_var(--color-primary)]" />
              <span className="text-xs font-bold text-primary">
                {formatCredits(mission.creditReward)}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Zap className="h-3 w-3 text-mult-yellow" />
              <span className="text-xs font-bold text-mult-yellow">
                +{mission.xpReward} {PROGRESSION_STRINGS.XP}
              </span>
            </div>
          </div>

          {mission.claimable && mission.id ? (
            <button
              onClick={() => onClaim(mission.id as string)}
              disabled={isClaiming}
              className="bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-black uppercase tracking-wider text-[11px] px-4 py-1.5 rounded-lg transition-all active:scale-95 cursor-pointer"
            >
              {isClaiming ? PROGRESSION_STRINGS.CLAIMING : PROGRESSION_STRINGS.CLAIM}
            </button>
          ) : showResetTime ? (
            <div className="flex items-center gap-1 text-gray-500">
              <Clock className="h-3 w-3" />
              <span className="text-[11px] font-medium">{DAILY_RESET_LABEL}</span>
            </div>
          ) : null}
        </div>
      </div>
    );
  }
);

MissionCard.displayName = "MissionCard";
