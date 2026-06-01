---
name: api-integration
description: Add or modify an API endpoint integration end-to-end. Use when the user mentions a new /api/v1/ route, asks to "wire up an endpoint", "add a fetch for X", or when a backend endpoint needs to be consumed from the frontend. This skill enforces the full chain — endpoint constant, response/payload types, query key, hook with apiClient, query invalidation on mutation — so nothing skips the apiClient layer and no endpoint string is inlined.
---

# api-integration

A new endpoint touches five files. Skip any of them and the architecture rules in CLAUDE.md break.

## Required Files (in order)

```
1. src/lib/constants/<domain>.ts         — endpoint constant
2. src/types/<domain>.ts                 — payload + response interfaces
3. src/lib/constants/query-keys.ts       — query key (GETs only)
4. src/hooks/<domain>/use<Feature>Query.ts    OR
   src/hooks/<domain>/use<Feature>Mutation.ts — hook around apiClient
5. (component imports the hook — covered by create-component)
```

## Step 1 — Endpoint Constant

```ts
// src/lib/constants/<domain>.ts
export const <DOMAIN>_LIST_ENDPOINT = '/api/v1/<domain>';
export const <DOMAIN>_DETAIL_ENDPOINT = (id: string) => `/api/v1/<domain>/${id}`;
```

Use a string for static endpoints, a function for parameterized ones. Never template-literal an inline path inside a hook.

## Step 2 — Types

```ts
// src/types/<domain>.ts
export interface <Domain>Payload {
  amount: string;        // BigInt-string (minimal units) — see credit-math skill
  rows: number;
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface <Domain>Response {
  id: string;
  amount: string;        // BigInt-string
  payout: string;        // BigInt-string
  multiplier: number;    // basis points
  createdAt: string;     // ISO 8601
}
```

**Casing rule:** API uses uppercase enums (`'LOW'`); the rest of the app uses lowercase (`'low'`). Type the API boundary uppercase; convert at the mutation site with `.toUpperCase()`. Never store uppercase in Zustand.

## Step 3 — Query Key (reads only)

```ts
// src/lib/constants/query-keys.ts  — append, do not overwrite
export const <DOMAIN>_LIST_KEY = ['<domain>', 'list'] as const;
export const <DOMAIN>_DETAIL_KEY = (id: string) => ['<domain>', 'detail', id] as const;
```

The `as const` is mandatory — TanStack Query relies on tuple types for key matching.

## Step 4a — Query Hook (GET)

```ts
// src/hooks/<domain>/use<Feature>Query.ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { <DOMAIN>_LIST_ENDPOINT } from '@/lib/constants/<domain>';
import { <DOMAIN>_LIST_KEY } from '@/lib/constants/query-keys';
import type { <Domain>Response } from '@/types/<domain>';

export const use<Feature>Query = () => {
  const { data } = useQuery({
    queryKey: <DOMAIN>_LIST_KEY,
    queryFn: () => apiClient<<Domain>Response[]>(<DOMAIN>_LIST_ENDPOINT),
    throwOnError: true,
  });
  return { items: data ?? [] };
};
```

`throwOnError: true` routes errors to the nearest Error Boundary. The hook returns domain data only — no `isLoading`, no `error`.

## Step 4b — Mutation Hook (POST / PATCH / DELETE)

```ts
// src/hooks/<domain>/use<Feature>Mutation.ts
'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { <DOMAIN>_LIST_ENDPOINT } from '@/lib/constants/<domain>';
import { <DOMAIN>_LIST_KEY } from '@/lib/constants/query-keys';
import { USER_ME_KEY } from '@/lib/constants/query-keys';
import type { <Domain>Payload, <Domain>Response } from '@/types/<domain>';

export const use<Feature>Mutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: <Domain>Payload) =>
      apiClient<<Domain>Response>(<DOMAIN>_LIST_ENDPOINT, {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          risk: payload.risk.toUpperCase(), // casing conversion at the boundary
        }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: <DOMAIN>_LIST_KEY });
      queryClient.invalidateQueries({ queryKey: USER_ME_KEY }); // balance changed
    },
  });
};
```

## Invalidation Map

After every mutation, ask: **what server data may have changed?** Invalidate all of it.

| Mutation | Invalidates |
|---|---|
| Place bet | `USER_ME_KEY` (balance), `BETS_HISTORY_KEY` |
| Update profile | `USER_ME_KEY` |
| Logout | `queryClient.clear()` — full cache reset |

A missing invalidation produces a stale UI bug that is hard to track down later.

## Anti-Patterns

```ts
// ❌ fetch inside a component
const GameBoard = () => {
  useEffect(() => { fetch('/api/v1/users/me')... }, []);
};

// ❌ apiClient inside a component
const GameBoard = () => {
  useEffect(() => { apiClient('/api/v1/users/me')... }, []);
};

// ❌ Endpoint inlined in queryFn
const { data } = useQuery({
  queryKey: ['user', 'me'],
  queryFn: () => apiClient('/api/v1/users/me'),  // ← both inlined
});

// ❌ Server data stored in Zustand
const setBalance = useGameStore((s) => s.setBalance);
useEffect(() => {
  apiClient('/api/v1/users/me').then((d) => setBalance(d.balance));
}, []);
```

## When the Backend Doesn't Exist Yet

If you're writing the frontend ahead of the backend, still create all five files. Stub the response in the type, declare the endpoint constant, write the hook. When the backend lands, only the URL needs to match — every other layer is already correct.

## Self-Check

- [ ] Endpoint string lives in `src/lib/constants/<domain>.ts`, not inline
- [ ] Query key lives in `src/lib/constants/query-keys.ts`, not inline
- [ ] All payload and response shapes are interfaces in `src/types/<domain>.ts`
- [ ] Hook calls `apiClient`, not `fetch`
- [ ] Mutation invalidates every query whose data the mutation could change
- [ ] Risk / enum casing converted at the mutation boundary, lowercase elsewhere
- [ ] `throwOnError: true` on queries that should propagate to the Error Boundary
- [ ] All BigInt-string credit values flow through `formatCredits` / `parseCredits` (see `credit-math` skill)
