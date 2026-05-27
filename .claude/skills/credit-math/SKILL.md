---
name: credit-math
description: Any operation involving credit values, balance, bets, payouts, or monetary amounts. Use when the code involves BigInt arithmetic, formatting credits for display, parsing user input into credits, comparing balances, calculating winnings, or any reference to "minimal units". Critical because credit values can exceed Number.MAX_SAFE_INTEGER — using parseFloat or Number() silently loses precision and produces wrong results in production. This skill is the single source of truth for the BigInt-string credit convention.
---

# credit-math

## The Convention

All monetary values from the API are **`bigint` strings in minimal units**.

```
1 credit  =  1,000,000 minimal units (six decimal places of precision)
"1500000" (string)  =  1.50 credits
"999999999999999999" (string)  =  999,999,999,999.999999 credits
```

The string form is mandatory because the BigInt may exceed `Number.MAX_SAFE_INTEGER` (≈ 9 × 10¹⁵). The moment you call `Number(balance)` or `parseFloat(balance)`, you may corrupt the value.

## The Two Utilities

These live in `src/lib/utils.ts` and are the **only** entry points for credit operations. Reimplementing either is a Law 3 violation.

```ts
// src/lib/utils.ts

import { MINIMAL_UNITS_PER_CREDIT, CREDIT_DECIMAL_PLACES } from '@/lib/constants/game';

/** Convert API value (BigInt string in minimal units) → display string like "1,234.56". */
export const formatCredits = (raw: string): string => {
  const units = BigInt(raw);
  const whole = units / MINIMAL_UNITS_PER_CREDIT;
  const fraction = units % MINIMAL_UNITS_PER_CREDIT;
  const fractionStr = fraction
    .toString()
    .padStart(CREDIT_DECIMAL_PLACES, '0')
    .slice(0, 2); // display only 2 decimal places
  return `${whole.toLocaleString('en-US')}.${fractionStr}`;
};

/** Convert user input ("1.50") → BigInt in minimal units (1_500_000n). */
export const parseCredits = (input: string): bigint => {
  const sanitized = input.replace(/,/g, '').trim();
  if (!/^\d+(\.\d+)?$/.test(sanitized)) return 0n;
  const [whole, fraction = ''] = sanitized.split('.');
  const fractionPadded = fraction.padEnd(CREDIT_DECIMAL_PLACES, '0').slice(0, CREDIT_DECIMAL_PLACES);
  return BigInt(whole) * MINIMAL_UNITS_PER_CREDIT + BigInt(fractionPadded);
};
```

## Constants

```ts
// src/lib/constants/game.ts
export const MINIMAL_UNITS_PER_CREDIT = 1_000_000n;
export const CREDIT_DECIMAL_PLACES = 6;

export const MIN_BET_MINIMAL_UNITS = 100_000n;        // 0.10 credits
export const MAX_BET_MINIMAL_UNITS = 1_000_000_000n;  // 1,000 credits

export const INITIAL_BALANCE = '0';
```

## Allowed Operations

```ts
// ✅ Compare
if (bet > balanceBigInt) { /* insufficient */ }
if (bet >= MIN_BET_MINIMAL_UNITS && bet <= MAX_BET_MINIMAL_UNITS) { /* valid */ }

// ✅ Arithmetic — only on BigInt, never on the raw string
const newBalance = balanceBigInt - bet + payout;
const serialized = newBalance.toString(); // back to API form

// ✅ Multiplier (payout = bet * multiplierBasisPoints / 10000n)
const payout = bet * BigInt(multiplierBasisPoints) / MULTIPLIER_DIVISOR;
```

## Forbidden Operations

```ts
// ❌ Number() — corrupts large values silently
const n = Number(balance);

// ❌ parseFloat — same problem, plus locale traps
const f = parseFloat(balance);

// ❌ Arithmetic on the string
const newBalance = balance - bet;  // "1000000" - "500000" works by coercion, but it's still wrong

// ❌ Float multipliers
const payout = bet * 2.5;  // can't multiply bigint by number — runtime TypeError

// ❌ Division losing precision
const half = balance / 2;  // TypeError on bigint / number
const halfBigInt = BigInt(balance) / 2n;  // ✅ this works, but rounds down — confirm that's intended
```

## Display Patterns

```tsx
// ✅ Always format at the render boundary
<span>{formatCredits(balance)}</span>

// ❌ Never display the raw string
<span>{balance}</span>   // shows "1500000" instead of "1.50"

// ❌ Never compute display inline
<span>{(BigInt(balance) / 1_000_000n).toLocaleString()}.00</span>
```

## Multipliers (Payouts)

Payout multipliers from the API are typically expressed in **basis points** (1× = `10000`, 2.5× = `25000`) to keep them integer.

```ts
// src/lib/constants/game.ts
export const MULTIPLIER_DIVISOR = 10_000n;

// usage
import { MULTIPLIER_DIVISOR } from '@/lib/constants/game';

const calculatePayout = (bet: bigint, multiplierBasisPoints: number): bigint =>
  (bet * BigInt(multiplierBasisPoints)) / MULTIPLIER_DIVISOR;
```

## Input Handling

```tsx
// User types in an input → store raw string in Zustand, parse only when needed
const betAmount = useGameStore((s) => s.betAmount);          // "1.50"
const setBetAmount = useGameStore((s) => s.setBetAmount);

<input value={betAmount} onChange={(e) => setBetAmount(e.target.value)} />

// At the point of submission (in the mutation hook):
const betMinimalUnits = parseCredits(betAmount);
if (betMinimalUnits === 0n) return; // invalid input
submit({ amount: betMinimalUnits.toString(), /* … */ });
```

## Self-Check

- [ ] No `parseFloat`, `Number()`, or unary `+` on any credit string
- [ ] No arithmetic operator on a credit string (only on BigInt)
- [ ] All display uses `formatCredits`; all parsing uses `parseCredits`
- [ ] Multiplier arithmetic uses `MULTIPLIER_DIVISOR`, not `/ 10000`
- [ ] Constants are declared with the `n` suffix for BigInt (`1_000_000n`)
- [ ] String values sent to the API are produced via `.toString()` on a BigInt, not concatenation
