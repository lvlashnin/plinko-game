# Codebase Audit Report — Four Laws Violations

> Generated: 2026-05-27  
> Branch: feature/plinko-game  
> Scope: full `src/` tree, read-only, no code changes

---

## Law 1 — Separation of Concerns

| File | Violation | Severity |
|---|---|---|
| [x] `src/hooks/useBetPanel.ts` | Calls `apiClient` directly inside hook instead of `useMutation`; manually manages `isLoading`/`error` state — now uses `usePlaceBetMutation`; `isPending` from mutation | **High** |
| [x] `src/hooks/useBetPanel.ts` | Sets balance via `setBalance` (Zustand) after bet — should invalidate TanStack Query cache — now optimistic update on `USER_ME_KEY` + invalidation in `onSettled` | **High** |
| [x] `src/hooks/useGameBoard.ts` | Calls `apiClient` inside `useEffect` instead of `useQuery` for balance + config fetches — now uses `useQuery` via `useBalanceQuery` / `useGameConfigQuery` | **High** |
| [x] `src/hooks/useGameBoard.ts` | Stores `balance` and `config` in Zustand after fetch — server state must live in TanStack Query — now read from Query cache | **High** |
| [x] `src/hooks/usePlinkoCanvas.ts:315` | Calls `setBalance(ball.balanceAfter)` via Zustand when ball lands — removed; `usePlaceBetMutation.onSettled` already invalidates `USER_ME_KEY` | **High** |
| [x] `src/hooks/useAuthForm.ts:27–80` | Manual `isLoading`/`error` state + direct `apiClient` call — now uses `useMutation`; `isLoading` derived from `mutation.isPending`, `error` from `mutation.error` | **Medium** |
| [x] `src/lib/store/useGameStore.ts` | `balance` and `config` are server-origin data stored in Zustand (violates three-layer state arch) — removed from store | **High** |
| [x] `src/lib/store/useGameStore.ts` | `balls` array (per-frame animation state) stored in Zustand — removed from store (to be relocated to `useRef` in canvas task) | **High** |

---

## Law 2 — Zero Magic Code

### Credit safety violations (critical — BigInt contract breach)

| File | Line | Violation |
|---|---|---|
| [x] `src/hooks/useBetPanel.ts` | multiple | `parseFloat(betAmount)` and `parseFloat(formatCredits(currentBalance).replace(/,/g,""))` — eliminated; `adjustBetAmount` now uses `parseCredits` + BigInt arithmetic |
| [x] `src/components/history/HistoryItem.tsx` | multiple | `parseFloat(multStr)` → `Number(multStr)`; `parseFloat(bet.multiplier)` → `Number(bet.multiplier)` — multiplier is a display float, not a credit value |
| [x] `src/hooks/usePlinkoCanvas.ts:313–314` | 313, 314 | `parseFloat` → `Number()` with comment explaining multiplier is a float string, not a credit value |

### Inline palette colors (should be design tokens / constants)

| File | Hardcoded values |
|---|---|
| [x] `src/components/game/GameBoard.tsx` | All hex colors replaced with `bg-game-surface`, `border-game-border`, `bg-primary`, `text-primary`, `text-foreground`, `bg-game-bg` tokens |
| [x] `src/components/game/SettingsModal.tsx` | All hex colors replaced with `bg-game-surface`, `border-game-border`, `bg-primary`, `bg-game-input` tokens |
| [x] `src/components/history/HistoryHeader.tsx` | All hex colors replaced with `bg-game-surface`, `hover:bg-game-border`, `border-game-border`, `hover:border-game-border-hover`, `text-primary` |
| [x] `src/components/history/HistoryFilters.tsx` | All hex colors replaced with `bg-game-surface`, `border-game-border`, `text-primary`, `bg-game-bg`, `focus:border-primary` |
| [x] `src/components/history/HistoryItem.tsx` | All inline hex replaced with `text-error`, `text-mult-orange`, `text-mult-yellow`, `text-mult-green`, `bg-primary`, `bg-game-surface`, `border-game-border` |
| [x] `src/components/game/PlinkoCanvas.tsx:11` | `#1f2937` → `var(--color-grid-dot)` in radial-gradient |
| [x] `src/app/game/page.tsx:10` | `bg-[#0b0f19]` → `bg-game-bg` |

### Hardcoded UI strings (should be in `UI_STRINGS`)

