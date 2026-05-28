# Progression Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a `/progress` screen showing level/XP, the daily bonus, and daily + starter missions, with fully functional daily-bonus and mission-reward claiming.

**Architecture:** Follows the existing `history` feature. `GET /api/v1/progression/me` is fetched by one TanStack Query hook; the two claim endpoints are `useMutation`s that invalidate the progression and balance queries. The route is a thin `"use client"` page that calls two domain hooks and distributes plain data to dumb presentational components in `src/components/progression/`.

**Tech Stack:** Next.js 16 (App Router), React 19, TanStack Query 5, Tailwind 4, lucide-react.

---

## Project Conventions (read before starting)

- **No test suite exists.** Each task is verified with `npx tsc --noEmit` (type check) and `npm run lint` (ESLint). The final task verifies in the browser.
- **Commits must use `--no-verify`.** The husky pre-commit hook runs `lint-staged`, which requires Git ≥ 2.32; this machine has 2.31.1, so the hook aborts. Bypass is pre-authorized for this work.
- **Four Laws (CLAUDE.md):** components are dumb (props + callbacks only); no magic literals (use constants); server state lives only in TanStack Query; file location is determined by file type.
- **Credits** are bigint-string minimal units → always `formatCredits`. **XP** values are plain numbers → render directly. Never `parseFloat`/`Number()` on a credit string.
- **Theme tokens** (already in `globals.css`): `bg-game-bg`, `bg-game-surface`, `border-game-border`, `border-game-border-hover`, `text-primary`, `text-primary-hover`, `text-error`, `text-mult-orange`, `text-mult-green`, `text-foreground`. The "Claim Now" gradient uses Tailwind `from-mult-orange to-error`.

---

## File Structure

| File | Responsibility |
|---|---|
| `src/types/progression.ts` | TS interfaces for progression + claim responses (create) |
| `src/lib/constants.ts` | Add 3 endpoint constants + re-export `PROGRESS_PATH` (modify) |
| `src/lib/constants/routes.ts` | Add `PROGRESS_PATH` (modify) |
| `src/lib/constants/query-keys.ts` | Add `PROGRESSION_KEY` (modify) |
| `src/lib/constants/progression.ts` | Section/button strings + numeric constants (create) |
| `src/lib/utils.ts` | Add `getProgressPercent` (modify) |
| `src/hooks/progression/useProgressionQuery.ts` | Fetch + normalize progression data (create) |
| `src/hooks/progression/useProgressionClaims.ts` | Daily + mission claim mutations (create) |
| `src/components/progression/ProgressionHeader.tsx` | Back arrow + title + logout (create) |
| `src/components/progression/LevelCard.tsx` | Level + XP bar (create) |
| `src/components/progression/DailyRewardCard.tsx` | Daily bonus card + claim (create) |
| `src/components/progression/MissionCard.tsx` | Single mission row + claim (create) |
| `src/components/progression/MissionList.tsx` | Section header + list of MissionCard (create) |
| `src/app/(main)/progress/page.tsx` | Route, composes hooks + components (create) |
| `src/lib/constants/navigation.ts` | Activate the Progress tab (modify) |

---

## Task 1: Progression Types

**Files:**
- Create: `src/types/progression.ts`

- [ ] **Step 1: Create the types file**

```ts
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
```

- [ ] **Step 2: Type check**

Run: `npx tsc --noEmit`
Expected: PASS (no errors).

- [ ] **Step 3: Commit**

```bash
git add src/types/progression.ts
git commit --no-verify -m "feat(progression): add progression and claim types"
```

---

## Task 2: Route, Endpoint, and Query-Key Constants

**Files:**
- Modify: `src/lib/constants/routes.ts`
- Modify: `src/lib/constants.ts`
- Modify: `src/lib/constants/query-keys.ts`

- [ ] **Step 1: Add the route constant**

In `src/lib/constants/routes.ts`, add a line below `HISTORY_PATH`:

```ts
export const PROGRESS_PATH = "/progress";
```

- [ ] **Step 2: Add endpoints and re-export the route in the barrel**

In `src/lib/constants.ts`, change the existing re-export line:

```ts
export { GAME_PATH, HISTORY_PATH } from "@/lib/constants/routes";
```

to:

```ts
export { GAME_PATH, HISTORY_PATH, PROGRESS_PATH } from "@/lib/constants/routes";
```

Then add these endpoint constants directly below the existing `GAME_CONFIG_ENDPOINT` line:

