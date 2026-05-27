# Promt 7 — Theme tokens, UI strings, leftover cleanups

**Recommended model:** Sonnet 4.6
**Run order:** 7 of 7 — final task.
**Build expectation:** Should pass. After this, re-run the full audit — expect zero or near-zero violations.

---

Read CLAUDE.md and the SKILL.md files under .claude/skills/ that match this task (at minimum: refactor-to-laws; load others — credit-math, tanstack-query, zustand-store, create-hook, tailwind-styling — as the task demands).

Strict scope: refactor ONLY the files listed below. Do not touch other files except (a) to update import paths that BREAK because of moves you make in this task, or (b) to create new files that this task explicitly requires.

If you find an out-of-scope issue during refactoring, do NOT silently fix it. Append it to a section "Out of scope — found during refactor" at the END of your chat response so it can be tracked.

After the refactor:
1. List every file you created / modified / deleted with one line of justification.
2. Run `npm run build` and report the result.
3. Update .claude/audit-report.md — mark the addressed items with [x].

Stop after this task. Do not proceed to other audit items.

---

## TASK

Eliminate inline palette colors and hardcoded UI strings across the component layer. Resolve the remaining low/medium-severity items from the audit.

## PRECONDITION

Promts 1–6 are complete.

---

## PART A — Palette tokens (`tailwind-styling` skill)

1. **Inventory every distinct hex color** used in inline Tailwind arbitrary values across these files:
   - `src/components/game/GameBoard.tsx`
   - `src/components/game/SettingsModal.tsx`
   - `src/components/game/PlinkoCanvas.tsx`
   - `src/components/history/HistoryHeader.tsx`
   - `src/components/history/HistoryFilters.tsx`
   - `src/components/history/HistoryItem.tsx`
   - `src/app/game/page.tsx`

2. **Register each recurring palette color** in `src/app/globals.css` under `@theme` as a `--color-*` token. Suggested names (verify against actual usage):
   - `--color-surface` (the `#111928` / `#182030` darks)
   - `--color-surface-elevated` (`#1f2a37` / `#2a3547` borders)
   - `--color-emerald` (`#10b981`)
   - `--color-text-primary` (`#f9fafb`)
   - `--color-background` (`#0b0f19`)
   - `--color-grid-dot` (`#1f2937`)
   - `--color-input-bg` (`#222d42`)

   If two near-identical hexes exist (e.g. `#111928` and `#182030`), choose ONE and unify — do not register both.

3. **Replace every `bg-[#...]` / `text-[#...]` / `border-[#...]`** arbitrary value with the token (`bg-surface`, `text-emerald`, etc.).

---

## PART B — UI string constants

1. **In `src/lib/constants/ui-strings.ts`** (create if missing), add a `UI_STRINGS` object with keys for each hardcoded string from the audit:
   - `"Bet History"`, `"Logout"`, `"Settings"`, `"Sound Effects"`, `"Animations"`, `"Version: 1.0.0"`, `"Mode: Demo (Mock API)"`, `"Back to Game"`, `"Risk Level"`, `"Rows / Pins"`, `"All Risks"`, `"Low Risk"`, `"Medium Risk"`, `"High Risk"`, etc.

   Group keys by component scope where it improves readability.

2. **In `src/lib/constants/routes.ts`** (create if missing):
   ```ts
   export const HISTORY_PATH = '/history';
   export const GAME_PATH = '/game';
   ```
   Plus any other route literals found.

3. **Replace string literals in components** with constant references.

---

## PART C — Remaining cleanups

1. **`src/components/history/HistoryItem.tsx`:**
   - DELETE the local `getRiskString` — import the existing one from `src/lib/utils.ts`.
   - MOVE the local `formatBetTime` to `src/lib/utils.ts` and import it.

2. **`src/components/game/SettingsModal.tsx`:**
   - Replace `useGameStore()` (no selector) with narrow per-field selectors or `useShallow` for combined reads. See the `zustand-store` skill.

3. **`src/lib/api.ts` line 134:**
   - Move the error template to `src/lib/constants/errors.ts` as `ERROR_MESSAGES` (or extend the existing constant). Reference it via template construction in `api.ts`.

---

## CONSTRAINTS

- No inline hex colors anywhere after this task.
- No string literal labels in JSX after this task.
- One-off layout values (`w-[340px]`, `grid-cols-[1fr_auto]`) are still allowed.
- Test by `npm run build` AND visual smoke test (start dev server, click through Game → History → Settings).
