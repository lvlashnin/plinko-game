import React from "react";
import { MissionCard } from "./MissionCard";
import type { Mission } from "@/types/progression";

interface MissionListProps {
  title: string;
  icon: React.ReactNode;
  missions: Mission[];
  onClaim: (id: string) => void;
  isClaiming: boolean;
  showResetTime: boolean;
}

export const MissionList: React.FC<MissionListProps> = React.memo(
  ({ title, icon, missions, onClaim, isClaiming, showResetTime }) => {
    if (missions.length === 0) return null;

    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          {icon}
          <h2 className="text-sm font-black text-white uppercase tracking-wider">
            {title}
          </h2>
        </div>
        {missions.map((mission) => (
          <MissionCard
            key={mission.key}
            mission={mission}
            onClaim={onClaim}
            isClaiming={isClaiming}
            showResetTime={showResetTime}
          />
        ))}
      </div>
    );
  }
);

MissionList.displayName = "MissionList";
