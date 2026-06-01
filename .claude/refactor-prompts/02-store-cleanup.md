# Promt 2 — Game store cleanup

**Recommended model:** Sonnet 4.6
**Run order:** 2 of 7 — after Promt 1 completes.
**Build expectation:** `npm run build` WILL FAIL after this task. That is expected — consumers reference removed fields and will be fixed in Promts 3–5.

---

Read CLAUDE.md and the SKILL.md files under .claude/skills/ that match this task (at minimum: refactor-to-laws; load others — credit-math, tanstack-query, zustand-store, create-hook, tailwind-styling — as the task demands).

Strict scope: refactor ONLY the files listed below. Do not touch other files except (a) to update import paths that BREAK because of moves you make in this task, or (b) to create new files that this task explicitly requires.

If you find an out-of-scope issue during refactoring, do NOT silently fix it. Append it to a section "Out of scope — found during refactor" at the END of your chat response so it can be tracked.

After the refactor:
1. List every file you created / modified / deleted with one line of justification.
2. Run `npm run build`. Build IS expected to fail in this task — document every failing call site (file + line + which removed field is referenced) so the next tasks can fix them.
3. Update .claude/audit-report.md — mark the addressed items with [x].

Stop after this task. Do not proceed to other audit items.

---

## TASK

Refactor `src/lib/store/useGameStore.ts` so it holds ONLY client UI state.

## PRECONDITION

Promt 1 (types extraction) is complete. Types are imported from `@/types/game`.

## CURRENT VIOLATIONS (from audit)

- `balance` field — server-origin data in Zustand (must move to TanStack Query)
- `config` field — server-origin data in Zustand (must move to TanStack Query)
- `balls` array — per-frame animation state (must move to `useRef` inside canvas hook)
- Magic literals: `"10000000000"` (initial balance), `"1.00"` (initial bet), `10` (recent multiplier slice cap)

## REQUIRED CHANGES

1. **Remove from the store:**
   - `balance` (and its setter `setBalance`)
   - `config` (and its setter `setConfig`)
   - `balls` (and any setter / mutation)

2. **Add the recentMultipliers cap as a constant:**
   - In `src/lib/constants/game.ts` (create if missing):
     ```ts
     export const RECENT_MULTIPLIERS_CAP = 10;
     ```
   - In the store, reference the constant where the slice happens.

3. **Move the initial bet default:**
   - In `src/lib/constants/game.ts`:
     ```ts
     export const INITIAL_BET_AMOUNT = "1.00";
     ```
   - Reference it in the store's initial state.

4. **The store after refactoring should contain ONLY:**
   - UI-controlled fields: `risk`, `rows`, `betAmount`, `mode`, `recentMultipliers`, any modal/toggle flags, etc.
   - Their simple setters (no logic inside setters).
   - `reset()` that restores initial values.

## CRITICAL

Do NOT yet update the consumers (`useBetPanel`, `useGameBoard`, `usePlinkoCanvas`, components) — that's the next tasks. They WILL break temporarily. Just remove the fields cleanly from the store.

After this task, expect `npm run build` to FAIL because consumers reference removed fields. That's expected — document the failing call sites in your output so the next tasks can fix them.
