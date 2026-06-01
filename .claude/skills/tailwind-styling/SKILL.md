---
name: tailwind-styling
description: Styling work, colors, theming, className composition, or any UI visual changes. Use when the user mentions Tailwind classes, palette colors, dark mode, design tokens, hex values, or asks to style/restyle a component. Tailwind 4 in this project is CSS-first via @theme in globals.css — this skill is the single source of truth for where colors live and how cn() composes classes. Prevents the most common Law 2 violations (inline hex in className).
---

# tailwind-styling

This project uses **Tailwind CSS 4** with CSS-first configuration. There is no `tailwind.config.js` — design tokens live in `globals.css` under `@theme`.

## Where Colors Live

Decision flow for any color literal:

```
Is this color part of the palette (used in 2+ places)?
  ├─ Yes → declare in @theme in globals.css → reference as bg-background / text-emerald
  └─ No  → does the code reading it need raw values (canvas, SVG attributes)?
      ├─ Yes → src/lib/constants/canvas.ts (or relevant constants file)
      └─ No  → it shouldn't exist as a literal; use a @theme token
```

## globals.css Setup

```css
/* src/app/globals.css */
@import 'tailwindcss';

@theme {
  --color-background: #0b0f19;
  --color-surface: #131826;
  --color-emerald: #10b981;
  --color-emerald-dark: #047857;
  --color-danger: #ef4444;
  --color-text-primary: #f1f5f9;
  --color-text-muted: #94a3b8;

  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  --radius-card: 0.75rem;
}
```

A `--color-X` token under `@theme` automatically generates `bg-X`, `text-X`, `border-X`, `ring-X`, etc. — no further config needed.

## Using Tokens in className

```tsx
// ✅ Palette colors come from tokens
<div className="bg-background text-text-primary">…</div>
<button className="bg-emerald hover:bg-emerald-dark">Place bet</button>

// ❌ Inline hex of a palette color
<div className="bg-[#0b0f19] text-[#f1f5f9]">…</div>

// ✅ One-off layout values (not colors) are fine inline
<div className="w-[340px] grid-cols-[1fr_auto]">…</div>

// ❌ One-off color — still wrong, declare as a token if it exists at all
<div className="bg-[#7c3aed]">…</div>
```

## The cn() Utility

```ts
// src/lib/utils.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));
```

`cn` does two jobs: (1) flattens conditional class arrays and (2) resolves conflicting Tailwind classes (`p-2` + `p-4` → `p-4`). Always use `cn` in components that accept a `className` prop.

```tsx
// ✅ Merges user-provided className without conflicts
export const Card = ({ className, children }: CardProps) => (
  <section className={cn('rounded-card bg-surface p-4', className)}>{children}</section>
);

// Consumer can override safely
<Card className="p-8" />  // resolves to p-8, not "p-4 p-8"
```

## Class Maps as Constants

Repeated class string variants live in `src/lib/constants/`, not inline.

```ts
// src/lib/constants/bet-panel.ts
import type { RiskLevel } from '@/types/game';

export const RISK_BUTTON_CLASSES: Record<RiskLevel, string> = {
  low: 'bg-emerald text-text-primary',
  medium: 'bg-amber text-text-primary',
  high: 'bg-danger text-text-primary',
};

export const RISK_LABELS: Record<RiskLevel, string> = {
  low: 'Low risk',
  medium: 'Medium risk',
  high: 'High risk',
};
```

```tsx
// ✅ Component
import { RISK_BUTTON_CLASSES, RISK_LABELS } from '@/lib/constants/bet-panel';

<button className={cn('rounded-md px-3 py-1', RISK_BUTTON_CLASSES[risk])}>
  {RISK_LABELS[risk]}
</button>

// ❌ Inline conditional class strings
<button className={
  risk === 'low' ? 'bg-emerald' : risk === 'medium' ? 'bg-amber' : 'bg-danger'
}>…</button>
```

## When to Extract a Wrapper Component

If the same `className` block appears in two or more components, extract it. Pattern:

```tsx
// src/components/ui/Card.tsx
import { cn } from '@/lib/utils';

interface CardProps {
  className?: string;
  children: React.ReactNode;
}

export const Card = ({ className, children }: CardProps) => (
  <section className={cn('rounded-card bg-surface p-4 shadow-md', className)}>
    {children}
  </section>
);
```

After extraction, every place that had the duplicated classes imports `<Card>` instead.

## Dark Mode / Theming

If multiple themes are needed, use `@theme` with custom data attributes:

```css
@theme {
  --color-background: #0b0f19;       /* dark default */
}

[data-theme='light'] {
  --color-background: #ffffff;
}
```

Then `<html data-theme="light">` switches the entire palette without changing a single className.

## Self-Check

- [ ] No `[#xxxxxx]` arbitrary color in className for a recurring palette color
- [ ] All palette colors registered as `--color-*` tokens in `globals.css`
- [ ] `cn()` used wherever a component accepts a `className` prop
- [ ] Conditional class maps live in `src/lib/constants/`, not inline ternaries
- [ ] Repeated className blocks (3+ uses) extracted to a wrapper component in `src/components/ui/`
- [ ] One-off layout values (`w-[340px]`) appear in exactly one place — otherwise they become tokens too
- [ ] JS-side color constants exist only when canvas/SVG/JS-API needs raw values (and don't duplicate `@theme`)
