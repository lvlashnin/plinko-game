# Promt 3 — Game board hook → TanStack Query

**Recommended model:** Sonnet 4.6
**Run order:** 3 of 7 — after Promt 2.
**Build expectation:** This task restores SOME of the call sites broken by Promt 2. Full build success comes after Promts 4 and 5.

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

Rewrite `src/hooks/useGameBoard.ts` to use TanStack Query for balance and config.

## PRECONDITION

Promts 1 and 2 are complete. The store no longer has `balance` or `config`.

## CURRENT VIOLATIONS

- Calls `apiClient` directly inside `useEffect` for balance + config fetches
- Stores results in Zustand via `setBalance` / `setConfig`

## REQUIRED CHANGES

1. **In `src/lib/constants/query-keys.ts`, add:**
   ```ts
   export const USER_ME_KEY = ['user', 'me'] as const;
   export const GAME_CONFIG_KEY = ['game', 'config'] as const;
   ```

2. **In `src/lib/constants/game.ts` (or `api.ts`), add endpoint constants** if not yet present:
   - `USER_ME_ENDPOINT`
   - `GAME_CONFIG_ENDPOINT`

3. **Create separate query hooks** following the `create-hook` skill:
   - `src/hooks/game/useBalanceQuery.ts` → `useQuery` on `USER_ME_KEY`
   - `src/hooks/game/useGameConfigQuery.ts` → `useQuery` on `GAME_CONFIG_KEY` with `staleTime: Infinity` (config rarely changes)

   Each hook returns clean domain data, NOT `{ data, isLoading, error }`.

4. **Replace `src/hooks/useGameBoard.ts`:**
   - Move to `src/hooks/game/useGameBoard.ts` (proper domain folder per CLAUDE.md).
   - Becomes an orchestration hook that composes `useBalanceQuery` + `useGameConfigQuery` and returns `{ balance, config }`.
   - Remove all `useEffect` / `apiClient` / `setBalance` / `setConfig` calls.

5. **Update every importer** of the old `useGameBoard` path. Imports change from `'@/hooks/useGameBoard'` to `'@/hooks/game/useGameBoard'`.

## CONSTRAINTS

- Use `throwOnError: true` so errors propagate to the Error Boundary.
- Do NOT return loading state from the hooks; the global `useStatusStore` handles it.
