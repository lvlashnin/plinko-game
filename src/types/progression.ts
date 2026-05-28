export interface Mission {
  creditReward: string;
  id: string | null;
  key: string;
  type: Record<string, unknown>;
  title: string;
  description: string;
  periodKey: string;
  target: number;
  progress: number;
  status: Record<string, unknown>;
  xpReward: number;
  claimable: boolean;
  completedAt: string | null;
  claimedAt: string | null;
}

export interface DailyReward {
  reward: { credits: string; xp: number };
  canClaim: boolean;
  streak: number;
  nextClaimAt: string;
}

export interface MissionGroups {
  daily: Mission[];
  starter: Mission[];
}

export interface ProgressionResponse {
  daily: DailyReward;
  missions: MissionGroups;
  level: number;
  xp: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  xpIntoCurrentLevel: number;
}

export interface ClaimReward {
  source: "DAILY_BONUS" | "MISSION";
  missionId?: string;
  missionKey?: string;
  credits: string;
  balanceAfter: string;
  sourceKey: string;
  periodKey: string;
  xp: number;
  levelBefore: number;
  levelAfter: number;
}

export interface ClaimResponse {
  reward: ClaimReward;
  progression: ProgressionResponse;
}
