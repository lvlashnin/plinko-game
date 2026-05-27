# Promt 5 — Plinko canvas hook cleanup

**Recommended model:** Sonnet 4.6
**Run order:** 5 of 7 — after Promt 4.
**Build expectation:** Should pass after this task. The whole game pipeline is now refactored.

---

Read CLAUDE.md and the SKILL.md files under .claude/skills/ that match this task (at minimum: refactor-to-laws; load others — credit-math, tanstack-query, zustand-store, create-hook, tailwind-styling, canvas-physics — as the task demands).

Strict scope: refactor ONLY the files listed below. Do not touch other files except (a) to update import paths that BREAK because of moves you make in this task, or (b) to create new files that this task explicitly requires.

If you find an out-of-scope issue during refactoring, do NOT silently fix it. Append it to a section "Out of scope — found during refactor" at the END of your chat response so it can be tracked.

After the refactor:
1. List every file you created / modified / deleted with one line of justification.
2. Run `npm run build` and report the result.
3. Update .claude/audit-report.md — mark the addressed items with [x].

Stop after this task. Do not proceed to other audit items.

---

## TASK

Refactor `src/hooks/usePlinkoCanvas.ts` to remove server-state writes, `parseFloat` on credits, and extract physics magic numbers.

## PRECONDITION

Promts 1–4 are complete.

## CURRENT VIOLATIONS

- **Line 313:** `getBucketColor(parseFloat(ball.multiplier))` — `parseFloat` on credit-ish value
- **Line 314:** `soundManager.playBucketSound(parseFloat(ball.multiplier))`
- **Line 315:** `setBalance(ball.balanceAfter)` — writing server state to Zustand
- **Lines 124–187:** inline physics constants (`startY=40`, `endY=510`, `640`, `8.6`, `10`, `12`, `22`, `4`, `565`, `25`, `15`)

## REQUIRED CHANGES

1. **Create `src/lib/constants/canvas.ts`** with named physics constants. Names should reflect MEANING, not values:
   - `PEG_GRID_START_Y`, `PEG_GRID_END_Y`, `CANVAS_WIDTH`, `BALL_RADIUS`, `PEG_RADIUS`, `PEG_SPACING`, `BUCKET_ROW_Y`, etc.

   Inspect lines 124–187 and name each magic number by the geometric concept it represents.

2. **Move `src/hooks/usePlinkoCanvas.ts` to `src/hooks/game/usePlinkoCanvas.ts`.**

3. **Multiplier handling:** the multiplier value comes from the API as basis points (integer) per the `credit-math` skill. If currently stored as a float-string, treat it as a number. Replace `parseFloat` with proper handling:
   - If `multiplier` is already number type, drop `parseFloat`.
   - If `multiplier` is string, use `Number()` ONLY if it represents a basis-points integer (NOT a credit value). Comment why this is safe.
   - **If you can't tell from the type, ASK before guessing.**

4. **Remove the `setBalance` call on line 315 entirely.** After a ball lands, the correct path is: the bet mutation's `onSettled` (in `usePlaceBetMutation`) already invalidated `USER_ME_KEY`, so the balance is refetched. If the ball-landed event needs to trigger something, dispatch via the local ref state, not via Zustand.

5. **Verify that this hook is the ONLY place in the repo calling `requestAnimationFrame`** (`canvas-physics` skill rule).

## CONSTRAINTS

- Ball positions and per-frame state stay in `useRef`.
- No new Zustand writes — the hook should only READ from Zustand (`risk`, `rows`, `mode`) via narrow selectors.
