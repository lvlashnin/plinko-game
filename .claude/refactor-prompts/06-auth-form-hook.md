# Promt 6 — Auth form hook → useMutation

**Recommended model:** Sonnet 4.6
**Run order:** 6 of 7 — after Promt 5.
**Build expectation:** Should pass.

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

Rewrite `src/hooks/useAuthForm.ts` to use `useMutation`.

## CURRENT VIOLATIONS (lines 27–80)

- Manual `isLoading` / `error` state
- Direct `apiClient` call inside the hook body

## REQUIRED CHANGES

1. **Move `src/hooks/useAuthForm.ts` to `src/hooks/auth/useAuthForm.ts`.**

2. **Wrap the auth API call** (login or register, depending on what the hook does) in `useMutation`. Use the `create-hook` skill's mutation template.

3. **Remove manual `isLoading` / `error` state.** The global `useStatusStore` + Error Boundary already track these via the QueryCache / MutationCache wiring in `src/lib/query-client.ts`.

4. **Expose only what the consuming form needs:** `{ submit, isPending }` and any form-specific helpers (field validation, etc.).

5. **On successful auth, invalidate `USER_ME_KEY`** so the balance refetches under the new identity.

6. **Update importers** of the old path.

## CONSTRAINTS

- No manual state for what `useMutation` already exposes.
- The auth endpoint and any error message strings go into `src/lib/constants/api.ts` (or `auth.ts`) — never inline.
