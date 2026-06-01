# Progression Page (`/progress`) — Design

Date: 2026-05-28

## Goal

Add a Progression screen at `/progress` that shows the player's level/XP, the daily
bonus, and daily + starter missions. Claiming the daily bonus and completed mission
rewards must be fully functional. The screen follows the existing `history` feature
as its architectural template and obeys the Four Laws in `CLAUDE.md`.

## Data Source

`GET /api/v1/progression/me` returns:

- `level`, `xp`, `xpForCurrentLevel`, `xpForNextLevel`, `xpIntoCurrentLevel`
- `daily`: `{ reward: { credits, xp }, canClaim, streak, nextClaimAt }`
- `missions`: `{ daily: Mission[], starter: Mission[] }`

`Mission` fields used: `id` (nullable), `key`, `title`, `description`, `target`,
`progress`, `xpReward`, `creditReward`, `claimable`, `periodKey`.

Claim endpoints (both return `{ reward, progression }`):

- `POST /api/v1/progression/daily/claim`
- `POST /api/v1/progression/missions/{id}/claim`

`credits` / `creditReward` are bigint-string minimal units → `formatCredits`.
`xp` values are plain numbers → rendered directly.

## Architecture

Page calls two domain hooks and distributes data to dumb presentational components.

### Types — `src/types/progression.ts`
`Mission`, `DailyReward`, `ProgressionResponse`, `ClaimResponse`.

### Constants
- `src/lib/constants.ts`: `PROGRESSION_ME_ENDPOINT`, `DAILY_CLAIM_ENDPOINT`,
  `MISSION_CLAIM_ENDPOINT(id)`.
- `src/lib/constants/query-keys.ts`: `PROGRESSION_KEY = ["progression", "me"]`.
- `src/lib/constants/routes.ts`: `PROGRESS_PATH = "/progress"` (re-export in barrel).
- `src/lib/constants/progression.ts`: all section/button strings
  (`Progression`, `Level`, `Daily Reward`, `Claim Now`, `Current streak`,
  `Daily Missions`, `Starter Missions`, etc.) + numeric constants
  `DAILY_STREAK_CYCLE = 7`, `PROGRESS_PERCENT_MAX = 100`, `DAILY_RESET_LABEL`.

### Hooks — `src/hooks/progression/`
- `useProgressionQuery.ts`: `useQuery({ queryKey: PROGRESSION_KEY, queryFn:
  apiClient<ProgressionResponse>(PROGRESSION_ME_ENDPOINT), throwOnError: true })`.
  Returns normalized data plus derived level values: `xpInto = xpIntoCurrentLevel`,
  `xpSpan = xpForNextLevel - xpForCurrentLevel`, `xpRemaining = xpSpan - xpInto`.
  First render (data undefined) → defaults: level 1, empty mission arrays,
  `canClaim: false`.
- `useProgressionClaims.ts`: two `useMutation` (daily; mission by id). Each
  `onSuccess` invalidates `PROGRESSION_KEY` **and** `USER_ME_KEY` (balance changes).
  Returns `{ claimDaily, claimMission, isClaiming }` (`isClaiming` from mutation
  `isPending`, used only to disable the in-flight button — mutation UI state, not
  query loading state).

### Utils — `src/lib/utils.ts`
`getProgressPercent(progress, target)` → clamped 0..`PROGRESS_PERCENT_MAX`,
guards `target === 0`.

### Components — `src/components/progression/` (presentational)
- `ProgressionHeader`: back arrow → `/game`, title "Progression", logout button on
  the right (imports `logout` from `@/lib/api`, same pattern as `GameBoard`).
- `LevelCard`: level number, XP bar (`xpInto / xpSpan`), "`xpRemaining` XP to level N".
- `DailyRewardCard`: reward credits + XP, "Day N of 7", current streak, gradient
  "Claim Now" button. When `canClaim === false`, show `nextClaimAt` instead of the
  button. Button disabled while `isClaiming`.
- `MissionList`: section title + list → renders `MissionCard`.
- `MissionCard`: icon, title, description, `progress / target`, credit + XP reward,
  percentage bar. Daily missions show `DAILY_RESET_LABEL`. Shows a Claim button when
  `claimable === true` (disabled when `isClaiming` or `id === null`).

### Route — `src/app/(main)/progress/page.tsx`
`"use client"`; calls `useProgressionQuery` + `useProgressionClaims`; lays data into
the components above. `(main)/layout.tsx` already renders `NavFooter`.

### Navigation — `src/lib/constants/navigation.ts`
Progress item: remove `disabled`, set `path: PROGRESS_PATH`.

## Claim Flow
Button → mutation POST → `onSuccess` invalidates progression + balance queries →
UI re-renders with fresh state. Button disabled while `isClaiming` or when the
reward is not claimable (`!canClaim` / `!claimable`).

## Derived Display Rules
- `displayDay = streak === 0 ? 1 : ((streak - 1) % DAILY_STREAK_CYCLE) + 1`
  (streak 1 → Day 1, matching the screenshot).
- Mission percent via `getProgressPercent`.

## Edge Cases
- `data` undefined on first paint → render defaults.
- `mission.id === null` → claim disabled.
- Errors surface through the global error boundary / status store (project-wide
  convention); hooks do not return error/loading state.

## Out of Scope
- Profile screen (separate nav tab, stays disabled).
- Pagination of missions (API returns full arrays).
