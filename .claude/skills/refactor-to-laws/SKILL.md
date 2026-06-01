---
name: refactor-to-laws
description: Diagnostic audit of an existing file against the Four Laws and the Pre-Save Checklist from CLAUDE.md. Use when the user asks to "review this file", "check if it follows the rules", "refactor X to match the architecture", or when an existing file needs to be brought into compliance. Produces a numbered list of violations with file references and concrete fixes, not vague suggestions. Runs the audit in a strict order so the most architectural violations are addressed first.
---

# refactor-to-laws

A structured audit. Run the checks in order — fixing a Law 4 placement violation often makes Law 1 violations easier to see.

## Audit Order

```
Pass 1 — Law 4: File Placement     (is this file even in the right folder?)
Pass 2 — Law 1: Separation         (is the right kind of code in this file?)
Pass 3 — Law 2: Zero Magic         (any literal that should be a constant?)
Pass 4 — Law 3: DRY                (any logic duplicated from elsewhere?)
Pass 5 — Convention checks         (credits, casing, server/client boundary)
```

## Pass 1 — Law 4 (Placement)

For the file under audit, identify its primary purpose, then check it's in the correct directory:

| If the file primarily… | It must live in |
|---|---|
| Renders JSX (component) | `src/components/<domain>/` |
| Defines a route | `src/app/<route>/page.tsx` |
| Calls `useQuery` / `useMutation` | `src/hooks/<domain>/` |
| Reads/writes Zustand | `src/hooks/<domain>/` (store defined in `src/lib/store/`) |
| Transforms data with pure functions | `src/lib/utils.ts` |
| Declares constants | `src/lib/constants/<domain>.ts` |
| Declares types | `src/types/<domain>.ts` |

**Mixed files are violations.** A component file containing a type declaration is wrong even if everything else is fine. Move the type to `src/types/` first; many subsequent issues vanish on their own.

## Pass 2 — Law 1 (Separation)

Scan a component file for any of:

| Anti-pattern | Fix |
|---|---|
| `useEffect` doing a fetch | Move to a query hook |
| `useState` holding server data | Replace with `useQuery` in a hook |
| `apiClient` or `fetch` direct call | Move into `queryFn` / `mutationFn` inside a hook |
| Validation / business rule (`if (bet > balance)…`) | Extract to a hook |
| Data transformation (`BigInt(x) / 1_000_000n`) | Replace with `formatCredits` / `parseCredits` |
| `useGameStore()` (no selector) | Add a narrow selector |

Scan a hook file for any of:

| Anti-pattern | Fix |
|---|---|
| Returns JSX | Move JSX to a component |
| Imports from `src/components/` | Inverted dependency — refactor |
| Returns `{ data, isLoading, error }` from a query | Return clean domain data; loading/error go via global status store + Error Boundary |

## Pass 3 — Law 2 (Magic Code)

Run through the file. Flag every:

- Numeric literal that isn't `0`, `1`, or a CSS layout unit
- String literal used as: API path, query key, error message, label, storage key
- Inline hex color or `rgba(...)` value for a palette color
- Tailwind `[#xxxxxx]` arbitrary color value for a palette color
- Conditional class string (`risk === 'low' ? 'bg-...' : ...`) — should be a `Record<>` map in constants

For each, identify the target file in `src/lib/constants/`:

| Domain | File |
|---|---|
| Game mechanics, bet/risk/payout | `src/lib/constants/game.ts` |
| Canvas / physics | `src/lib/constants/canvas.ts` |
| API endpoints | `src/lib/constants/api.ts` (or `<domain>.ts`) |
| Query keys | `src/lib/constants/query-keys.ts` |
| Error messages | `src/lib/constants/errors.ts` |
| UI class maps | `src/lib/constants/<component-name>.ts` |

## Pass 4 — Law 3 (DRY)

For each function or block of logic in the file, search the codebase:

- Does `formatCredits` / `parseCredits` already cover this credit transformation?
- Does `cn` already cover this conditional className?
- Does `apiClient` already cover this fetch+headers+401-refresh logic?
- Is this validation already implemented in another hook? (`useBetValidation`, etc.)

**Counter-check:** are you about to merge two pieces of code that *look* similar but model different concepts? If so, leave them separate. Only extract real duplication.

## Pass 5 — Convention Checks

| Check | Rule |
|---|---|
| `parseFloat` / `Number()` on a credit string? | Replace with BigInt / `parseCredits` (see `credit-math` skill) |
| Uppercase risk value in Zustand or component state? | Store lowercase, convert at mutation boundary |
| `'use client'` on a file that doesn't need it? | Remove — let it be a server component |
| Missing `'use client'` on a file that uses hooks? | Add it |
| `requestAnimationFrame` outside `useCanvasLoop`? | Consolidate (see `canvas-physics` skill) |
| Per-frame state in Zustand? | Move to `useRef` |
| `useEffect` without cleanup for subscription/timer/rAF? | Add cleanup return |
| Mutation without query invalidation? | Add `queryClient.invalidateQueries` in `onSuccess` |

## Output Format

When reporting findings, use this structure so the user can act on them:

```
File: src/components/game/BetPanel.tsx

Violations:
1. [Law 1] Lines 12–18 — useEffect fetches balance directly.
   Fix: Move to src/hooks/game/useBalanceQuery.ts using useQuery.

2. [Law 2] Line 24 — `setTimeout(runAutoBet, 350)`.
   Fix: Declare AUTO_BET_INTERVAL_MS in src/lib/constants/game.ts.

3. [Convention] Line 37 — `parseFloat(balance) < parseFloat(bet)`.
   Fix: Use parseCredits and BigInt comparison (see credit-math skill).

4. [Law 3] Lines 42–48 — credit formatting duplicates formatCredits from src/lib/utils.ts.
   Fix: Import formatCredits and replace inline implementation.
```

Always give the file path, line range, the violated law, and the concrete fix — never vague advice like "consider refactoring".

## When to Refactor in Place vs Rewrite

| Situation | Action |
|---|---|
| 1–3 violations, file is in right place | Patch in place |
| 4+ violations OR file is in wrong directory | Rewrite: create new file in correct location, port content piece by piece, delete the old one |
| File mixes two domains | Split into two files, one per domain, then audit each separately |

## Self-Check After Refactoring

Run the original Pre-Save Checklist from CLAUDE.md against the refactored file:

- [ ] No server data in components
- [ ] No magic literals
- [ ] DRY without over-abstraction
- [ ] Correct location
- [ ] Correct state layer (Query / Zustand / ref)
- [ ] `'use client'` only when needed
- [ ] Credit safety (no `parseFloat` / `Number()`)

If any item fails, the refactor isn't done.