```ts
export const PROGRESSION_ME_ENDPOINT = "/api/v1/progression/me";
export const DAILY_CLAIM_ENDPOINT = "/api/v1/progression/daily/claim";
export const MISSION_CLAIM_ENDPOINT = (id: string) =>
  `/api/v1/progression/missions/${id}/claim`;
```

- [ ] **Step 3: Add the query key**

In `src/lib/constants/query-keys.ts`, add below `GAME_CONFIG_KEY`:

```ts
export const PROGRESSION_KEY = ["progression", "me"] as const;
```

- [ ] **Step 4: Type check**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/constants.ts src/lib/constants/routes.ts src/lib/constants/query-keys.ts
git commit --no-verify -m "feat(progression): add endpoints, route, and query key constants"
```

---

## Task 3: Progression UI Constants

**Files:**
- Create: `src/lib/constants/progression.ts`

- [ ] **Step 1: Create the constants file**

```ts
export const PROGRESSION_STRINGS = {
  TITLE: "Progression",
  LEVEL: "Level",
  XP: "XP",
  XP_TO_LEVEL: "XP to level",
  DAILY_REWARD: "Daily Reward",
  DAY: "Day",
  OF: "of",
  CLAIM_NOW: "Claim Now",
  CLAIMING: "Claiming...",
  CURRENT_STREAK: "Current streak",
  DAYS: "days",
  NEXT_CLAIM: "Next claim",
  DAILY_MISSIONS: "Daily Missions",
  STARTER_MISSIONS: "Starter Missions",
  CLAIM: "Claim",
  CLAIMED: "Claimed",
};

export const DAILY_STREAK_CYCLE = 7;
export const PROGRESS_PERCENT_MAX = 100;
export const PROGRESS_PERCENT_MIN = 0;
export const DAILY_RESET_LABEL = "11:59 PM";
```

- [ ] **Step 2: Type check**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/lib/constants/progression.ts
git commit --no-verify -m "feat(progression): add UI string and numeric constants"
```

---

## Task 4: `getProgressPercent` Utility

**Files:**
- Modify: `src/lib/utils.ts`

- [ ] **Step 1: Add the import and helper**

At the top of `src/lib/utils.ts`, add to the existing import from `@/lib/constants/progression` (create the import line — it does not exist yet):

```ts
import { PROGRESS_PERCENT_MAX, PROGRESS_PERCENT_MIN } from "@/lib/constants/progression";
```

At the end of the file, add:

```ts
export const getProgressPercent = (progress: number, target: number): number => {
  if (target <= 0) return PROGRESS_PERCENT_MIN;
  const pct = (progress / target) * PROGRESS_PERCENT_MAX;
  return Math.min(PROGRESS_PERCENT_MAX, Math.max(PROGRESS_PERCENT_MIN, pct));
};
```

- [ ] **Step 2: Type check**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/lib/utils.ts
git commit --no-verify -m "feat(progression): add getProgressPercent util"
```

---

## Task 5: Progression Query Hook

**Files:**
- Create: `src/hooks/progression/useProgressionQuery.ts`

- [ ] **Step 1: Create the hook**

```ts
"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { PROGRESSION_ME_ENDPOINT } from "@/lib/constants";
import { INITIAL_BALANCE } from "@/lib/constants/game";
import { PROGRESSION_KEY } from "@/lib/constants/query-keys";
import type { ProgressionResponse } from "@/types/progression";

const DEFAULT_PROGRESSION: ProgressionResponse = {
  daily: {
    reward: { credits: INITIAL_BALANCE, xp: 0 },
    canClaim: false,
    streak: 0,
    nextClaimAt: "",
  },
  missions: { daily: [], starter: [] },
  level: 1,
  xp: 0,
  xpForCurrentLevel: 0,
  xpForNextLevel: 0,
  xpIntoCurrentLevel: 0,
};

export const useProgressionQuery = () => {
  const { data } = useQuery({
    queryKey: PROGRESSION_KEY,
    queryFn: () => apiClient<ProgressionResponse>(PROGRESSION_ME_ENDPOINT),
    throwOnError: true,
  });

  const progression = data ?? DEFAULT_PROGRESSION;
  const xpInto = progression.xpIntoCurrentLevel;
  const xpSpan = progression.xpForNextLevel - progression.xpForCurrentLevel;
  const xpRemaining = Math.max(0, xpSpan - xpInto);

  return {
    level: progression.level,
    xpInto,
    xpSpan,
    xpRemaining,
    daily: progression.daily,
    missions: progression.missions,
  };
};
```

- [ ] **Step 2: Type check + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/progression/useProgressionQuery.ts
git commit --no-verify -m "feat(progression): add useProgressionQuery hook"
```

