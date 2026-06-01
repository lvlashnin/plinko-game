# Profile Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the player Profile page — profile card (avatar placeholder, nickname, email, level + streak, XP bar, balance), two stat tiles (Total XP, Member Since), inline nickname editing — and activate the Profile nav tab.

**Architecture:** Follows the existing `progression` feature pattern. A single query hook (`useProfileQuery`) returns flat data (reads `profile/me` + `users/me`, sharing `USER_ME_KEY` so no duplicate balance fetch). Components are dumb and presentational. Nickname editing lives in `useNicknameEdit` (UI state + client validation + PATCH mutation with inline 400/409 error — the documented "rare inline error" exception). Avatar upload is a non-interactive placeholder icon (deferred).

**Tech Stack:** Next.js 16 (App Router), React 19, TanStack Query 5, Tailwind 4, lucide-react.

> **Note on verification:** This project has no test runner (CLAUDE.md: "No test suite exists yet"). Each task ends with `npm run lint` + a commit instead of a TDD cycle. Final task runs `npm run build` and a manual browser check at `/profile`. Per project memory: kill any process on ports 3000–3001 before `npm run dev` using `taskkill //PID <pid> //F`, and commit with `git commit --no-verify` (machine has Git 2.31.1; lint-staged hook needs ≥2.32).

---

## File Structure

| File | Responsibility |
|---|---|
| `src/types/profile.ts` (create) | `ProfileProgression`, `ProfileResponse`, `UpdateNicknamePayload`, `UserMeResponse` |
| `src/lib/constants.ts` (modify) | add `PROFILE_ME_ENDPOINT` |
| `src/lib/constants/routes.ts` (modify) | add `PROFILE_PATH` |
| `src/lib/constants/query-keys.ts` (modify) | add `PROFILE_KEY` |
| `src/lib/constants/profile.ts` (create) | `PROFILE_STRINGS`, nickname validation constants |
| `src/lib/utils.ts` (modify) | add `formatMonthYear` |
| `src/hooks/profile/useProfileQuery.ts` (create) | read profile/me + users/me, return flat data |
| `src/hooks/profile/useNicknameEdit.ts` (create) | inline edit UI state + validation + PATCH mutation |
| `src/components/profile/ProfileHeader.tsx` (create) | back button + title |
| `src/components/profile/ProfileAvatar.tsx` (create) | avatar circle + placeholder upload badge |
| `src/components/profile/StatCard.tsx` (create) | generic label/value tile |
| `src/components/profile/NicknameField.tsx` (create) | view/edit nickname inline |
| `src/components/profile/ProfileCard.tsx` (create) | compose avatar, nickname, level/streak, XP bar, balance |
| `src/app/(main)/profile/page.tsx` (create) | route, compose all |
| `src/lib/constants/navigation.ts` (modify) | activate profile tab |
| `src/proxy.ts` (modify) | guard `/profile` |

---

## Task 1: Types, constants, and the month-year formatter

**Files:**
- Create: `src/types/profile.ts`
- Modify: `src/lib/constants.ts` (after line 17, near other `_ENDPOINT` consts)
- Modify: `src/lib/constants/routes.ts`
- Modify: `src/lib/constants/query-keys.ts`
- Create: `src/lib/constants/profile.ts`
- Modify: `src/lib/utils.ts`

- [ ] **Step 1: Create `src/types/profile.ts`**

```ts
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
```

- [ ] **Step 2: Add the profile endpoint to `src/lib/constants.ts`**

Insert after the `PROGRESSION_ME_ENDPOINT` line (currently line 17):

```ts
export const PROFILE_ME_ENDPOINT = "/api/v1/profile/me";
```

- [ ] **Step 3: Add the route to `src/lib/constants/routes.ts`**

```ts
export const GAME_PATH = "/game";
export const HISTORY_PATH = "/history";
export const PROGRESS_PATH = "/progress";
export const PROFILE_PATH = "/profile";
```

- [ ] **Step 4: Add the query key to `src/lib/constants/query-keys.ts`**

Insert after the `PROGRESSION_KEY` line:

```ts
export const PROFILE_KEY = ["profile", "me"] as const;
```

- [ ] **Step 5: Create `src/lib/constants/profile.ts`**

