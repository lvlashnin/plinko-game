# Promt 4 — Bet panel hook → optimistic mutation

**Recommended model:** Opus 4.7 (optimistic updates are subtle — Opus pays off here)
**Run order:** 4 of 7 — after Promt 3.
**Build expectation:** Should pass after this task, unless usePlinkoCanvas still references removed store fields (handled in Promt 5).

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

Rewrite `src/hooks/useBetPanel.ts` to use `useMutation` with an optimistic balance update, and eliminate every `parseFloat` on credit values.

## PRECONDITION

Promts 1–3 are complete. Balance lives in TanStack Query under `USER_ME_KEY`.

## CURRENT VIOLATIONS (critical)

- `parseFloat(betAmount)` — destroys BigInt precision
- `parseFloat(formatCredits(currentBalance).replace(/,/g,""))` — double-destructive
- `apiClient` called directly in the hook
- Manual `isLoading` / `error` state
- `setBalance` called after successful bet instead of invalidating Query

## REQUIRED CHANGES

1. **Validation:**
   - Create or update `src/hooks/game/useBetValidation.ts` that takes the raw bet string + raw balance string and returns an error message key or `null`.
   - All comparisons use BigInt arithmetic via `parseCredits` — NO `parseFloat`, NO `Number()`. See the `credit-math` skill.

2. **Mutation hook:**
   - Create `src/hooks/game/usePlaceBetMutation.ts` following the optimistic update pattern from the `tanstack-query` skill (4-step contract: `cancelQueries` → snapshot → `setQueryData` → rollback in `onError`).
   - Optimistically subtract the bet from balance in `USER_ME_KEY`.
   - `onError`: restore the previous balance from the snapshot.
   - `onSettled`: invalidate `USER_ME_KEY` and `BETS_HISTORY_KEY` (add `BETS_HISTORY_KEY` to `query-keys.ts` if missing).

3. **Move `src/hooks/useBetPanel.ts` to `src/hooks/game/useBetPanel.ts`.**
   It becomes a thin orchestrator: composes `useBalanceQuery` + `useBetValidation` + `usePlaceBetMutation` and exposes `{ submit, isPending, validationError }`.

4. **Update every importer** of the old path.

## CONSTRAINTS

- Zero `parseFloat`, zero `Number()`, zero arithmetic on credit strings.
- All credit math through `parseCredits` / `formatCredits` / BigInt arithmetic.
- The mutation is the ONLY place that calls `apiClient` for placing a bet.
- After mutation success, do NOT manually update the store — the cache invalidation triggers refetch.

This is a high-risk refactor (optimistic updates are subtle). Verify by:
- Reading the optimistic-update section of the `tanstack-query` skill before writing.
- Confirming the four steps are all present.
- Confirming rollback context typing is correct.
