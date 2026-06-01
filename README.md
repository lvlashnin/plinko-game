# 🎰 Plinko Game

A browser-based **Plinko** game built with Next.js 16 / React 19 — a ball drops through a grid of pegs and lands in one of the multiplier buckets. The project is built around a strict layered-state architecture, safe credit handling via `BigInt`, and smooth Canvas-based animation.

---

## ✨ Features

- 🎯 **Canvas game board** — the ball's trajectory is computed with cubic Bézier curves; peg flashes, bucket highlights, and particle bursts on landing.
- 🎚️ **Manual / Auto modes** — single bets or auto-series with *stop-on-profit* and *stop-on-loss* settings.
- 📊 **Risk levels** — `low` / `medium` / `high`, each with its own multiplier table and row count.
- 💰 **Exact monetary math** — all amounts are stored as `bigint` in minimal units (1 credit = 1,000,000), with no loss of precision.
- 🏆 **Progression** — levels, daily rewards, and missions.
- 🕓 **Bet history** — with filters.
- 👤 **Profile** — nickname, stats, avatar.
- 🔐 **Authentication** — JWT with automatic token refresh and route protection via middleware.
- 🔊 **Sound** — a Web Audio singleton with lazy initialization and mobile unlock.

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router, RSC) |
| UI | [React 19](https://react.dev) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) (CSS-first via `@theme`) |
| Client state | [Zustand 5](https://github.com/pmndrs/zustand) |
| Server state | [TanStack Query 5](https://tanstack.com/query) |
| Icons | [lucide-react](https://lucide.dev) |
| Sound | Web Audio API |

---

## 🚀 Getting Started

```bash
npm install
npm run dev      # dev server → http://localhost:3000
```

Other commands:

```bash
npm run build    # production build
npm run start    # serve the production build
npm run lint     # ESLint
```

---

## 🏗 Architecture

The project follows the **Four Laws** (details in [`CLAUDE.md`](CLAUDE.md)):

1. **Strict Separation of Concerns** — components are "dumb": they render props and call callbacks. All logic lives in hooks.
2. **Zero Magic Code** — every meaningful number/string/key is a named constant in `src/lib/constants/`.
3. **Pragmatic DRY** — repeated logic is extracted, with no premature abstractions.
4. **Clean Architecture** — a file's type unambiguously determines its location.

### Three state layers

| Layer | What it holds | Where |
|---|---|---|
| **Server state** | balance, history, bet results, profile | TanStack Query |
| **Client UI state** | open modals, selected risk, bet input | Zustand |
| **Ephemeral / per-frame** | ball positions, animation frames | `useRef` in the canvas hook |

### Directory structure

```
src/
  app/              # Next.js routes (no business logic)
  components/       # presentational components (game / history / ui / …)
  hooks/            # domain hooks (queries, mutations, UI logic)
  lib/
    api.ts          # apiClient: fetch wrapper, token refresh, GET deduplication
    store/          # Zustand stores
    constants/      # all constants, organized by domain
    utils.ts        # pure utilities (formatCredits, parseCredits, cn)
    sound.ts        # Web Audio singleton
  types/            # TypeScript types
  proxy.ts          # auth-guard middleware
```

---

## 💳 Working with Credits

Monetary values arrive from the API as `bigint` strings in minimal units and may exceed `Number.MAX_SAFE_INTEGER`. **Never** use `parseFloat` / `Number()`:

```ts
import { formatCredits, parseCredits } from "@/lib/utils";

formatCredits("1234560000"); // → "1,234.56"
parseCredits("1.00");        // → 1000000n
```

---

## 🔌 API Layer

`apiClient` (`src/lib/api.ts`) is the only place that calls `fetch`. It is responsible for:

- attaching auth headers;
- automatic token refresh on `401` (with a queue of pending requests);
- deduplicating concurrent GET requests;
- throwing errors up to the global error boundary.

All server interactions go through TanStack Query on top of `apiClient` — `useQuery` for reads, `useMutation` with key invalidation for writes.

---

## 🎨 Canvas & Animation

- The single `requestAnimationFrame` loop lives in `src/hooks/game/usePlinkoCanvas.ts`.
- The ball's drop trajectory is a Bézier-curve spline built from the `path` returned by the server.
- Per-frame state (balls, particles, flashes) lives only in `useRef` to avoid triggering re-renders.
