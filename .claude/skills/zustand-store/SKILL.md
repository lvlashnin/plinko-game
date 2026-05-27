---
name: zustand-store
description: Create or modify a Zustand store. Use when the user asks to "add a store", "track UI state globally", or when component state needs to be lifted to a shared layer. Critical boundary — Zustand is for CLIENT UI STATE ONLY. Server data lives in TanStack Query, never in Zustand. Per-frame physics state lives in refs, never in Zustand. If unsure which layer state belongs in, this skill helps decide.
---

# zustand-store

Three-layer rule — repeat it before writing:

| Layer | Lives in |
|---|---|
| Server state (balance, history, bet results, profile) | **TanStack Query** |
| Client UI state (modal open, selected risk, input value, settings toggles) | **Zustand** |
| Per-frame ephemeral state (ball positions, velocities) | **`useRef`** |

If the data you want to store came from an API response, **stop**. It belongs in Query, not here.

## Before Creating a New Store

1. **Is there an existing store covering this domain?** If `useGameStore` exists and the new field is game-related, extend it. Do not create `useGameUIStore`, `useGameSettingsStore`, etc. — one store per domain.
2. **Is this actually shared?** State used by exactly one component should be `useState`, not a store.
3. **Is this server data in disguise?** "Current bet result" — if it came from `/api/v1/bets`, it lives in Query.

## File Location

```
src/lib/store/use<Domain>Store.ts
```

One file per domain. Setters are simple; complex transitions are derived selectors or pass through hooks.

## Template — Basic Store

```ts
// src/lib/store/useGameStore.ts
import { create } from 'zustand';
import type { RiskLevel } from '@/types/game';
import { DEFAULT_RISK, DEFAULT_ROWS } from '@/lib/constants/game';

interface GameState {
  // values
  risk: RiskLevel;
  rows: number;
  betAmount: string;
  isAutoBet: boolean;

  // setters
  setRisk: (risk: RiskLevel) => void;
  setRows: (rows: number) => void;
  setBetAmount: (amount: string) => void;
  setIsAutoBet: (isAuto: boolean) => void;
  reset: () => void;
}

const INITIAL_STATE = {
  risk: DEFAULT_RISK,
  rows: DEFAULT_ROWS,
  betAmount: '',
  isAutoBet: false,
} as const;

export const useGameStore = create<GameState>((set) => ({
  ...INITIAL_STATE,
  setRisk: (risk) => set({ risk }),
  setRows: (rows) => set({ rows }),
  setBetAmount: (betAmount) => set({ betAmount }),
  setIsAutoBet: (isAutoBet) => set({ isAutoBet }),
  reset: () => set(INITIAL_STATE),
}));
```

## Template — Status Store (Global Loading / Errors)

This is the canonical place loading and error states live, wired to TanStack Query in `src/lib/query-client.ts`.

```ts
// src/lib/store/useStatusStore.ts
import { create } from 'zustand';

interface StatusState {
  inFlightMutations: number;
  lastErrorMessage: string | null;
  incrementInFlight: () => void;
  decrementInFlight: () => void;
  setError: (message: string | null) => void;
  clearError: () => void;
}

export const useStatusStore = create<StatusState>((set) => ({
  inFlightMutations: 0,
  lastErrorMessage: null,
  incrementInFlight: () => set((s) => ({ inFlightMutations: s.inFlightMutations + 1 })),
  decrementInFlight: () => set((s) => ({ inFlightMutations: Math.max(0, s.inFlightMutations - 1) })),
  setError: (lastErrorMessage) => set({ lastErrorMessage }),
  clearError: () => set({ lastErrorMessage: null }),
}));
```

## Selector Rules

Components subscribe with narrow selectors. **Never subscribe to the whole store.**

```ts
// ❌ Re-renders on every state change
const state = useGameStore();

// ❌ New object each render → infinite re-render
const { risk, rows } = useGameStore((s) => ({ risk: s.risk, rows: s.rows }));

// ✅ One value, one re-render trigger
const risk = useGameStore((s) => s.risk);
const rows = useGameStore((s) => s.rows);

// ✅ For derived/combined reads, use useShallow
import { useShallow } from 'zustand/react/shallow';
const { risk, rows } = useGameStore(useShallow((s) => ({ risk: s.risk, rows: s.rows })));
```

## Setters — Keep Dumb

```ts
// ✅ Simple
setRisk: (risk) => set({ risk }),

// ❌ Logic inside a setter
setRisk: (risk) => {
  if (risk === 'high' && state.balance < THRESHOLD) {
    alert('Insufficient balance');
    return;
  }
  set({ risk });
},
```

Validation lives in a hook, not in the setter. The setter exists to flip a bit; the decision to call it (or not) is the hook's job.

## What NOT to Put in Zustand

```ts
// ❌ Server data
balance: string;            // from /api/v1/users/me — belongs in Query
history: BetResponse[];     // from /api/v1/bets — belongs in Query
currentUser: User | null;   // from /api/v1/users/me — belongs in Query

// ❌ Per-frame physics
ballPositions: Vec2[];      // changes 60x/sec — belongs in useRef
pegHits: number[];          // changes during animation — belongs in useRef

// ❌ Single-component state
isPasswordVisible: boolean; // used in one input — belongs in useState
```

## Persisting State

If a piece of UI state needs to survive reload (selected risk, sound on/off), use `zustand/middleware`'s `persist`. Apply only to UI state, **never to server data**.

```ts
import { persist } from 'zustand/middleware';
import { GAME_STORAGE_KEY } from '@/lib/constants/storage';

export const useGameStore = create<GameState>()(
  persist(
    (set) => ({ /* … */ }),
    { name: GAME_STORAGE_KEY, partialize: (s) => ({ risk: s.risk, rows: s.rows }) },
  ),
);
```

## Self-Check

- [ ] No server data in this store (anything that comes from `apiClient`)
- [ ] No per-frame mutating values (positions, velocities)
- [ ] No business logic inside setters
- [ ] Initial state declared as a const for reuse in `reset()`
- [ ] All literal defaults come from `src/lib/constants/`
- [ ] One store per domain — extending an existing store before creating a new one
