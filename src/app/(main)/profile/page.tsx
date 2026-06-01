"use client";

import React from "react";
import { ProfileHeader } from "@/components/profile/ProfileHeader";
import { ProfileCard } from "@/components/profile/ProfileCard";
import { StatCard } from "@/components/profile/StatCard";
import { useProfileQuery } from "@/hooks/profile/useProfileQuery";
import { PROFILE_STRINGS } from "@/lib/constants/profile";

const ProfilePage = () => {
  const {
    nickname,
    email,
    avatarUrl,
    balance,
    level,
    xpInto,
    xpSpan,
    dailyStreak,
    totalXp,
    memberSince,
  } = useProfileQuery();

  return (
    <div className="min-h-full w-full bg-game-bg text-white p-6 lg:p-10 select-none">
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        <ProfileHeader />

        <ProfileCard
          nickname={nickname}
          email={email}
          avatarUrl={avatarUrl}
          balance={balance}
          level={level}
          xpInto={xpInto}
          xpSpan={xpSpan}
          dailyStreak={dailyStreak}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <StatCard label={PROFILE_STRINGS.TOTAL_XP} value={String(totalXp)} />
          <StatCard label={PROFILE_STRINGS.MEMBER_SINCE} value={memberSince} />
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
