---
name: tanstack-query
description: Advanced TanStack Query (v5) patterns beyond simple GET/POST — optimistic updates, query invalidation by prefix, dependent queries with `enabled`, infinite scrolling and pagination, the `select` transform, prefetching, stale-time tuning, and global query/mutation cache callbacks. Use when the user mentions optimistic UI, "rollback on error", pagination, infinite scroll, prefetch on hover, dependent fetches, or anything beyond the basic query/mutation templates already covered in create-hook and api-integration. This skill is the reference for non-trivial Query usage in this project.
---

# tanstack-query

This project uses **@tanstack/react-query v5**. The v5 API differs from v4 — every example here uses the v5 form (object signature only, `isPending` not `isLoading` for mutations, `gcTime` not `cacheTime`).

For simple CRUD, the `api-integration` and `create-hook` skills are enough. Reach for this skill when the requirement is one of:

- Optimistic UI (balance changes instantly, rolls back on error)
- Pagination or infinite scroll (bet history)
- Dependent queries (fetch B only after A resolves)
- Prefetch on hover / route enter
- Custom `staleTime` / `gcTime` per query
- Global cache callbacks (wiring to `useStatusStore`, error toast)
- Suspense or `useSuspenseQuery` integration

## QueryClient Setup

```ts
// src/lib/query-client.ts
import { QueryClient, QueryCache, MutationCache } from '@tanstack/react-query';
import { useStatusStore } from '@/lib/store/useStatusStore';
import { DEFAULT_STALE_TIME_MS, DEFAULT_GC_TIME_MS, QUERY_RETRY_COUNT } from '@/lib/constants/query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: DEFAULT_STALE_TIME_MS,   // how long data is "fresh" (no refetch)
      gcTime: DEFAULT_GC_TIME_MS,         // how long inactive data stays in cache
      retry: QUERY_RETRY_COUNT,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: 0, // mutations should never auto-retry — user retries explicitly
    },
  },
  queryCache: new QueryCache({
    onError: (error) => useStatusStore.getState().setError(error.message),
  }),
  mutationCache: new MutationCache({
    onMutate: () => useStatusStore.getState().incrementInFlight(),
    onSettled: () => useStatusStore.getState().decrementInFlight(),
    onError: (error) => useStatusStore.getState().setError(error.message),
  }),
});
```

The cache callbacks are how loading / error state reaches the global status store without hooks returning `{ isLoading, error }`. This is the contract referenced in CLAUDE.md.

## staleTime — Per-Query Tuning

`staleTime` controls when Query refetches in the background. Defaults work for most data; tune per query when the access pattern differs:

```ts
// Balance — refetch aggressively (changes with every bet)
useQuery({
  queryKey: USER_ME_KEY,
  queryFn: fetchUserMe,
  staleTime: BALANCE_STALE_TIME_MS,  // e.g. 0 — always considered stale
});

// Static config (multipliers per row/risk) — barely changes
useQuery({
  queryKey: GAME_CONFIG_KEY,
  queryFn: fetchGameConfig,
  staleTime: Infinity,  // never auto-refetch
});
```

Constants:

```ts
// src/lib/constants/query.ts
export const DEFAULT_STALE_TIME_MS = 30_000;        // 30 sec
export const DEFAULT_GC_TIME_MS = 5 * 60_000;       // 5 min
export const BALANCE_STALE_TIME_MS = 0;
export const QUERY_RETRY_COUNT = 1;
```

## Pattern — Optimistic Updates

The killer feature for a betting UI. The balance updates instantly when the user places a bet; on failure, it rolls back.

