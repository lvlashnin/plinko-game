"use client";

import React from "react";
import { Target, Sparkles } from "lucide-react";
import { ProgressionHeader } from "@/components/progression/ProgressionHeader";
import { LevelCard } from "@/components/progression/LevelCard";
import { DailyRewardCard } from "@/components/progression/DailyRewardCard";
import { MissionList } from "@/components/progression/MissionList";
import { useProgressionQuery } from "@/hooks/progression/useProgressionQuery";
import { useProgressionClaims } from "@/hooks/progression/useProgressionClaims";
import { PROGRESSION_STRINGS } from "@/lib/constants/progression";

const ProgressPage = () => {
  const { level, xpInto, xpSpan, xpRemaining, daily, missions } = useProgressionQuery();
  const { claimDaily, claimMission, isClaiming } = useProgressionClaims();

  return (
    <div className="min-h-full w-full bg-game-bg text-white p-6 lg:p-10 select-none">
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        <ProgressionHeader />

        <LevelCard
          level={level}
          xpInto={xpInto}
          xpSpan={xpSpan}
          xpRemaining={xpRemaining}
        />

        <DailyRewardCard
          daily={daily}
          onClaim={() => claimDaily()}
          isClaiming={isClaiming}
        />

        <MissionList
          title={PROGRESSION_STRINGS.DAILY_MISSIONS}
          icon={<Target className="h-4 w-4 text-primary" />}
          missions={missions.daily}
          onClaim={claimMission}
          isClaiming={isClaiming}
          showResetTime={true}
        />

        <MissionList
          title={PROGRESSION_STRINGS.STARTER_MISSIONS}
          icon={<Sparkles className="h-4 w-4 text-primary" />}
          missions={missions.starter}
          onClaim={claimMission}
          isClaiming={isClaiming}
          showResetTime={false}
        />
      </div>
    </div>
  );
};

export default ProgressPage;
