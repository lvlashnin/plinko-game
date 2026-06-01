# Refactor Prompts — Run Order

Семь промтов под аудит из `.claude/audit-report.md`. Запускай **строго по порядку** — каждый зависит от предыдущих.

## Sequence

| # | File | Model | Build status after |
|---|---|---|---|
| 1 | `01-types-and-cycle.md` | Sonnet 4.6 | ✅ passes |
| 2 | `02-store-cleanup.md` | Sonnet 4.6 | ❌ FAILS intentionally — fields removed, consumers still reference them |
| 3 | `03-game-board-hook.md` | Sonnet 4.6 | ⚠️ partial — some consumers still broken |
| 4 | `04-bet-panel-hook.md` | **Opus 4.7** | ⚠️ partial — usePlinkoCanvas still references removed setBalance |
| 5 | `05-plinko-canvas-hook.md` | Sonnet 4.6 | ✅ passes |
| 6 | `06-auth-form-hook.md` | Sonnet 4.6 | ✅ passes |
| 7 | `07-theme-strings-cleanup.md` | Sonnet 4.6 | ✅ passes |

## Why Opus on promt 4

`useBetPanel` involves optimistic balance updates with rollback on error — the 4-step contract from the `tanstack-query` skill (`cancelQueries` → snapshot → `setQueryData` → rollback). It's the easiest place to introduce a subtle bug. Opus is worth it once.

## How to run each

1. Open the prompt file.
2. Copy the entire content.
3. Paste into Claude Code as a new turn.
4. Wait for completion. Verify:
   - Files listed in the response match what changed.
   - `npm run build` output matches the expected status above.
   - `.claude/audit-report.md` has new `[x]` marks.
5. Commit before moving to the next prompt:
   ```bash
   git add -A
   git commit -m "refactor: <short summary of prompt N>"
   ```

## After all 7 are done

Re-run the original audit prompt (the one that produced `audit-report.md`). The new report should be empty or contain only `Skill Gaps`. If real violations remain, repeat the cycle.

## If a prompt produces a broken result

Don't proceed. Revert (`git reset --hard HEAD`) and either:
- Re-run with a more capable model
- Add clarification at the top of the prompt and re-run
- Tighten the skill the prompt relies on, then re-run

Each prompt is an isolated transaction — that's the whole point of splitting them this way.
