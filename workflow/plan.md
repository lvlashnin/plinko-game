# Plinko Game - Frontend Execution Plan

## 1. Project Initialization
- Initialize Next.js App Router project with TypeScript and Tailwind CSS.
- Install dependencies: `zustand` for state management, `lucide-react` for icons. (Note: `axios`, `framer-motion`, and `js-cookie` are explicitly excluded; use native `fetch`, CSS/JS animations, and native cookie APIs).
- Configure absolute imports and essential project settings.

## 2. Global Setup & Theming
- Set up global `.ag-rules` and strict Next.js + cookie rules.
- Configure Tailwind theme: vibrant colors, custom gradients, glassmorphism utilities.
- Add utility functions for BigInt-as-string calculations (`formatCredits`, `parseCredits`) as per the requirements.

## 3. API & Authentication (Cookies Only)
- Implement a custom `fetch` wrapper or Next.js utility for token attachment and 401 refresh logic.
- Ensure `accessToken` and `refreshToken` are stored and read strictly from cookies (best security practices, no `localStorage`).
- Build Auth forms: Login and Registration.

## 4. Game Layout & UI
- Build the main application shell (`/game`).
- Left Sidebar (or bottom sheet on mobile):
  - Manual / Auto tabs.
  - Bet Amount input with quick chips (`1/2`, `2X`, `MAX`).
  - Risk selector (Low/Medium/High).
  - Rows slider (8-16).
  - Bet Action button.
- Right Region: Game Board placeholder and Balance display.

## 5. Plinko Game Engine (Canvas/SVG + Animation)
- Generate the peg grid based on `rows` (triangular pattern).
- Implement the bottom multiplier bar rendering with dynamic color scaling based on risk.
- Build the ball drop animation:
  - Takes `path` (e.g. `LRLRR...`) and animates ball through pegs with bounces.
  - Total duration approx 1500ms for 10 rows.
- Handle landing in a bucket (flash animation) and updating the recent results stack.

## 6. Integration & State
- Fetch `/api/v1/game/config` on load to set valid limits and payout tables.
- Tie the "Bet" button to `POST /api/v1/bets`. Disable controls during animation, and only apply the `balanceAfter` to the UI once the animation completes.
- Implement "Auto Mode" logic to run sequential bets.

## 7. Bet History
- Create the `/history` screen.
- Implement table with cursor pagination using `GET /api/v1/bets`.
- Add Risk and Rows filters.
- Row details with win/loss highlighting.

## 8. Final Polish
- Ensure responsive design (breakpoints at 1280 / 1024 / 768 / 375).
- Performance optimizations (FCP <= 1.5s).
- Accessibility checks (focus rings, ARIA labels).

*(Note: The Provably Fair module has been explicitly excluded from this implementation)*