---

## Task 6: Progression Claims Hook

**Files:**
- Create: `src/hooks/progression/useProgressionClaims.ts`

- [ ] **Step 1: Create the hook**

Follows the `usePlaceBetMutation` pattern: uses `useQueryClient()` (not the singleton import) and invalidates by key.

```ts
"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { DAILY_CLAIM_ENDPOINT, MISSION_CLAIM_ENDPOINT } from "@/lib/constants";
import { PROGRESSION_KEY, USER_ME_KEY } from "@/lib/constants/query-keys";
import type { ClaimResponse } from "@/types/progression";

const POST_METHOD = "POST";

export const useProgressionClaims = () => {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: PROGRESSION_KEY });
    queryClient.invalidateQueries({ queryKey: USER_ME_KEY });
  };

  const dailyMutation = useMutation({
    mutationFn: () =>
      apiClient<ClaimResponse>(DAILY_CLAIM_ENDPOINT, { method: POST_METHOD }),
    onSuccess: invalidate,
  });

  const missionMutation = useMutation({
    mutationFn: (id: string) =>
      apiClient<ClaimResponse>(MISSION_CLAIM_ENDPOINT(id), { method: POST_METHOD }),
    onSuccess: invalidate,
  });

  return {
    claimDaily: dailyMutation.mutate,
    claimMission: missionMutation.mutate,
    isClaiming: dailyMutation.isPending || missionMutation.isPending,
  };
};
```

- [ ] **Step 2: Type check + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/progression/useProgressionClaims.ts
git commit --no-verify -m "feat(progression): add useProgressionClaims hook"
```

---

## Task 7: ProgressionHeader Component

**Files:**
- Create: `src/components/progression/ProgressionHeader.tsx`

- [ ] **Step 1: Create the component**

Back arrow links to `GAME_PATH`; logout reuses the `logout` function from `@/lib/api` and the `UI_STRINGS.LOGOUT` label, exactly as `GameBoard` does.

```tsx
"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, LogOut } from "lucide-react";
import { logout } from "@/lib/api";
import { GAME_PATH, UI_STRINGS } from "@/lib/constants";
import { PROGRESSION_STRINGS } from "@/lib/constants/progression";

export const ProgressionHeader: React.FC = React.memo(() => {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <Link
          href={GAME_PATH}
          className="flex items-center justify-center bg-game-surface hover:bg-game-border border border-game-border hover:border-game-border-hover p-2.5 rounded-xl text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
        >
          <ArrowLeft className="h-4 w-4 text-primary" />
        </Link>
        <h1 className="text-2xl font-black text-white tracking-wide">
          {PROGRESSION_STRINGS.TITLE}
        </h1>
      </div>

      <button
        onClick={logout}
        className="flex items-center gap-2 bg-game-surface hover:bg-game-border border border-game-border hover:border-game-border-hover px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
      >
        <LogOut className="h-4 w-4 text-primary" />
        <span>{UI_STRINGS.LOGOUT}</span>
      </button>
    </div>
  );
});

ProgressionHeader.displayName = "ProgressionHeader";
```

- [ ] **Step 2: Type check + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/progression/ProgressionHeader.tsx
git commit --no-verify -m "feat(progression): add ProgressionHeader component"
```

---

## Task 8: LevelCard Component

**Files:**
- Create: `src/components/progression/LevelCard.tsx`

- [ ] **Step 1: Create the component**

Receives derived numbers as props (computed in `useProgressionQuery`). Uses `getProgressPercent(xpInto, xpSpan)` for the bar width.

```tsx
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
```

- [ ] **Step 2: Type check + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/progression/LevelCard.tsx
git commit --no-verify -m "feat(progression): add LevelCard component"
```

---

## Task 9: DailyRewardCard Component

**Files:**
- Create: `src/components/progression/DailyRewardCard.tsx`

- [ ] **Step 1: Create the component**

`displayDay` formula: `streak === 0 ? 1 : ((streak - 1) % DAILY_STREAK_CYCLE) + 1`. When `canClaim` is false, show the `nextClaimAt` time (formatted with `formatBetTime`) instead of the button. Credits via `formatCredits`; XP rendered directly.

```tsx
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
```

- [ ] **Step 2: Type check + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/progression/DailyRewardCard.tsx
git commit --no-verify -m "feat(progression): add DailyRewardCard component"
```

---

