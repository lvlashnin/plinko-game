# Profile Page — Design

Date: 2026-05-28
Branch: feature/plinko-game

## Goal

Implement the player Profile page: a profile card (avatar, nickname, email,
level + streak, XP progress, balance), two stat tiles (Total XP, Member Since),
and inline nickname editing. Avatar upload is a **placeholder only** for now
(decorative upload icon, no modal, no real upload).

## Endpoints

| Endpoint | Use | Hook |
|---|---|---|
| `GET /api/v1/profile/me` | nickname, email, avatarUrl, balance, progression | `useProfileQuery` |
| `GET /api/v1/users/me` | `createdAt` → "Member Since" (reuses `USER_ME_KEY`, already cached by balance) | `useProfileQuery` |
| `PATCH /api/v1/profile/me` | nickname change (400/409 shown inline) | `useNicknameEdit` |

`POST /api/v1/profile/avatar` is **out of scope** for this iteration.

## Out of scope

- Real avatar upload (no `useAvatarUpload`, no `AvatarUploadModal`, no
  `PROFILE_AVATAR_ENDPOINT` integration). The avatar badge is a static,
  non-interactive upload-icon placeholder reserving the spot for later work.

## Error handling

- **Reads**: `useProfileQuery` uses `throwOnError: true` — loading/read errors
  flow through the existing global mechanisms (status store + error boundary),
  consistent with the progression feature.
- **Nickname**: client-side validation first (3–20 chars, `^[A-Za-z0-9_]+$`);
  if valid, PATCH. `400`/`409` surface as an **inline error string under the
  field** — the documented "rare inline error" exception in CLAUDE.md. The
  nickname mutation is therefore NOT `throwOnError`. On success: invalidate
  `PROFILE_KEY` and exit edit mode.

## Files (canonical generation order)

### types — `src/types/profile.ts`
- `ProfileProgression` — `{ level, xp, xpForCurrentLevel, xpForNextLevel, xpIntoCurrentLevel, dailyStreak }`
- `ProfileResponse` — `{ balance, progression: ProfileProgression, id, email, nickname, avatarUrl: string | null }`
- `UpdateNicknamePayload` — `{ nickname: string }`

### constants
- `src/lib/constants.ts` → `PROFILE_ME_ENDPOINT = "/api/v1/profile/me"`
- `src/lib/constants/routes.ts` → `PROFILE_PATH = "/profile"`
- `src/lib/constants/query-keys.ts` → `PROFILE_KEY = ["profile", "me"] as const`
- `src/lib/constants/profile.ts`:
  - `PROFILE_STRINGS` — Profile, Save, Cancel, Balance, Total XP, Member Since,
    Level, Progress, edit/error labels, etc.
  - `NICKNAME_MIN_LENGTH = 3`, `NICKNAME_MAX_LENGTH = 20`,
    `NICKNAME_PATTERN = /^[A-Za-z0-9_]+$/`

### hooks — `src/hooks/profile/`
- `useProfileQuery.ts` — `useQuery(PROFILE_KEY)` + `useQuery(USER_ME_KEY)` for
  `createdAt`. Returns flat data:
  `{ nickname, email, avatarUrl, balance, level, xpInto, xpSpan, xpRemaining, dailyStreak, totalXp, memberSince }`.
  XP math mirrors `useProgressionQuery` (`xpInto`, `xpSpan`, `xpRemaining`).
  `memberSince` derived from `createdAt` (month + year).
- `useNicknameEdit.ts` — UI state (`isEditing`, `draft`) + client validation +
  `useMutation` PATCH wrapper. Returns
  `{ isEditing, draft, error, start, change, cancel, save, isSaving }`.

### components — `src/components/profile/`
- `ProfileHeader.tsx` — "← Profile" (pattern from `ProgressionHeader`, no logout button).
- `ProfileAvatar.tsx` — avatar circle (image or initial) + static upload-icon badge (placeholder).
- `NicknameField.tsx` — view mode (text + edit pencil) / edit mode (input + Save/Cancel + inline error).
- `ProfileCard.tsx` — composes avatar, nickname, email, level badge + streak, XP progress bar, balance.
- `StatCard.tsx` — generic tile (`label`, `value`); used for Total XP and Member Since.

### route — `src/app/(main)/profile/page.tsx`
- `"use client"`. Composes `ProfileHeader`, `ProfileCard`, two `StatCard`s.
  No modal state (avatar upload is a placeholder).

### nav / middleware
- `src/lib/constants/navigation.ts` — `profile` item: remove `disabled`, add `path: PROFILE_PATH`.
- `src/proxy.ts` — add `/profile/:path*` to the matcher.

## Reuse / DRY notes

- `formatCredits` for balance display; `getProgressPercent` for the XP bar.
- `USER_ME_KEY` query is shared with the existing balance query — no duplicate fetch.
- Back-button styling reused from `ProgressionHeader` (kept as a separate
  component because Profile's header has no logout button; rule-of-three not yet
  met for a shared `PageHeader`).

## Verification

- Manual: run dev server, open `/profile`, confirm card renders with real data,
  edit nickname (valid + invalid + duplicate → inline error), confirm nav tab
  active and middleware guard redirects unauthenticated users.
