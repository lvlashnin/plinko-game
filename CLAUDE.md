 # CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

---

## Commands

```bash
npm run dev      # start dev server → http://localhost:3000
npm run build    # production build
npm run start    # serve production build
npm run lint     # ESLint
```

No test suite exists yet. Critical pure logic (credit math, payout calculation, physics resolution) is the first candidate when tests are introduced.

---

## Stack Snapshot

- **Next.js 16** (App Router, React Server Components by default)
- **React 19**
- **Tailwind CSS 4** (CSS-first config via `@theme` in `globals.css`)
- **Zustand 5** — client UI state only
- **TanStack Query 5** — all server state, fetching, caching, mutations
- **Web Audio API** — singleton in `src/lib/sound.ts`

---

## Canonical Folder Structure

Every file you create or edit must live in exactly one of these locations. If a location does not exist for your file type, create it — never improvise an alternative path.

```
src/
  app/                       # Next.js routes ONLY — zero business logic
  components/
    game/                    # game-specific, purely presentational
    history/                 # history-specific, purely presentational
    ui/                      # shared primitives (Button, Input, …)
  hooks/
    game/                    # game-domain hooks
    history/                 # history-domain hooks
    ui/                      # generic UI hooks (useDisclosure, useMediaQuery)
  lib/
    api.ts                   # apiClient fetch wrapper + token lifecycle
    query-client.ts          # TanStack QueryClient instance + defaults
    utils.ts                 # pure, stateless utility functions
    sound.ts                 # Web Audio singleton
    store/                   # Zustand stores (one file per domain)
    constants/               # ALL constants — one file per domain
  types/                     # TypeScript interfaces/types ONLY
  proxy.ts                   # Next.js middleware guard
```

---

## State Architecture

There are **three** distinct state layers. Putting state in the wrong layer is a Law 4 violation.

| Layer | What lives here | Where |
|---|---|---|
| **Server state** | Anything fetched from the API: balance, history, bet results, user profile | TanStack Query |
| **Client UI state** | Modal open/closed, selected risk, current bet amount input, auto-bet toggle | Zustand store |
| **Ephemeral / per-frame** | Ball positions during physics simulation, animation frame counters | `useRef` inside the canvas hook — never Zustand, never Query |

**Hard rules:**
- Never cache server data in Zustand. If it came from the API, it lives in Query.
- Never put high-frequency mutating values (positions, velocities) in Zustand — every set triggers subscribers.
- Server-state mutations (placing a bet, refreshing balance) go through `useMutation` and invalidate the relevant query keys.

---

## Server vs Client Components

Default is **server component**. `"use client"` is added only when the file uses one or more of:
- React hooks (`useState`, `useEffect`, custom hooks)
- Event handlers (`onClick`, `onChange`, …)
- Browser-only APIs (`window`, `document`, `localStorage`, Web Audio, Canvas)
- Zustand or TanStack Query

If a component doesn't need any of the above, it stays a server component. Push the `"use client"` boundary as deep as possible — wrap only the interactive leaf, not the whole page.

---

## The Four Laws

Violating any Law is a hard blocker. There are no exceptions and no "it's just a quick fix" overrides.

---

### Law 1 — Strict Separation of Concerns

**Rule:** UI components are dumb. They render props and call callbacks. They do not own server state, fetch data, transform values, or contain conditional logic beyond rendering decisions.

| Concern | Lives in |
|---|---|
| Server data (fetch, cache, refetch, mutate) | `src/hooks/<domain>/` using `useQuery` / `useMutation` |
| Client UI state | `src/lib/store/` (Zustand), accessed via a hook in `src/hooks/<domain>/` |
| Business rules (validation, bet limits, stop-on-loss) | `src/hooks/<domain>/` |
| Data transformations | `src/lib/utils.ts` |
| Per-frame physics state | `useRef` inside the dedicated canvas hook |

**Pattern: components call exactly one domain hook, then render.**

```tsx
// ✅ src/app/game/page.tsx
const GamePage = () => (
  <main className="...">
    <BetPanel />
    <GameBoard />
    <SettingsModal />
  </main>
);

// ✅ src/hooks/game/useGameBoard.ts
export const useGameBoard = () => {
  const { data: user } = useQuery({ queryKey: USER_ME_KEY, queryFn: fetchUserMe });
  return { balance: user?.balance ?? '0' };
};

// ✅ src/components/game/GameBoard.tsx
'use client';
const GameBoard = () => {
  const { balance } = useGameBoard();
  return <div>{formatCredits(balance)}</div>;
};
```

**Rationalization blockers:**

| "But it's only one fetch…" | Irrelevant. One fetch today is three fetches next week. |
| "The component needs the data immediately" | Hooks run before render. Use a hook. |
| "It's simpler to put it inline" | Simplicity is not a criterion. Separation is. |

---

### Law 2 — Zero Magic Code

**Rule:** Every literal value that carries meaning must be declared as a named constant in `src/lib/constants/`. No exceptions for "obvious" values.