| File | Strings |
|---|---|
| [x] `src/components/game/GameBoard.tsx` | `"Bet History"` → `UI_STRINGS.BET_HISTORY`, `"Logout"` → `UI_STRINGS.LOGOUT`, `href="/history"` → `href={HISTORY_PATH}` |
| [x] `src/components/game/SettingsModal.tsx` | `"Settings"` → `UI_STRINGS.SETTINGS`, `"Sound Effects"` → `UI_STRINGS.SOUND_EFFECTS`, `"Animations"` → `UI_STRINGS.ANIMATIONS`, `"1.0.0"` → `UI_STRINGS.VERSION`, `"Demo (Mock API)"` → `UI_STRINGS.DEMO_MODE` |
| [x] `src/components/history/HistoryHeader.tsx:19` | `"Back to Game"` → `UI_STRINGS.BACK_TO_GAME` |
| [x] `src/components/history/HistoryFilters.tsx` | All filter labels and option strings replaced with `UI_STRINGS.*` constants |

### Magic numbers

| File | Values |
|---|---|
| [x] `src/lib/store/useGameStore.ts` | `"10000000000"` (removed with `balance`), `"1.00"` → `INITIAL_BET_AMOUNT`, `10` → `RECENT_MULTIPLIERS_CAP` |
| [x] `src/hooks/useGameBoard.ts` | No query key constants used — now uses `USER_ME_KEY` / `GAME_CONFIG_KEY` from `query-keys.ts` |
| [x] `src/hooks/usePlinkoCanvas.ts:124–187` | All physics geometry literals extracted to named constants in `src/lib/constants/canvas.ts` |
| [x] `src/lib/api.ts:134` | Error template moved to `ERROR_MESSAGES.REQUEST_FAILED`; template uses `${ERROR_MESSAGES.REQUEST_FAILED} ${response.status}` |

---

## Law 3 — DRY

| File | Violation | Severity |
|---|---|---|
| [x] `src/components/history/HistoryItem.tsx` | `getRiskString` redefined locally — now imports from `src/lib/utils.ts`; `formatBetTime` moved to `src/lib/utils.ts` | **Medium** |

---

## Law 4 — Clean Architecture (file placement)

| File | Violation | Severity |
|---|---|---|
| [x] `src/lib/store/useGameStore.ts` | Types `GameMode`, `RiskLevel`, `GameConfig`, `RecentMultiplier`, `PlinkoBall` defined in store file — must live in `src/types/` | **High** |
| [x] `src/lib/constants.ts:1` | Imports `GameMode`, `RiskLevel` from `./store/useGameStore` — wrong-direction dependency; constants must not depend on store | **High** |
| [x] `src/components/history/HistoryItem.tsx` | `formatBetTime` utility defined inside component file — moved to `src/lib/utils.ts` | **Low** |

---

## Performance violations (CLAUDE.md rule)

| File | Violation | Severity |
|---|---|---|
| [x] `src/components/game/SettingsModal.tsx` | `useGameStore()` with no selector — now uses `useShallow` with explicit field list | **Medium** |

---

## Summary by severity

| Severity | Count | Resolved | Remaining |
|---|---|---|---|
| **Critical** | 2 | 2 | 0 |
| **High** | 9 | 9 | 0 |
| **Medium** | 12 | 12 | 0 |
| **Low** | 4 | 4 | 0 |

**All audit items resolved as of Prompt 7.**

---

---

## Post-Prompt-7 finding (Prompt 8)

| File | Violation | Severity |
|---|---|---|
| [x] `src/hooks/useHistory.ts` | `apiClient` called directly in `useEffect` (not inside `queryFn`); manual `isLoading`/`error` state; no `useQuery` — deleted and replaced by `src/hooks/history/useHistoryQuery.ts` using `useInfiniteQuery` | **High** |

---

## Clean files (no violations)

- `src/app/page.tsx`
- `src/app/login/page.tsx`
- `src/app/register/page.tsx`
- `src/app/game/page.tsx`
- `src/components/ui/Button.tsx`
- `src/components/ui/Input.tsx`
- `src/types/bet.ts`
- `src/types/auth.ts`
- `src/lib/api.ts`
- `src/lib/utils.ts`
- `src/lib/query-client.ts`
- `src/lib/store/useStatusStore.ts`
- `src/app/providers.tsx`
- `src/app/error.tsx`
- `src/components/game/GameBoard.tsx`
- `src/components/game/SettingsModal.tsx`
- `src/components/game/PlinkoCanvas.tsx`
- `src/components/history/HistoryHeader.tsx`
- `src/components/history/HistoryFilters.tsx`
- `src/components/history/HistoryItem.tsx`
- `src/hooks/history/useHistoryQuery.ts`
- `src/hooks/history/useHistoryFilters.ts`
- `src/app/history/page.tsx`
