---
name: canvas-physics
description: Work involving the game board canvas, ball physics, peg collisions, animation loop, or any per-frame state updates. Use when the user mentions balls, pegs, gravity, bounce, collisions, requestAnimationFrame, the rAF loop, or any visible movement on the game board. Critical because the wrong state layer (putting positions in Zustand) destroys 60fps performance, and uncleaned animation loops leak. There is exactly ONE rAF loop in the project — this skill defines where it lives and how everything else interacts with it.
---

# canvas-physics

The Plinko board renders dozens of moving balls at 60fps. If per-frame data leaks into Zustand or React state, the app stutters and re-renders the world on every keystroke. The rules below are how performance is preserved.

## The One rAF Rule

There is **exactly one** `requestAnimationFrame` loop in the project, owned by:

```
src/hooks/game/useCanvasLoop.ts
```

No other file may call `requestAnimationFrame`. Need an animation elsewhere? Either piggyback on this loop via a subscriber pattern, or use CSS transitions / Web Animations API.

## State Layers for Physics

| Data | Lives in | Updated by |
|---|---|---|
| Ball positions, velocities | `useRef<Ball[]>` | rAF loop (mutated in place) |
| Peg hit counters during a round | `useRef` | collision detector |
| Static peg layout (computed from `rows`) | `useMemo` keyed on `rows` | re-computed only when rows change |
| Round outcome (multiplier, payout) | TanStack Query cache | mutation `onSuccess` |
| "Is animation running" boolean | Zustand | rAF loop start/stop |
| Bet result history | TanStack Query | mutation invalidation |

**Never** put a value that changes every frame into Zustand or `useState`. Every set triggers subscribers; subscribers re-render; re-renders tank the framerate.

## Template — rAF Loop Hook

```ts
// src/hooks/game/useCanvasLoop.ts
'use client';
import { useEffect, useRef } from 'react';
import { useGameStore } from '@/lib/store/useGameStore';
import { stepPhysics } from '@/lib/utils';
import type { Ball } from '@/types/game';

export const useCanvasLoop = (canvas: HTMLCanvasElement | null) => {
  const ballsRef = useRef<Ball[]>([]);
  const rafIdRef = useRef<number | null>(null);
  const isRunning = useGameStore((s) => s.isAnimating);

  useEffect(() => {
    if (!canvas || !isRunning) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const tick = (timestamp: number) => {
      stepPhysics(ballsRef.current, timestamp);
      renderFrame(ctx, ballsRef.current);
      rafIdRef.current = requestAnimationFrame(tick);
    };

    rafIdRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafIdRef.current !== null) cancelAnimationFrame(rafIdRef.current);
    };
  }, [canvas, isRunning]);

  return { ballsRef };
};
```

**Cleanup is non-negotiable.** A missed `cancelAnimationFrame` keeps the loop running on a stale canvas reference, leaking memory and producing ghost frames.

## Snapshotting to the Store

The store gets updated only at **meaningful transitions** — not every frame.

```ts
// ❌ Every frame — destroys performance
const tick = () => {
  stepPhysics(balls);
  useGameStore.getState().setBallPositions(balls); // ← 60 setX/sec
  rafIdRef.current = requestAnimationFrame(tick);
};

// ✅ Only at end-of-round
const onBallLanded = (ball: Ball, slot: number) => {
  ballsRef.current = ballsRef.current.filter((b) => b.id !== ball.id);
  useGameStore.getState().setLastLandedSlot(slot); // ← one set per landing
};
```

## Subscribing to Store Changes from the Loop

If the loop needs to react to store changes (e.g., user changed `rows` mid-game), use `useGameStore.subscribe` outside React, not a selector inside the loop:

```ts
useEffect(() => {
  const unsubscribe = useGameStore.subscribe(
    (state) => state.rows,
    (rows) => {
      pegLayoutRef.current = computePegLayout(rows);
    },
  );
  return unsubscribe;
}, []);
```

This bypasses React reconciliation entirely.

## Canvas Component Pattern

```tsx
// src/components/game/GameBoard.tsx
'use client';
import { useRef } from 'react';
import { useCanvasLoop } from '@/hooks/game/useCanvasLoop';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '@/lib/constants/canvas';

export const GameBoard = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  useCanvasLoop(canvasRef.current);

  return (
    <canvas
      ref={canvasRef}
      width={CANVAS_WIDTH}
      height={CANVAS_HEIGHT}
      className="rounded-lg bg-background"
    />
  );
};
```

The component knows nothing about physics — it only owns the DOM node. All logic lives in the hook.

## Constants

```ts
// src/lib/constants/canvas.ts
export const CANVAS_WIDTH = 760;
export const CANVAS_HEIGHT = 600;
export const GRAVITY = 0.4;
export const BOUNCE_DAMPENING = 0.6;
export const BALL_RADIUS = 7;
export const PEG_RADIUS = 4;
export const ROW_SPACING = 36;

// Colors used by raw canvas API (cannot read CSS @theme vars)
export const CANVAS_BALL_COLOR = '#10b981';
export const CANVAS_PEG_COLOR = '#475569';
export const CANVAS_BG_COLOR = '#0b0f19';
```

Physics constants must be tuned, not magic. Naming them as constants makes them tunable.

## Determinism for Replay / Audit

If the backend returns a seed or predetermined ball path, the physics simulation must be deterministic given that seed. This means:

- Use a seeded PRNG (e.g., mulberry32), not `Math.random()`
- Use a fixed timestep, not `deltaTime` from `performance.now()` — accumulate elapsed time and call `stepPhysics` in fixed increments

```ts
const FIXED_TIMESTEP_MS = 16.667; // 60Hz
let accumulator = 0;
let lastTimestamp = performance.now();

const tick = (timestamp: number) => {
  accumulator += timestamp - lastTimestamp;
  lastTimestamp = timestamp;
  while (accumulator >= FIXED_TIMESTEP_MS) {
    stepPhysics(ballsRef.current);
    accumulator -= FIXED_TIMESTEP_MS;
  }
  renderFrame(ctx, ballsRef.current);
  rafIdRef.current = requestAnimationFrame(tick);
};
```

## Performance Self-Check

- [ ] Exactly one `requestAnimationFrame` in the entire repo (in `useCanvasLoop`)
- [ ] Ball / peg / physics state is in `useRef`, never in Zustand or `useState`
- [ ] Store updates happen at transitions, not every frame
- [ ] The rAF loop has a `cancelAnimationFrame` in cleanup
- [ ] Canvas component reads nothing the user can change frequently (no `betAmount` subscription)
- [ ] All physics constants (`GRAVITY`, `BALL_RADIUS`, …) live in `src/lib/constants/canvas.ts`
- [ ] If determinism is required, the PRNG is seeded and the timestep is fixed
