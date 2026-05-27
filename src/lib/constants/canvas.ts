import { COLORS } from "@/lib/constants";

// ─── Peg grid geometry ───────────────────────────────────────────────────────
export const PEG_GRID_START_Y = 40;
export const PEG_GRID_END_Y = 510;
// Reference width used only for peg/bucket X-spacing — intentionally narrower
// than CANVAS_CONFIG.VIRTUAL_WIDTH so the grid has horizontal margins.
export const PEG_SPACING_REFERENCE_WIDTH = 640;

// ─── Ball spawn bezier ────────────────────────────────────────────────────────
export const BALL_SPAWN_Y = 10;           // starting Y of the ball (near canvas top)
export const BALL_SPAWN_CONTROL_Y = 10;   // bezier Y-control offset from spawn point

// ─── Per-bounce bezier control points ────────────────────────────────────────
export const PEG_STOP_OFFSET = 8.6;      // ball stops this far above peg centre
export const PEG_EXIT_SIDE_OFFSET = 5;   // horizontal nudge off peg surface
export const BEZIER_TANGENT = 12;        // tangent distance (lateral and vertical)
export const BEZIER_APPROACH_X = 4;      // approach-tangent X inset to next peg
export const BEZIER_APPROACH_Y = 22;     // approach-tangent Y overshoot to next peg

// ─── Bucket / final-curve geometry ───────────────────────────────────────────
export const BUCKET_Y = 565;             // Y position of the bucket row
export const BUCKET_APPROACH_X = 15;     // final-curve horizontal deviation
export const BUCKET_APPROACH_Y_CTRL = 10; // final-curve Y control offset
export const BUCKET_APPROACH_Y_DIST = 25; // final-curve vertical approach distance
export const BUCKET_WIDTH_GAP = 3.5;     // gap between adjacent bucket rectangles
export const BUCKET_HEIGHT = 32;         // bucket rectangle height

// ─── Particles ────────────────────────────────────────────────────────────────
export const PARTICLE_RADIUS = 2.5;      // radius of a landing particle

export const BUCKET_THRESHOLDS = {
  HIGH_WIN: 10,
  MID_WIN: 2,
  LOW_WIN: 1,
  EVEN: 0.5,
} as const;

export const BUCKET_STYLES = {
  HIGH_WIN: {
    border: COLORS.RED,
    text: COLORS.RED,
    fill: "rgba(239, 68, 68, 0.15)",
  },
  MID_WIN: {
    border: COLORS.ORANGE,
    text: COLORS.ORANGE,
    fill: "rgba(249, 115, 22, 0.15)",
  },
  LOW_WIN: {
    border: COLORS.YELLOW,
    text: COLORS.YELLOW,
    fill: "rgba(234, 179, 8, 0.15)",
  },
  EVEN: {
    border: COLORS.GREEN,
    text: COLORS.GREEN,
    fill: "rgba(34, 197, 94, 0.15)",
  },
  LOSS: {
    border: COLORS.DARK_GREEN,
    text: COLORS.GREEN,
    fill: "rgba(21, 128, 61, 0.12)",
  },
} as const;