Magic code includes:
- Any number that is not `0`, `1`, or a CSS layout unit
- Any string used as a path, key, label, error message, API endpoint, or **query key**
- Any inline hex color or rgba value for palette colors
- Any Tailwind arbitrary value (`bg-[#0b0f19]`) for recurring palette colors

**Palette lives in `globals.css` via `@theme`.** JS-side color constants exist only when the value is consumed by code that cannot read CSS (canvas rendering, image generation). Do not duplicate palette colors between `globals.css` and `src/lib/constants/colors.ts`.

```css
/* ✅ src/app/globals.css */
@theme {
  --color-background: #0b0f19;
  --color-emerald: #10b981;
  --color-danger: #ef4444;
}
```

```ts
// ✅ src/lib/constants/canvas.ts — only because canvas needs raw values
export const CANVAS_BALL_COLOR = '#10b981';
```

**Query keys are constants too.** Never inline a query key string or array — declare it in `src/lib/constants/query-keys.ts`.

```ts
// ✅ src/lib/constants/query-keys.ts
export const USER_ME_KEY = ['user', 'me'] as const;
export const BETS_HISTORY_KEY = ['bets', 'history'] as const;
```

**Rationalization blockers:**

| "350ms is self-documenting" | It is not. `AUTO_BET_INTERVAL_MS` states intent. `350` does not. |
| "It's a one-liner, not worth a constant" | Magic value size is irrelevant. Extract it. |
| "The constant file will get too long" | Split by domain: `game.ts`, `api.ts`, `colors.ts`, `query-keys.ts`. |

---

### Law 3 — Pragmatic DRY

**Rule:** Any logic or value that appears more than once with the **same semantic meaning** must be extracted into a named, reusable abstraction.

DRY violations to actively prevent:
- Duplicated formatting (`BigInt` → credit display) → use `formatCredits`
- Duplicated validation (bet limit checks) → extract to a hook or `src/lib/utils.ts`
- Duplicated fetch patterns → `apiClient` exists precisely to prevent this
- Duplicated Tailwind class strings → extract to `cn()` composition or a shared component

**Counter-rule — do not over-abstract.** Two pieces of code that look similar but model different concepts must stay separate. Coincidental shape is not duplication. Apply the *rule of three*: if you see the pattern twice and are uncertain whether it is real duplication, wait for the third occurrence before extracting.

Before writing any logic, **search the codebase first**. If `formatCredits`, `parseCredits`, `cn`, or `apiClient` already exist, use them — never reimplement.

---

### Law 4 — Clean Architecture (File Placement)

**Rule:** File type determines file location. There is exactly one correct place for every file.

| What it does | Where it lives |
|---|---|
| Renders JSX | `src/components/<domain>/` or `src/app/` |
| Owns server state (useQuery/useMutation) | `src/hooks/<domain>/` |
| Reads/writes Zustand store | `src/hooks/<domain>/` (store defined in `src/lib/store/`) |
| Transforms or formats data | `src/lib/utils.ts` |
| Named constant | `src/lib/constants/<domain>.ts` |
| TypeScript interface or type | `src/types/<domain>.ts` |
| Next.js route | `src/app/` |
| Middleware | `src/proxy.ts` |

---

## Data & API Conventions

### Credit System

All monetary values from the API are **`bigint` strings in minimal units** (1 credit = 1,000,000 minimal units). This can exceed `Number.MAX_SAFE_INTEGER` — **never** use `parseFloat` or `Number()` on a credit value.

```ts
// ❌ NEVER
const credits = parseFloat(balance) / 1_000_000;

// ✅ ALWAYS
import { formatCredits, parseCredits } from '@/lib/utils';
const display = formatCredits(balance);   // string → "1,234.56"
const raw = parseCredits('1.00');         // string → 1_000_000n (BigInt)
```

### API Layer

`apiClient` from `src/lib/api.ts` is the only place that calls `fetch`. It handles: auth headers, token refresh on 401, concurrent GET deduplication, error throwing.

All server interactions go through TanStack Query on top of `apiClient`:

```ts
// ❌ NEVER call apiClient or fetch directly inside a component
// ❌ NEVER call apiClient directly inside a hook outside of queryFn/mutationFn

// ✅ Query
const { data } = useQuery({
  queryKey: USER_ME_KEY,
  queryFn: () => apiClient<UserMeResponse>(USER_ME_ENDPOINT),
});

// ✅ Mutation
const { mutate: placeBet } = useMutation({
  mutationFn: (payload: BetPayload) =>
    apiClient<BetResponse>(BETS_ENDPOINT, { method: 'POST', body: JSON.stringify(payload) }),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: USER_ME_KEY }),
});
```

### Refresh Failure → Logout

When `apiClient` exhausts its refresh attempts, it throws an `AuthExpiredError`. The error is caught by the root error boundary, which clears the QueryClient cache and redirects to the login route via the middleware. Hooks and components do **not** handle 401 themselves.

### Risk Casing