```ts
export const PROFILE_STRINGS = {
  TITLE: "Profile",
  BALANCE: "Balance",
  LEVEL: "Level",
  PROGRESS: "Progress",
  XP: "XP",
  DAY_STREAK: "day streak",
  SAVE: "Save",
  CANCEL: "Cancel",
  TOTAL_XP: "Total XP",
  MEMBER_SINCE: "Member Since",
  NICKNAME_INVALID: "3-20 characters: letters, numbers, underscore only",
};

export const NICKNAME_MIN_LENGTH = 3;
export const NICKNAME_MAX_LENGTH = 20;
export const NICKNAME_PATTERN = /^[A-Za-z0-9_]+$/;
```

- [ ] **Step 6: Add `formatMonthYear` to `src/lib/utils.ts`**

Append after `formatBetTime` (after line 48):

```ts
export const formatMonthYear = (isoString?: string): string => {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
};
```

- [ ] **Step 7: Lint**

Run: `npm run lint`
Expected: no new errors.

- [ ] **Step 8: Commit**

```bash
git add src/types/profile.ts src/lib/constants.ts src/lib/constants/routes.ts src/lib/constants/query-keys.ts src/lib/constants/profile.ts src/lib/utils.ts
git commit --no-verify -m "feat(profile): add profile types, constants, and month-year formatter"
```

---

## Task 2: `useProfileQuery` hook

**Files:**
- Create: `src/hooks/profile/useProfileQuery.ts`

- [ ] **Step 1: Create the hook**

```ts
"use client";

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { PROFILE_ME_ENDPOINT, USER_ME_ENDPOINT } from "@/lib/constants";
import { INITIAL_BALANCE } from "@/lib/constants/game";
import { PROFILE_KEY, USER_ME_KEY } from "@/lib/constants/query-keys";
import { formatMonthYear } from "@/lib/utils";
import type { ProfileResponse, UserMeResponse } from "@/types/profile";

const DEFAULT_PROFILE: ProfileResponse = {
  balance: INITIAL_BALANCE,
  progression: {
    level: 1,
    xp: 0,
    xpForCurrentLevel: 0,
    xpForNextLevel: 0,
    xpIntoCurrentLevel: 0,
    dailyStreak: 0,
  },
  id: "",
  email: "",
  nickname: "",
  avatarUrl: null,
};

export const useProfileQuery = () => {
  const { data: profile } = useQuery({
    queryKey: PROFILE_KEY,
    queryFn: () => apiClient<ProfileResponse>(PROFILE_ME_ENDPOINT),
    throwOnError: true,
  });

  const { data: account } = useQuery({
    queryKey: USER_ME_KEY,
    queryFn: () => apiClient<UserMeResponse>(USER_ME_ENDPOINT),
    throwOnError: true,
  });

  const p = profile ?? DEFAULT_PROFILE;
  const xpInto = p.progression.xpIntoCurrentLevel;
  const xpSpan = p.progression.xpForNextLevel - p.progression.xpForCurrentLevel;
  const xpRemaining = Math.max(0, xpSpan - xpInto);

  return {
    nickname: p.nickname,
    email: p.email,
    avatarUrl: p.avatarUrl,
    balance: p.balance,
    level: p.progression.level,
    xpInto,
    xpSpan,
    xpRemaining,
    dailyStreak: p.progression.dailyStreak,
    totalXp: p.progression.xp,
    memberSince: formatMonthYear(account?.createdAt),
  };
};
```

- [ ] **Step 2: Lint**

Run: `npm run lint`
Expected: no new errors.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/profile/useProfileQuery.ts
git commit --no-verify -m "feat(profile): add useProfileQuery hook"
```

---

## Task 3: `useNicknameEdit` hook

**Files:**
- Create: `src/hooks/profile/useNicknameEdit.ts`

- [ ] **Step 1: Create the hook**

```ts
"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { PROFILE_ME_ENDPOINT } from "@/lib/constants";
import { PROFILE_KEY, USER_ME_KEY } from "@/lib/constants/query-keys";
import {
  NICKNAME_MIN_LENGTH,
  NICKNAME_MAX_LENGTH,
  NICKNAME_PATTERN,
  PROFILE_STRINGS,
} from "@/lib/constants/profile";
import type { ProfileResponse, UpdateNicknamePayload } from "@/types/profile";

const PATCH_METHOD = "PATCH";

