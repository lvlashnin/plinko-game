---
name: create-feature
description: Scaffold a complete new feature in the canonical order (types → constants → store → hooks → components → route). Use when the user asks to "add a feature", "create a page", "implement X end-to-end", or any request that requires more than a single isolated file. Enforces generation order, prevents creating components before their dependencies exist.
---

# create-feature

A feature spans multiple layers. Generate files **strictly in this order**. Skipping a step or reordering produces broken imports and forces rework.

## Generation Order

```
1. src/types/<domain>.ts                    — interfaces and unions first
2. src/lib/constants/<domain>.ts            — all literals
3. src/lib/constants/query-keys.ts          — append new query keys (if server data)
4. src/lib/store/use<Domain>Store.ts        — only if new client UI state is needed
5. src/hooks/<domain>/use<Feature>Query.ts  — server reads (useQuery)
6. src/hooks/<domain>/use<Feature>Mutation.ts — server writes (useMutation)
7. src/hooks/<domain>/use<Feature>.ts       — orchestration hook (combines query + store)
8. src/components/<domain>/<Name>.tsx       — pure UI, last
9. src/app/<route>/page.tsx                 — route composition, last of last
```

## Before Generating

Ask yourself these three questions. If any answer is unclear, ask the user before writing code:

1. **What server endpoints does this feature touch?** → drives steps 5–6
2. **What client UI state does it own?** (modals, inputs, toggles) → drives step 4
3. **Is it a new route, or does it extend an existing page?** → drives step 9

## Template — types file

```ts
// src/types/<domain>.ts
export interface <Domain>Response {
  id: string;
  // …
}

export type <Domain>Variant = 'a' | 'b' | 'c';
```

## Template — constants file

```ts
// src/lib/constants/<domain>.ts
export const <DOMAIN>_ENDPOINT = '/api/v1/<domain>';
export const <DOMAIN>_DEFAULT_LIMIT = 50;
export const <DOMAIN>_LABELS: Record<<Domain>Variant, string> = {
  a: 'Option A',
  b: 'Option B',
  c: 'Option C',
};
```

## Template — query key registration

```ts
// src/lib/constants/query-keys.ts  (append, do not overwrite)
export const <DOMAIN>_LIST_KEY = ['<domain>', 'list'] as const;
export const <DOMAIN>_DETAIL_KEY = (id: string) => ['<domain>', 'detail', id] as const;
```

## Template — query hook

```ts
// src/hooks/<domain>/use<Feature>Query.ts
'use client';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { <DOMAIN>_ENDPOINT } from '@/lib/constants/<domain>';
import { <DOMAIN>_LIST_KEY } from '@/lib/constants/query-keys';
import type { <Domain>Response } from '@/types/<domain>';

export const use<Feature>Query = () => {
  const { data } = useQuery({
    queryKey: <DOMAIN>_LIST_KEY,
    queryFn: () => apiClient<<Domain>Response[]>(<DOMAIN>_ENDPOINT),
    throwOnError: true,
  });
  return { items: data ?? [] };
};
```

## Template — mutation hook

```ts
// src/hooks/<domain>/use<Feature>Mutation.ts
'use client';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api';
import { <DOMAIN>_ENDPOINT } from '@/lib/constants/<domain>';
import { <DOMAIN>_LIST_KEY } from '@/lib/constants/query-keys';
import type { <Domain>Payload, <Domain>Response } from '@/types/<domain>';

export const use<Feature>Mutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: <Domain>Payload) =>
      apiClient<<Domain>Response>(<DOMAIN>_ENDPOINT, {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: <DOMAIN>_LIST_KEY }),
  });
};
```

## Template — orchestration hook

This is the only hook a component imports. It hides query/mutation/store wiring.

```ts
// src/hooks/<domain>/use<Feature>.ts
'use client';
import { use<Feature>Query } from './use<Feature>Query';
import { use<Feature>Mutation } from './use<Feature>Mutation';

export const use<Feature> = () => {
  const { items } = use<Feature>Query();
  const { mutate: submit } = use<Feature>Mutation();
  return { items, submit };
};
```

## Template — component

```tsx
// src/components/<domain>/<Name>.tsx
'use client';
import { use<Feature> } from '@/hooks/<domain>/use<Feature>';
import { cn } from '@/lib/utils';

interface <Name>Props {
  className?: string;
}

export const <Name> = ({ className }: <Name>Props) => {
  const { items, submit } = use<Feature>();
  return (
    <section className={cn('flex flex-col gap-2', className)}>
      {/* render items, call submit */}
    </section>
  );
};
```

## Template — route

```tsx
// src/app/<route>/page.tsx
import { <Name> } from '@/components/<domain>/<Name>';

const <Route>Page = () => (
  <main className="...">
    <<Name> />
  </main>
);

export default <Route>Page;
```

## Self-Check Before Finishing

- [ ] No file imports something that doesn't exist yet (you followed the order)
- [ ] No string literal endpoint or query key inline anywhere
- [ ] No `useQuery` / `useMutation` outside `src/hooks/<domain>/`
- [ ] No `useState` for server data
- [ ] Route file contains only composition — zero hooks, zero logic
- [ ] All credit values flow through `formatCredits` / `parseCredits` (see `credit-math` skill)
