---
name: create-hook
description: Create a custom React hook. Use when the user asks to "create a hook", "extract logic into a hook", or when isolating data-fetching, mutations, business rules, or reusable UI behavior. This skill distinguishes between three hook types — query, mutation, and UI helper — and provides a template for each. Components should never contain logic; if logic appears in a component, extract it via this skill.
---

# create-hook

Three hook archetypes. Pick one before writing.

| Type | Purpose | Lives in |
|---|---|---|
| **Query hook** | Reads server data via `useQuery` | `src/hooks/<domain>/use<Feature>Query.ts` |
| **Mutation hook** | Writes to server via `useMutation`, invalidates queries | `src/hooks/<domain>/use<Feature>Mutation.ts` |
| **UI helper hook** | Encapsulates client-only behavior (open/close, media query, debounce) | `src/hooks/ui/use<Behavior>.ts` |

For an **orchestration hook** that combines query + mutation + store reads into a single API for one component, use the `create-feature` skill.

## Rules — All Hooks

- **Always start with `'use client'`.** Hooks run in client components only.
- **No `fetch` directly.** Use `apiClient` from `src/lib/api.ts` inside `queryFn` / `mutationFn`.
- **No magic strings.** Query keys live in `src/lib/constants/query-keys.ts`. Endpoints live in `src/lib/constants/<domain>.ts`.
- **No `{ data, isLoading, error }` exposed.** Loading and error flow through the global status store (see CLAUDE.md "Loading & Error Handling"). Return clean domain data only.
- **Cleanup is mandatory** for any subscription, timer, abort controller, or `requestAnimationFrame`.

## Template — Query Hook

```ts
// src/hooks/<domain>/use<Feature>Query.ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { <DOMAIN>_ENDPOINT } from '@/lib/constants/<domain>';
import { <DOMAIN>_KEY } from '@/lib/constants/query-keys';
import { INITIAL_<DOMAIN> } from '@/lib/constants/<domain>';
import type { <Domain>Response } from '@/types/<domain>';

export const use<Feature>Query = () => {
  const { data } = useQuery({
    queryKey: <DOMAIN>_KEY,
    queryFn: () => apiClient<<Domain>Response>(<DOMAIN>_ENDPOINT),
    throwOnError: true,
  });
  return { value: data ?? INITIAL_<DOMAIN> };
};
```

## Template — Mutation Hook

```ts
// src/hooks/<domain>/use<Feature>Mutation.ts
'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { <DOMAIN>_ENDPOINT } from '@/lib/constants/<domain>';
import { <DOMAIN>_KEY } from '@/lib/constants/query-keys';
import type { <Domain>Payload, <Domain>Response } from '@/types/<domain>';

export const use<Feature>Mutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: <Domain>Payload) =>
      apiClient<<Domain>Response>(<DOMAIN>_ENDPOINT, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: <DOMAIN>_KEY }),
  });
};
```

**Invalidation rule:** after a mutation, every query key whose data may have changed must be invalidated. A bet mutation invalidates both balance and history.

## Template — UI Helper Hook

```ts
// src/hooks/ui/useDisclosure.ts
'use client';
import { useCallback, useState } from 'react';

export const useDisclosure = (initialOpen = false) => {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((prev) => !prev), []);
  return { isOpen, open, close, toggle };
};
```

## Template — Hook with Cleanup

```ts
// src/hooks/<domain>/use<Feature>Subscription.ts
'use client';
import { useEffect } from 'react';

export const use<Feature>Subscription = (onTick: () => void) => {
  useEffect(() => {
    const id = window.setInterval(onTick, TICK_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [onTick]);
};
```

For `requestAnimationFrame`-based hooks, see the `canvas-physics` skill — there is exactly one rAF loop in this project.

## Validation / Business Rule Hook

```ts
// src/hooks/game/useBetValidation.ts
'use client';
import { parseCredits } from '@/lib/utils';
import { MIN_BET_MINIMAL_UNITS, MAX_BET_MINIMAL_UNITS } from '@/lib/constants/game';
import { BET_TOO_LOW, BET_TOO_HIGH, BET_INSUFFICIENT_BALANCE } from '@/lib/constants/errors';

export const useBetValidation = (amount: string, balance: string): string | null => {
  const bet = parseCredits(amount);
  const balanceBigInt = BigInt(balance);
  if (bet < MIN_BET_MINIMAL_UNITS) return BET_TOO_LOW;
  if (bet > MAX_BET_MINIMAL_UNITS) return BET_TOO_HIGH;
  if (bet > balanceBigInt) return BET_INSUFFICIENT_BALANCE;
  return null;
};
```

## Self-Check

- [ ] File starts with `'use client'`
- [ ] No `fetch` — all network calls go through `apiClient`
- [ ] Query keys come from `src/lib/constants/query-keys.ts`, never inlined
- [ ] Hook returns domain data, not `{ data, isLoading, error }`
- [ ] All side-effects have cleanup
- [ ] Dependencies array of every `useEffect` / `useCallback` / `useMemo` includes every reactive value it uses
- [ ] File is in `src/hooks/<domain>/` matching its scope