export const useNicknameEdit = (currentNickname: string) => {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(currentNickname);
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: (payload: UpdateNicknamePayload) =>
      apiClient<ProfileResponse>(PROFILE_ME_ENDPOINT, {
        method: PATCH_METHOD,
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      queryClient.invalidateQueries({ queryKey: USER_ME_KEY });
      setIsEditing(false);
      setError("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const start = () => {
    setDraft(currentNickname);
    setError("");
    setIsEditing(true);
  };

  const cancel = () => {
    setError("");
    setIsEditing(false);
  };

  const change = (value: string) => setDraft(value);

  const save = () => {
    const trimmed = draft.trim();
    if (
      trimmed.length < NICKNAME_MIN_LENGTH ||
      trimmed.length > NICKNAME_MAX_LENGTH ||
      !NICKNAME_PATTERN.test(trimmed)
    ) {
      setError(PROFILE_STRINGS.NICKNAME_INVALID);
      return;
    }
    mutation.mutate({ nickname: trimmed });
  };

  return {
    isEditing,
    draft,
    error,
    start,
    change,
    cancel,
    save,
    isSaving: mutation.isPending,
  };
};
```

- [ ] **Step 2: Lint**

Run: `npm run lint`
Expected: no new errors.

- [ ] **Step 3: Commit**

```bash
git add src/hooks/profile/useNicknameEdit.ts
git commit --no-verify -m "feat(profile): add useNicknameEdit hook with inline validation"
```

---

## Task 4: Presentational components

**Files:**
- Create: `src/components/profile/ProfileHeader.tsx`
- Create: `src/components/profile/ProfileAvatar.tsx`
- Create: `src/components/profile/StatCard.tsx`
- Create: `src/components/profile/NicknameField.tsx`
- Create: `src/components/profile/ProfileCard.tsx`

- [ ] **Step 1: Create `ProfileHeader.tsx`**

```tsx
"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GAME_PATH } from "@/lib/constants";
import { PROFILE_STRINGS } from "@/lib/constants/profile";

export const ProfileHeader: React.FC = React.memo(() => (
  <div className="flex items-center gap-4">
    <Link
      href={GAME_PATH}
      className="flex items-center justify-center bg-game-surface hover:bg-game-border border border-game-border hover:border-game-border-hover p-2.5 rounded-xl text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
    >
      <ArrowLeft className="h-4 w-4 text-primary" />
    </Link>
    <h1 className="text-2xl font-black text-white tracking-wide">
      {PROFILE_STRINGS.TITLE}
    </h1>
  </div>
));

ProfileHeader.displayName = "ProfileHeader";
```

- [ ] **Step 2: Create `ProfileAvatar.tsx`** (avatar circle + placeholder upload badge — non-interactive)

```tsx
import React from "react";
import { Upload } from "lucide-react";

interface ProfileAvatarProps {
  avatarUrl: string | null;
  nickname: string;
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = React.memo(
  ({ avatarUrl, nickname }) => (
    <div className="relative h-16 w-16 shrink-0">
      <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-primary text-2xl font-black text-white">
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt={nickname}
            className="h-full w-full object-cover"
          />
        ) : (
          nickname.charAt(0).toUpperCase()
        )}
      </div>
      <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-game-surface bg-game-border text-gray-300">
        <Upload className="h-3 w-3" />
      </span>
    </div>
  )
);

ProfileAvatar.displayName = "ProfileAvatar";
```

- [ ] **Step 3: Create `StatCard.tsx`**

```tsx
import React from "react";

interface StatCardProps {
  label: string;
  value: string;
}

export const StatCard: React.FC<StatCardProps> = React.memo(
  ({ label, value }) => (
    <div className="w-full bg-game-surface border border-game-border rounded-xl p-5 shadow-md">
      <span className="block text-[11px] font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      <span className="mt-1 block text-xl font-black text-white">{value}</span>
    </div>
  )
);

StatCard.displayName = "StatCard";
```

- [ ] **Step 4: Create `NicknameField.tsx`**

```tsx
"use client";

import React from "react";
import { Pencil } from "lucide-react";
import { useNicknameEdit } from "@/hooks/profile/useNicknameEdit";
import { PROFILE_STRINGS } from "@/lib/constants/profile";

interface NicknameFieldProps {
  nickname: string;
  email: string;
}

export const NicknameField: React.FC<NicknameFieldProps> = ({
  nickname,
  email,
}) => {
  const { isEditing, draft, error, start, change, cancel, save, isSaving } =
    useNicknameEdit(nickname);

  if (isEditing) {
    return (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <input
            value={draft}
            onChange={(e) => change(e.target.value)}
            autoFocus
            className="h-9 rounded-md border border-game-border bg-game-input px-3 text-sm font-semibold text-white focus:border-primary focus:outline-none"
          />
          <button
            onClick={save}
            disabled={isSaving}
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-70"
          >
            {PROFILE_STRINGS.SAVE}
          </button>
          <button
            onClick={cancel}
            className="rounded-md border border-game-border px-3 py-1.5 text-xs font-semibold text-gray-300 transition-colors hover:text-white"
          >
            {PROFILE_STRINGS.CANCEL}
          </button>
        </div>
        {error && <span className="text-xs text-error">{error}</span>}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center gap-2">
        <span className="text-lg font-black text-white">{nickname}</span>
        <button
          onClick={start}
          className="text-gray-400 transition-colors hover:text-white"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      </div>
      <span className="text-xs text-gray-400">{email}</span>
    </div>
  );
};
```

- [ ] **Step 5: Create `ProfileCard.tsx`**

```tsx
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
```

- [ ] **Step 6: Lint**

Run: `npm run lint`
Expected: no new errors.

- [ ] **Step 7: Commit**

```bash
git add src/components/profile/
git commit --no-verify -m "feat(profile): add profile card and presentational components"
```

---

## Task 5: Route page

**Files:**
- Create: `src/app/(main)/profile/page.tsx`

- [ ] **Step 1: Create the page**

```tsx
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
```

- [ ] **Step 2: Lint**

Run: `npm run lint`
Expected: no new errors.

- [ ] **Step 3: Commit**

```bash
git add "src/app/(main)/profile/page.tsx"
git commit --no-verify -m "feat(profile): add /profile route page"
```

---

## Task 6: Activate the Profile nav tab and guard the route

**Files:**
- Modify: `src/lib/constants/navigation.ts`
- Modify: `src/proxy.ts`

- [ ] **Step 1: Activate the Profile nav item in `src/lib/constants/navigation.ts`**

Replace the file with:

```ts
import { Home, Trophy, History, User } from "lucide-react";
import {
  GAME_PATH,
  HISTORY_PATH,
  PROGRESS_PATH,
  PROFILE_PATH,
} from "@/lib/constants/routes";
import type { NavItem } from "@/types/navigation";

export const NAV_ITEMS: NavItem[] = [
  { key: "game", label: "Game", icon: Home, path: GAME_PATH },
  { key: "progress", label: "Progress", icon: Trophy, path: PROGRESS_PATH },
  { key: "history", label: "History", icon: History, path: HISTORY_PATH },
  { key: "profile", label: "Profile", icon: User, path: PROFILE_PATH },
];
```

- [ ] **Step 2: Guard `/profile` in `src/proxy.ts`**

Update the `matcher` array:

```ts
export const config = {
  matcher: ["/game/:path*", "/history/:path*", "/progress/:path*", "/profile/:path*"],
};
```

- [ ] **Step 3: Lint**

Run: `npm run lint`
Expected: no new errors.

- [ ] **Step 4: Commit**

```bash
git add src/lib/constants/navigation.ts src/proxy.ts
git commit --no-verify -m "feat(profile): activate Profile nav tab and guard /profile route"
```

---

## Task 7: Build and browser verification

**Files:** none (verification only)

- [ ] **Step 1: Production build**

Run: `npm run build`
Expected: build succeeds with no type errors; `/profile` appears in the route list.

- [ ] **Step 2: Start dev server**

First free the ports (project memory), then start:

```bash
npm run dev
```

Expected: server on http://localhost:3000.

- [ ] **Step 3: Manual browser check at `/profile`**

Verify:
- Profile card renders with real nickname, email, balance, level, streak, XP bar.
- "Total XP" and "Member Since" tiles show real values (Member Since like "May 2026").
- Clicking the pencil enters edit mode; Save with a valid nickname (3–20, `[A-Za-z0-9_]`) updates and exits edit mode.
- Save with an invalid nickname (e.g. `ab` or `bad name!`) shows the inline error and does NOT call the API.
- Save with a duplicate nickname shows the server's 409 message inline.
- The avatar shows the placeholder upload icon (non-interactive).
- The Profile nav tab is active (not disabled) and navigates to `/profile`.
- Visiting `/profile` while logged out redirects to `/login`.

- [ ] **Step 4: No commit** (verification only). If issues found, fix in the relevant task's files, re-lint, and commit the fix.