## Task 10: MissionCard and MissionList Components

**Files:**
- Create: `src/components/progression/MissionCard.tsx`
- Create: `src/components/progression/MissionList.tsx`

- [ ] **Step 1: Create MissionCard**

`onClaim` receives the mission `id`. The claim button shows only when `claimable`; it is disabled while `isClaiming` or when `id` is null. `showResetTime` controls the daily reset label (true for daily, false for starter).

```tsx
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
```

- [ ] **Step 2: Create MissionList**

```tsx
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
```

- [ ] **Step 3: Type check + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/components/progression/MissionCard.tsx src/components/progression/MissionList.tsx
git commit --no-verify -m "feat(progression): add MissionCard and MissionList components"
```

---

## Task 11: Progress Route Page

**Files:**
- Create: `src/app/(main)/progress/page.tsx`

- [ ] **Step 1: Create the page**

Thin client page: calls both hooks, distributes data. `claimDaily` is invoked with no argument; `claimMission` receives the mission id from `MissionCard`. Daily missions pass `showResetTime`; starter missions do not.

```tsx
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
```

- [ ] **Step 2: Type check + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add "src/app/(main)/progress/page.tsx"
git commit --no-verify -m "feat(progression): add /progress route page"
```

---

## Task 12: Activate the Progress Nav Tab

**Files:**
- Modify: `src/lib/constants/navigation.ts`

- [ ] **Step 1: Wire the route into the nav item**

Change the imports line:

```ts
import { GAME_PATH, HISTORY_PATH } from "@/lib/constants/routes";
```

to:

```ts
import { GAME_PATH, HISTORY_PATH, PROGRESS_PATH } from "@/lib/constants/routes";
```

Change the progress entry:

```ts
  { key: "progress", label: "Progress", icon: Trophy, disabled: true },
```

to:

```ts
  { key: "progress", label: "Progress", icon: Trophy, path: PROGRESS_PATH },
```

- [ ] **Step 2: Type check + lint**

Run: `npx tsc --noEmit && npm run lint`
Expected: PASS.

- [ ] **Step 3: Commit**

```bash
git add src/lib/constants/navigation.ts
git commit --no-verify -m "feat(progression): activate Progress nav tab"
```

---

## Task 13: Full Build + Browser Verification

**Files:** none (verification only)

- [ ] **Step 1: Production build**

Run: `npm run build`
Expected: build succeeds, `/progress` appears in the route list, no type/lint errors.

- [ ] **Step 2: Start the dev server and verify in the browser**

Kill anything on port 3000 first (memory: use `taskkill //PID <pid> //F` after finding the PID on the port), then `npm run dev`.

Verify the golden path:
- Navigate to `/progress` via the bottom Progress tab — the tab is now active (not greyed out) and highlighted.
- Level card shows level, XP bar width matches `xpInto / xpSpan`, and "N XP to level …" text.
- Daily Reward card shows the reward credits + XP, "Day N of 7", current streak. When `canClaim` is true the gradient "Claim Now" button is visible; clicking it triggers the claim, the button disables during the request, and afterward the balance and progression refresh (button switches to the "Next claim" state).
- Daily Missions and Starter Missions lists render with progress bars; daily missions show the reset time, starter missions do not. A claimable mission shows the green "Claim" button; clicking claims it and the list refreshes.
- Back arrow returns to `/game`; logout button clears tokens and redirects to `/login`.

Confirm no console errors via the preview console logs.

- [ ] **Step 3: Final confirmation**

No commit needed (no file changes). Report verification results.

---

## Self-Review Notes

- **Spec coverage:** types (T1), endpoints/route/query-key (T2), UI constants (T3), `getProgressPercent` (T4), query hook with defaults + derived XP (T5), claim mutations invalidating progression + balance (T6), header with back+logout (T7), level card (T8), daily reward card with `displayDay` formula and `nextClaimAt` fallback (T9), mission card/list with claimable button + `id === null` guard + daily reset label (T10), route page (T11), nav activation (T12), build + browser verify (T13). All spec sections mapped.
- **Type consistency:** `Mission`, `DailyReward`, `ProgressionResponse`, `ClaimResponse` defined in T1 and used identically downstream. `claimMission` takes `(id: string)` in T6 and is called with `mission.id` (narrowed from `string | null`) in T10. `claimDaily` takes no args in T6 and is wrapped as `() => claimDaily()` in T11.
- **Magic literals:** all strings/numbers extracted to `constants/progression.ts`; `0`/`1` and CSS units left inline per Law 2.
