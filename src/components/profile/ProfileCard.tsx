import React from "react";
import { Trophy, Flame } from "lucide-react";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { NicknameField } from "@/components/profile/NicknameField";
import { formatCredits, getProgressPercent } from "@/lib/utils";
import { PROFILE_STRINGS } from "@/lib/constants/profile";

interface ProfileCardProps {
  nickname: string;
  email: string;
  avatarUrl: string | null;
  balance: string;
  level: number;
  xpInto: number;
  xpSpan: number;
  dailyStreak: number;
}

export const ProfileCard: React.FC<ProfileCardProps> = React.memo(
  ({
    nickname,
    email,
    avatarUrl,
    balance,
    level,
    xpInto,
    xpSpan,
    dailyStreak,
  }) => {
    const percent = getProgressPercent(xpInto, xpSpan);

    return (
      <div className="w-full bg-game-surface border border-game-border rounded-xl p-5 shadow-md">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <ProfileAvatar avatarUrl={avatarUrl} nickname={nickname} />
            <div className="flex flex-col gap-2">
              <NicknameField nickname={nickname} email={email} />
              <div className="flex items-center gap-3 text-xs font-semibold text-gray-300">
                <span className="flex items-center gap-1">
                  <Trophy className="h-3.5 w-3.5 text-primary" />
                  {PROFILE_STRINGS.LEVEL} {level}
                </span>
                <span className="flex items-center gap-1">
                  <Flame className="h-3.5 w-3.5 text-mult-orange" />
                  {dailyStreak} {PROFILE_STRINGS.DAY_STREAK}
                </span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <span className="block text-[11px] font-semibold uppercase tracking-wide text-gray-500">
              {PROFILE_STRINGS.BALANCE}
            </span>
            <span className="text-lg font-black text-primary">
              {formatCredits(balance)}
            </span>
          </div>
        </div>

        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between text-xs font-semibold">
            <span className="text-gray-300">
              {PROFILE_STRINGS.LEVEL} {level} {PROFILE_STRINGS.PROGRESS}
            </span>
            <span className="text-gray-400">
              {xpInto} / {xpSpan} {PROFILE_STRINGS.XP}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-game-bg">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${percent}%` }}
            />
          </div>
        </div>
      </div>
    );
  }
);

ProfileCard.displayName = "ProfileCard";
