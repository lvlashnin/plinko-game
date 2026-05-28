export interface ProfileProgression {
  level: number;
  xp: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  xpIntoCurrentLevel: number;
  dailyStreak: number;
}

export interface ProfileResponse {
  balance: string;
  progression: ProfileProgression;
  id: string;
  email: string;
  nickname: string;
  avatarUrl: string | null;
}

export interface UpdateNicknamePayload {
  nickname: string;
}

export interface UserMeResponse {
  id: string;
  email: string;
  balance: string;
  createdAt: string;
}