```ts
// src/hooks/game/usePlaceBetMutation.ts
'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { BETS_ENDPOINT } from '@/lib/constants/game';
import { USER_ME_KEY, BETS_HISTORY_KEY } from '@/lib/constants/query-keys';
import { parseCredits } from '@/lib/utils';
import type { BetPayload, BetResponse, UserMeResponse } from '@/types/game';

export const usePlaceBetMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: BetPayload) =>
      apiClient<BetResponse>(BETS_ENDPOINT, {
        method: 'POST',
        body: JSON.stringify({ ...payload, risk: payload.risk.toUpperCase() }),
      }),

    // 1. Cancel any in-flight refetches that would overwrite our optimistic update
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: USER_ME_KEY });

      // 2. Snapshot the previous value for rollback
      const previousUser = queryClient.getQueryData<UserMeResponse>(USER_ME_KEY);

      // 3. Optimistically subtract the bet from balance
      if (previousUser) {
        const newBalance = (BigInt(previousUser.balance) - parseCredits(payload.amount)).toString();
        queryClient.setQueryData<UserMeResponse>(USER_ME_KEY, {
          ...previousUser,
          balance: newBalance,
        });
      }

      // 4. Return context so onError can roll back
      return { previousUser };
    },

    // 5. On failure, restore the snapshot
    onError: (_error, _payload, context) => {
      if (context?.previousUser) {
        queryClient.setQueryData(USER_ME_KEY, context.previousUser);
      }
    },

    // 6. Always refetch on settle to sync with server truth
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: USER_ME_KEY });
      queryClient.invalidateQueries({ queryKey: BETS_HISTORY_KEY });
    },
  });
};
```

**Four-step contract — never skip any:**

1. `cancelQueries` — prevent stale refetch from clobbering the optimistic value
2. `getQueryData` — snapshot for rollback
3. `setQueryData` — apply optimistic value
4. `onError` rollback + `onSettled` invalidate

## Pattern — Query Invalidation by Prefix

`invalidateQueries` matches by **prefix** on the queryKey tuple. This is why query keys are arrays, not strings.

```ts
// Invalidates EVERYTHING under ['bets', ...] — list, detail, infinite, by-user
queryClient.invalidateQueries({ queryKey: ['bets'] });

// Invalidates only the list, leaving detail caches intact
queryClient.invalidateQueries({ queryKey: BETS_HISTORY_KEY }); // ['bets', 'history']

// Exact match only — no prefix expansion
queryClient.invalidateQueries({ queryKey: USER_ME_KEY, exact: true });
```

**Query key design follows this rule:** put the most general scope first, narrow as you go right.

```ts
// src/lib/constants/query-keys.ts
export const USER_ME_KEY = ['user', 'me'] as const;
export const BETS_HISTORY_KEY = ['bets', 'history'] as const;
export const BET_DETAIL_KEY = (id: string) => ['bets', 'detail', id] as const;
export const BETS_INFINITE_KEY = ['bets', 'infinite'] as const;
```

After a bet, invalidating `['bets']` alone (no second element) wipes history, detail, and infinite caches in one line.

## Pattern — Dependent Queries

Query B needs the result of Query A. Use `enabled` to delay.

```ts
// src/hooks/game/useUserPreferencesQuery.ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { USER_ME_KEY, USER_PREFERENCES_KEY } from '@/lib/constants/query-keys';
import { USER_ME_ENDPOINT, USER_PREFERENCES_ENDPOINT } from '@/lib/constants/game';
import type { UserMeResponse, UserPreferences } from '@/types/game';

export const useUserPreferencesQuery = () => {
  const { data: user } = useQuery({
    queryKey: USER_ME_KEY,
    queryFn: () => apiClient<UserMeResponse>(USER_ME_ENDPOINT),
  });

  const { data: prefs } = useQuery({
    queryKey: USER_PREFERENCES_KEY(user?.id ?? ''),
    queryFn: () => apiClient<UserPreferences>(USER_PREFERENCES_ENDPOINT(user!.id)),
    enabled: !!user?.id, // ← runs only after user is fetched
  });

  return { user, prefs };
};
```

The `!` after `user` is safe because `enabled` guarantees the query only runs when `user.id` is truthy.

## Pattern — Infinite Scroll (History)

`useInfiniteQuery` for paginated bet history.

```ts
// src/hooks/history/useBetsInfiniteQuery.ts
'use client';
import { useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { BETS_HISTORY_ENDPOINT } from '@/lib/constants/game';
import { BETS_INFINITE_KEY } from '@/lib/constants/query-keys';
import { HISTORY_PAGE_SIZE } from '@/lib/constants/history';
import type { BetsPageResponse } from '@/types/game';

export const useBetsInfiniteQuery = () => {
  const query = useInfiniteQuery({
    queryKey: BETS_INFINITE_KEY,
    queryFn: ({ pageParam }) =>
      apiClient<BetsPageResponse>(`${BETS_HISTORY_ENDPOINT}?cursor=${pageParam}&limit=${HISTORY_PAGE_SIZE}`),
    initialPageParam: '',
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    throwOnError: true,
  });

  // Flatten pages into a single array for the consumer
  const items = query.data?.pages.flatMap((p) => p.items) ?? [];

  return {
    items,
    fetchNextPage: query.fetchNextPage,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
  };
};
```