The store and UI use lowercase (`'low' | 'medium' | 'high'`). The API requires uppercase. Convert at the call site (inside `mutationFn`) with `.toUpperCase()`. Never store or pass uppercase risk values through Zustand.

---

## Loading & Error Handling

Loading and error states are **not returned from hooks**. They flow through two global mechanisms:

1. **Global status store** (`src/lib/store/useStatusStore.ts`) — tracks in-flight mutation counts and the last user-facing error message. Wired to TanStack Query via the `QueryCache` and `MutationCache` callbacks in `src/lib/query-client.ts`.
2. **Error Boundary** (`src/app/error.tsx` and a root-level boundary) — catches thrown errors from queries with `throwOnError: true` and from render. Renders the recovery UI.

**Hooks return plain data only** — `{ balance, history }`, not `{ data, isLoading, error }`. If a component needs to know "is anything loading right now", it reads from `useStatusStore`. If a component needs to handle a specific error inline (rare), use `<ErrorBoundary>` around the subtree.

```ts
// ❌ NOT this
export const useBalance = () => {
  const { data, isLoading, error } = useQuery({ ... });
  return { balance: data?.balance, isLoading, error };
};

// ✅ THIS
export const useBalance = () => {
  const { data } = useQuery({
    queryKey: USER_ME_KEY,
    queryFn: fetchUserMe,
    throwOnError: true,
  });
  return { balance: data?.balance ?? INITIAL_BALANCE };
};
```

---

## Performance Rules (Canvas / Real-Time)

Plinko is animation-heavy. The following keeps the render loop smooth.

- The `requestAnimationFrame` loop lives in **exactly one** hook: `src/hooks/game/useCanvasLoop.ts`. No other file may call `requestAnimationFrame`.
- Per-frame mutable state (ball positions, velocities, peg collisions) lives in `useRef`. Never in Zustand, never in `useState`.
- Snapshot the physics state into Zustand only at meaningful transitions (bet placed, ball landed, round finished) — never every frame.
- Zustand selectors that the canvas component subscribes to must be narrow. Subscribing to the whole store causes a re-render on every keystroke in the bet input.
- The `rAF` loop must clean up on unmount (`cancelAnimationFrame`).

---

## Sound

`src/lib/sound.ts` is a Web Audio singleton. Two rules:

- **Lazy init.** The `AudioContext` is created on the first user gesture, not at module load. Browsers block audio created before user interaction.
- **Mobile unlock.** The first user tap (anywhere) resumes the context. This is handled inside `sound.ts` — never call `audioContext.resume()` from a component.

---

## Pre-Save Checklist

Run these seven checks mentally before saving any file. If a check fails, fix it before saving.

1. **No server data in components.** This component contains zero `fetch`, `apiClient`, `useQuery`, or `useMutation` calls.
2. **No magic.** No literal number, string, or palette color that should be a constant in `src/lib/constants/`.
3. **DRY without over-abstraction.** I searched for existing utilities (`formatCredits`, `parseCredits`, `cn`, `apiClient`) before writing.
4. **Right location.** This file lives in the one correct directory for its type (Law 4 table).
5. **State layer.** Server data → Query. UI state → Zustand. Per-frame → ref.
6. **`"use client"` only when needed.** Component is a server component unless it uses hooks, events, browser APIs, Query, or Zustand.
7. **Credit safety.** No `parseFloat` / `Number()` / arithmetic operators on credit strings.

---

## Rationalization Table

These arguments for skipping a Law are all wrong.

| Argument | Why it fails |
|---|---|
| "It's just a one-liner" | Line count is not the criterion. |
| "I'll clean it up later" | Later does not exist. Apply the rule now. |
| "It's only used here" | Today. Extract anyway — the rule applies at creation time. |
| "The constant name would be longer than the value" | The name carries intent. The value does not. |
| "Easier to put it in the component" | Easier is not a criterion. Placement is determined by type. |
| "The other files do it this way" | Fix those too. Wrong precedent is not justification. |
| "parseFloat works fine for these amounts" | It silently loses precision above `Number.MAX_SAFE_INTEGER`. Use BigInt. |
| "I'll just put server data in Zustand for now" | TanStack Query is the only server-state layer. No exceptions. |

---

## Skills

Detailed generation procedures, templates, and domain-specific checklists live in `.claude/skills/`. They are loaded by Claude Code on demand. CLAUDE.md sets the laws; skills provide the recipes.

Active skills (referenced by their triggers):
- `create-feature` — full-feature scaffolding in the canonical order
- `create-component` — single component template
- `create-hook` — query / mutation / UI-helper hook templates
- `zustand-store` — new store or slice
- `tanstack-query` — advanced Query patterns (optimistic updates, pagination, prefetch, select, staleTime tuning)
- `credit-math` — anything involving credits, bigint, parsing, formatting
- `api-integration` — adding a new endpoint end-to-end
- `canvas-physics` — work on the game board, rAF loop, collisions
- `tailwind-styling` — palette, `@theme`, `cn()`, when to use what
- `refactor-to-laws` — diagnose an existing file against the Four Laws
