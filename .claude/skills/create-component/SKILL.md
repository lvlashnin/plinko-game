---
name: create-component
description: Create a single React component (presentational, no state, no fetching). Use when the user asks to "create a component", "add a button/card/modal", or to extract a piece of UI. For full features spanning multiple files, use create-feature instead. For UI primitives (Button, Input), checks src/components/ui/ first to avoid duplicates.
---

# create-component

A component renders props, calls callbacks, and does nothing else. If logic creeps in, that logic belongs in a hook — call `create-hook` instead.

## Decision Tree

```
Is it a shared primitive (Button, Input, Modal, Card)?
  → src/components/ui/<Name>.tsx
Is it tied to the game board?
  → src/components/game/<Name>.tsx
Is it tied to bet/payout history?
  → src/components/history/<Name>.tsx
Otherwise → create a new domain folder under src/components/
```

## Before Writing — Mandatory Search

1. Look in `src/components/ui/` for an existing primitive that matches. If `Button`, `Input`, or `Card` already exists, compose with it instead of creating a parallel version.
2. Look in `src/components/<domain>/` for an existing component with the same role. If found, extend it via props rather than duplicating.

## Server vs Client

Default: **server component, no directive**.

Add `'use client'` only if the component uses any of:
- React hooks (state, effects, refs)
- Event handlers (`onClick`, `onChange`, …)
- Zustand store, TanStack Query
- Browser-only APIs

If the component is just markup and props, leave it as a server component — even if its parent is a client component.

## Template — Server Component

```tsx
// src/components/<domain>/<Name>.tsx
import { cn } from '@/lib/utils';

interface <Name>Props {
  title: string;
  className?: string;
  children?: React.ReactNode;
}

export const <Name> = ({ title, className, children }: <Name>Props) => (
  <section className={cn('flex flex-col gap-2 rounded-lg bg-background p-4', className)}>
    <h2 className="text-lg font-semibold">{title}</h2>
    {children}
  </section>
);
```

## Template — Client Component (interactive)

```tsx
// src/components/<domain>/<Name>.tsx
'use client';
import { use<Name> } from '@/hooks/<domain>/use<Name>';
import { cn } from '@/lib/utils';

interface <Name>Props {
  className?: string;
}

export const <Name> = ({ className }: <Name>Props) => {
  const { value, onSubmit } = use<Name>();
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <button type="button" onClick={onSubmit}>
        {value}
      </button>
    </div>
  );
};
```

## Rules

1. **One responsibility per component.** If you describe it with "and", split it.
2. **Props are primitives or domain types.** Never `useGameStore` as a prop. Never pass a raw store slice.
3. **All Tailwind class strings come from constants or compose via `cn()`.** A repeated class string (3+ uses) becomes a constant or a wrapper component.
4. **No business logic.** No validation, no formatting, no calculation. Format with `formatCredits`; validate in the hook.
5. **Always export named, not default.** Routes (`app/*/page.tsx`) use default export — components do not.
6. **`className` prop is optional and merged via `cn()`** when the component is a leaf others may want to style.

## Anti-Patterns

```tsx
// ❌ State + fetch in component
const BetPanel = () => {
  const [amount, setAmount] = useState('');
  useEffect(() => { fetch(...).then(...) }, []);
  return <input value={amount} onChange={...} />;
};

// ❌ Inline arbitrary palette color
<div className="bg-[#10b981]">…</div>

// ❌ Raw store slice as prop
<BetButton store={useGameStore.getState()} />

// ❌ Calculation inside JSX
<span>{(BigInt(balance) / 1_000_000n).toLocaleString()}</span>
```

## Self-Check

- [ ] Component file has zero `useState`, `useEffect`, `useQuery`, `useMutation`, or `fetch`
- [ ] All props are typed in an interface above the component
- [ ] Component is server-side unless it genuinely needs a client capability
- [ ] No magic colors or hex literals in className
- [ ] Existing `src/components/ui/` primitives are reused, not reimplemented
- [ ] Named export