The hook returns flattened items, not raw pages — the consumer component should not know that pagination exists.

## Pattern — `select` for Cheap Transforms

`select` transforms data without triggering a re-render unless the transformed output changes. Useful for derived values.

```ts
// Read only balance from the user query — component re-renders only when balance changes,
// not when other user fields (avatar, email) change.
const balance = useQuery({
  queryKey: USER_ME_KEY,
  queryFn: fetchUserMe,
  select: (user) => user.balance,
}).data;
```

**Rule:** `select` must be a stable reference or it re-runs every render. Either define it outside the component or wrap in `useCallback`:

```ts
const selectBalance = useCallback((user: UserMeResponse) => user.balance, []);

const { data: balance } = useQuery({
  queryKey: USER_ME_KEY,
  queryFn: fetchUserMe,
  select: selectBalance,
});
```

For a stable selector that doesn't capture any closures, define it at module scope.

## Pattern — Prefetch on Hover

Speed up perceived navigation. Trigger `prefetchQuery` when the user hovers a history item.

```tsx
// In a component (NOT a hook — prefetch is an event-handler concern)
'use client';
import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { BET_DETAIL_KEY } from '@/lib/constants/query-keys';
import { BET_DETAIL_ENDPOINT } from '@/lib/constants/game';

const HistoryRow = ({ id }: { id: string }) => {
  const queryClient = useQueryClient();
  const prefetch = () =>
    queryClient.prefetchQuery({
      queryKey: BET_DETAIL_KEY(id),
      queryFn: () => apiClient(BET_DETAIL_ENDPOINT(id)),
      staleTime: DEFAULT_STALE_TIME_MS,
    });

  return <li onMouseEnter={prefetch}>…</li>;
};
```

When the user clicks through, the data is already in cache — no spinner.

## Pattern — Mutation Side Effects in Components

Mutations return `{ mutate, mutateAsync, isPending }`. Use `isPending` to disable a button, but **read it via the global status store if the disable should reflect any in-flight mutation**, not just this one.

```tsx
'use client';
const BetButton = () => {
  const { submit, isPending } = useBetPanel();
  return (
    <button onClick={submit} disabled={isPending}>
      Place bet
    </button>
  );
};

// useBetPanel exposes a narrow isPending — wraps useMutation's
export const useBetPanel = () => {
  const { mutate, isPending } = usePlaceBetMutation();
  return { submit: () => mutate({ /* … */ }), isPending };
};
```

This is the **one exception** to "hooks don't return loading state" — `isPending` for a specific mutation is a UI concern (disabling the button) and stays bound to that mutation.

## Anti-Patterns

```ts
// ❌ Awaiting mutate inside the component — use mutateAsync if you need the promise
const onClick = async () => {
  const result = await mutate({ ... });  // mutate returns void
};

// ❌ Inline query key — invalidation across files becomes impossible to keep in sync
useQuery({ queryKey: ['user', 'me'], queryFn: ... });

// ❌ Refetching by calling the queryFn manually
const refetch = () => { fetchUserMe().then(setData) };  // bypasses cache, defeats Query

// ❌ Putting Query data into Zustand "for easier access"
const { data } = useQuery({ queryKey: USER_ME_KEY, queryFn: fetchUserMe });
useEffect(() => { useGameStore.getState().setBalance(data?.balance); }, [data]);
// ↑ now you have two sources of truth that will drift
```

## Self-Check

- [ ] Query keys come from `src/lib/constants/query-keys.ts`, never inline
- [ ] Optimistic updates follow the 4-step contract (cancel → snapshot → set → rollback/invalidate)
- [ ] `invalidateQueries` uses the right prefix scope — broad enough to catch related caches, narrow enough not to thrash unrelated ones
- [ ] `staleTime` and `gcTime` are tuned per query where access patterns differ from defaults
- [ ] Dependent queries use `enabled`, not a manual conditional inside `queryFn`
- [ ] Infinite queries return flattened items, not raw pages
- [ ] `select` transforms have a stable reference (module scope or `useCallback`)
- [ ] Server data lives only in the Query cache — no copy in Zustand
- [ ] Mutation `isPending` is the only loading state a hook returns; everything else flows through the global status store
