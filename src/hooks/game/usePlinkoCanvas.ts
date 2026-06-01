"use client";

import { useRef, useEffect } from "react";
import { useMutationState } from "@tanstack/react-query";
import { useGameStore } from "@/lib/store/useGameStore";
import type { PlinkoBall, RiskLevel } from "@/types/game";
import type { BetResponse } from "@/types/bet";
import { CANVAS_CONFIG, COLORS, MULTIPLIERS } from "@/lib/constants";
import {
  BUCKET_STYLES,
  BUCKET_THRESHOLDS,
  PEG_GRID_START_Y,
  PEG_GRID_END_Y,
  PEG_SPACING_REFERENCE_WIDTH,
  BALL_SPAWN_Y,
  BALL_SPAWN_CONTROL_Y,
  PEG_STOP_OFFSET,
  PEG_EXIT_SIDE_OFFSET,
  BEZIER_TANGENT,
  BEZIER_APPROACH_X,
  BEZIER_APPROACH_Y,
  BUCKET_Y,
  BUCKET_APPROACH_X,
  BUCKET_APPROACH_Y_CTRL,
  BUCKET_APPROACH_Y_DIST,
  BUCKET_WIDTH_GAP,
  BUCKET_HEIGHT,
  PARTICLE_RADIUS,
} from "@/lib/constants/canvas";
import { PLACE_BET_MUTATION_KEY } from "@/lib/constants/query-keys";
import { useGameConfigQuery } from "./useGameConfigQuery";
import { soundManager } from "@/lib/sound";

interface Coordinate {
  x: number;
  y: number;
}

interface BezierCurve {
  p0: Coordinate;
  p1: Coordinate;
  p2: Coordinate;
  p3: Coordinate;
  duration: number;
}

interface RenderBall {
  id: string;
  curves: BezierCurve[];
  currentStep: number;
  progress: number;
  color: string;
  glowColor: string;
  balanceAfter: string;
  multiplier: string;
  payout: string;
}

interface FlashingPeg {
  row: number;
  col: number;
  startTime: number;
}

interface FlashingBucket {
  index: number;
  startTime: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  decay: number;
}

export const usePlinkoCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rows = useGameStore((state) => state.rows);
  const risk = useGameStore((state) => state.risk);
  const animationsEnabled = useGameStore((state) => state.animationsEnabled);
  const soundEffectsEnabled = useGameStore((state) => state.soundEffectsEnabled);
  const addRecentMultiplier = useGameStore((state) => state.addRecentMultiplier);

  const { config } = useGameConfigQuery();

  // Sync mutable refs so the rAF loop closure always reads the latest value
  // without needing to restart the loop when settings change.
  const animationsEnabledRef = useRef(animationsEnabled);
  useEffect(() => { animationsEnabledRef.current = animationsEnabled; }, [animationsEnabled]);

  const soundEffectsEnabledRef = useRef(soundEffectsEnabled);
  useEffect(() => { soundEffectsEnabledRef.current = soundEffectsEnabled; }, [soundEffectsEnabled]);

  // rows/risk refs used inside the betResults effect to avoid restating the loop.
  const rowsRef = useRef(rows);
  const riskRef = useRef(risk);
  useEffect(() => { rowsRef.current = rows; }, [rows]);
  useEffect(() => { riskRef.current = risk; }, [risk]);

  // Per-frame ephemeral state — never Zustand, never useState.
  const activeBallsRef = useRef<RenderBall[]>([]);
  const flashingPegsRef = useRef<FlashingPeg[]>([]);
  const flashingBucketsRef = useRef<FlashingBucket[]>([]);
  const particlesRef = useRef<Particle[]>([]);

  // Deduplication for useMutationState: only animate each bet once.
  const mountedAtRef = useRef(Date.now());
  const processedBetIdsRef = useRef<Set<string>>(new Set());

  const getBuckets = (): number[] => {
    if (config) {
      const riskUpper = risk.toUpperCase();
      const rowsStr = rows.toString();
      const table = config.payoutTables[riskUpper]?.[rowsStr];
      if (table) return table;
    }
    return MULTIPLIERS[risk]?.[rows] || MULTIPLIERS.low[8];
  };

  const buckets = getBuckets();

  const getBucketStyle = (val: number) => {
    if (val >= BUCKET_THRESHOLDS.HIGH_WIN) return BUCKET_STYLES.HIGH_WIN;
    if (val >= BUCKET_THRESHOLDS.MID_WIN) return BUCKET_STYLES.MID_WIN;
    if (val >= BUCKET_THRESHOLDS.LOW_WIN) return BUCKET_STYLES.LOW_WIN;
    if (val >= BUCKET_THRESHOLDS.EVEN) return BUCKET_STYLES.EVEN;
    return BUCKET_STYLES.LOSS;
  };

  const getBucketColor = (val: number): string => getBucketStyle(val).border;

  const getRiskColor = (level: RiskLevel): string => {
    if (level === "high") return COLORS.RED;
    if (level === "medium") return COLORS.YELLOW;
    return COLORS.EMERALD;
  };

  const getRiskGlow = (level: RiskLevel): string => {
    if (level === "high") return COLORS.RED_GLOW;
    if (level === "medium") return COLORS.YELLOW_GLOW;
    return COLORS.EMERALD_GLOW;
  };

  const getPegCoordinates = (r: number, c: number, totalRows: number): Coordinate => {
    const dy = (PEG_GRID_END_Y - PEG_GRID_START_Y) / totalRows;
    const spacingX = PEG_SPACING_REFERENCE_WIDTH / (totalRows + 3);
    const numPegs = r + 3;
    const x = CANVAS_CONFIG.VIRTUAL_WIDTH / 2 + (c - (numPegs - 1) / 2) * spacingX;
    const y = PEG_GRID_START_Y + r * dy;
    return { x, y };
  };

  const solveBezierSpline = (ball: PlinkoBall, totalRows: number): BezierCurve[] => {
    const curves: BezierCurve[] = [];
    const directions = ball.path.split("").map((char) => (char === "R" ? 1 : 0));

    const spacingX = PEG_SPACING_REFERENCE_WIDTH / (totalRows + 3);
    const spawnX = CANVAS_CONFIG.VIRTUAL_WIDTH / 2;
    const target0 = getPegCoordinates(0, 1, totalRows);

    curves.push({
      p0: { x: spawnX, y: BALL_SPAWN_Y },
      p1: { x: spawnX, y: BALL_SPAWN_Y + BALL_SPAWN_CONTROL_Y },
      p2: { x: target0.x, y: target0.y - 2 * BALL_SPAWN_CONTROL_Y },
      p3: { x: target0.x, y: target0.y - PEG_STOP_OFFSET },
      duration: CANVAS_CONFIG.SPAWN_DURATION,
    });

    let currentPegIndex = 1;
    for (let i = 0; i < totalRows - 1; i++) {
      const pA = getPegCoordinates(i, currentPegIndex, totalRows);
      const nextDir = directions[i];
      const nextPegIndex = currentPegIndex + nextDir;
      const pB = getPegCoordinates(i + 1, nextPegIndex, totalRows);

      const dirOffset = nextDir === 1 ? 1 : -1;
      const p0 = { x: pA.x + dirOffset * PEG_EXIT_SIDE_OFFSET, y: pA.y - PEG_STOP_OFFSET };
      const p3 = {
        x: pB.x + (directions[i + 1] === 1 ? 1 : -1) * PEG_EXIT_SIDE_OFFSET,
        y: pB.y - PEG_STOP_OFFSET,
      };
      const p1 = { x: p0.x + dirOffset * BEZIER_TANGENT, y: p0.y - BEZIER_TANGENT };
      const p2 = { x: p3.x - dirOffset * BEZIER_APPROACH_X, y: p3.y - BEZIER_APPROACH_Y };

      curves.push({ p0, p1, p2, p3, duration: CANVAS_CONFIG.BASE_BOUNCE_DURATION });
      currentPegIndex = nextPegIndex;
    }

    const pLast = getPegCoordinates(totalRows - 1, currentPegIndex, totalRows);
    const lastDir = directions[totalRows - 1];
    const finalDirOffset = lastDir === 1 ? 1 : -1;

    const p0 = { x: pLast.x + finalDirOffset * PEG_EXIT_SIDE_OFFSET, y: pLast.y - PEG_STOP_OFFSET };
    const bucketX = CANVAS_CONFIG.VIRTUAL_WIDTH / 2 + (ball.bucketIndex - totalRows / 2) * spacingX;
    const p3 = { x: bucketX, y: BUCKET_Y };
    const p1 = { x: p0.x + finalDirOffset * BUCKET_APPROACH_X, y: p0.y - BUCKET_APPROACH_Y_CTRL };
    const p2 = { x: p3.x, y: p3.y - BUCKET_APPROACH_Y_DIST };

    curves.push({ p0, p1, p2, p3, duration: CANVAS_CONFIG.BUCKET_DURATION });

    return curves;
  };

  const getInterpolatedPoint = (curve: BezierCurve, t: number): Coordinate => {
    const mt = 1 - t;
    const mt2 = mt * mt;
    const mt3 = mt2 * mt;
    const t2 = t * t;
    const t3 = t2 * t;
    return {
      x: mt3 * curve.p0.x + 3 * mt2 * t * curve.p1.x + 3 * mt * t2 * curve.p2.x + t3 * curve.p3.x,
      y: mt3 * curve.p0.y + 3 * mt2 * t * curve.p1.y + 3 * mt * t2 * curve.p2.y + t3 * curve.p3.y,
    };
  };

  const spawnParticles = (x: number, y: number, color: string) => {
    for (let i = 0; i < CANVAS_CONFIG.PARTICLE_COUNT; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 3 + 1;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        color,
        alpha: 1,
        decay: Math.random() * 0.03 + 0.02,
      });
    }
  };

  // Subscribe to successful bet mutations. Each new result is enqueued for animation once.
  // useMutationState returns ALL historical successful mutations for this key; mountedAtRef
  // and processedBetIdsRef ensure each bet is animated exactly once per hook mount.
  const betResults = useMutationState({
    filters: { mutationKey: PLACE_BET_MUTATION_KEY, status: "success" },
    select: (mutation) => ({
      bet: mutation.state.data as BetResponse,
      submittedAt: mutation.state.submittedAt,
    }),
  });

  useEffect(() => {
    betResults.forEach(({ bet, submittedAt }) => {
      if (!bet?.betId) return;
      // Ignore mutations that completed before this hook mounted (e.g. stale cache on re-render).
      if (submittedAt < mountedAtRef.current) return;
      if (processedBetIdsRef.current.has(bet.betId)) return;
      processedBetIdsRef.current.add(bet.betId);

      const ball: PlinkoBall = {
        id: bet.betId,
        path: bet.path,
        bucketIndex: bet.bucketIndex,
        multiplier: bet.multiplier,
        payout: bet.payout,
        balanceAfter: bet.balanceAfter,
      };

      activeBallsRef.current.push({
        id: ball.id,
        curves: solveBezierSpline(ball, rowsRef.current),
        currentStep: 0,
        progress: 0,
        color: getRiskColor(riskRef.current),
        glowColor: getRiskGlow(riskRef.current),
        balanceAfter: ball.balanceAfter,
        multiplier: ball.multiplier,
        payout: ball.payout,
      });
    });
  }, [betResults]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationId: number;
    let lastTime = performance.now();

    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      const w = rect?.width || CANVAS_CONFIG.VIRTUAL_WIDTH;
      const h = rect?.height || CANVAS_CONFIG.VIRTUAL_HEIGHT;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.scale(dpr, dpr);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const updateAndRender = (now: number) => {
      const delta = now - lastTime;
      lastTime = now;

      const width = canvas.width / (window.devicePixelRatio || 1);
      const height = canvas.height / (window.devicePixelRatio || 1);
      const scaleX = width / CANVAS_CONFIG.VIRTUAL_WIDTH;
      const scaleY = height / CANVAS_CONFIG.VIRTUAL_HEIGHT;

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.scale(scaleX, scaleY);

      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += CANVAS_CONFIG.GRAVITY_PARTICLE;
        p.alpha -= p.decay;
      });
      particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0);

      activeBallsRef.current.forEach((ball) => {
        const curve = ball.curves[ball.currentStep];
        if (!curve) return;

        const animSpeedMultiplier = animationsEnabledRef.current ? 1 : 12;
        ball.progress += (delta / curve.duration) * animSpeedMultiplier;

        if (ball.progress >= 1) {
          ball.progress = 0;
          ball.currentStep++;

          if (ball.currentStep === 1) {
            flashingPegsRef.current.push({ row: 0, col: 1, startTime: now });
            if (soundEffectsEnabledRef.current) soundManager.playPegSound();
          } else if (ball.currentStep > 1 && ball.currentStep < ball.curves.length) {
            const directions = ball.curves.slice(1, ball.currentStep).map((c) => {
              return c.p3.x > c.p0.x ? 1 : 0;
            });
            let colIndex = 1;
            directions.forEach((dir) => { colIndex += dir; });
            flashingPegsRef.current.push({ row: ball.currentStep - 1, col: colIndex, startTime: now });
            if (soundEffectsEnabledRef.current) soundManager.playPegSound();
          } else if (ball.currentStep === ball.curves.length) {
            flashingBucketsRef.current.push({ index: ball.curves[ball.curves.length - 1].p3.x, startTime: now });
            // ball.multiplier is a float string like "5.6", not a credit value — Number() is safe here.
            spawnParticles(curve.p3.x, curve.p3.y, getBucketColor(Number(ball.multiplier)));
            if (soundEffectsEnabledRef.current) soundManager.playBucketSound(Number(ball.multiplier));
            // Balance is already updated: usePlaceBetMutation.onSuccess wrote balanceAfter into USER_ME_KEY.
            addRecentMultiplier(ball.multiplier);
          }
        }
      });

      activeBallsRef.current = activeBallsRef.current.filter(
        (ball) => ball.currentStep < ball.curves.length,
      );
      flashingPegsRef.current = flashingPegsRef.current.filter(
        (fp) => now - fp.startTime < CANVAS_CONFIG.FLASH_DURATION,
      );
      flashingBucketsRef.current = flashingBucketsRef.current.filter(
        (fb) => now - fb.startTime < CANVAS_CONFIG.FLASH_DURATION,
      );

      for (let r = 0; r <= rows; r++) {
        const numPegs = r + 3;
        for (let c = 0; c < numPegs; c++) {
          const coords = getPegCoordinates(r, c, rows);
          const isFlashing = flashingPegsRef.current.some((fp) => fp.row === r && fp.col === c);

          ctx.beginPath();
          ctx.arc(
            coords.x,
            coords.y,
            isFlashing ? CANVAS_CONFIG.PEG_RADIUS * 1.6 : CANVAS_CONFIG.PEG_RADIUS,
            0,
            Math.PI * 2,
          );

          if (isFlashing) {
            ctx.shadowBlur = 12;
            ctx.shadowColor = COLORS.EMERALD;
            ctx.fillStyle = COLORS.MINT;
          } else {
            ctx.shadowBlur = 0;
            ctx.fillStyle = COLORS.GRAY_PEG;
          }

          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      const spacingX = PEG_SPACING_REFERENCE_WIDTH / (rows + 3);
      buckets.forEach((mult, idx) => {
        const bucketX = CANVAS_CONFIG.VIRTUAL_WIDTH / 2 + (idx - rows / 2) * spacingX;
        const w = spacingX - BUCKET_WIDTH_GAP;
        const isFlashing = flashingBucketsRef.current.some(
          (fb) => Math.abs(fb.index - bucketX) < 1,
        );
        const bucketStyle = getBucketStyle(mult);

        ctx.save();
        if (isFlashing) {
          ctx.shadowBlur = 24;
          ctx.shadowColor = bucketStyle.border;
          ctx.translate(0, -4);
        }

        ctx.fillStyle = bucketStyle.fill;
        ctx.beginPath();
        ctx.roundRect(bucketX - w / 2, BUCKET_Y, w, BUCKET_HEIGHT, 8);
        ctx.fill();

        ctx.strokeStyle = bucketStyle.border;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = bucketStyle.text;
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${mult}x`, bucketX, BUCKET_Y + BUCKET_HEIGHT / 2);

        ctx.restore();
      });

      activeBallsRef.current.forEach((ball) => {
        const curve = ball.curves[ball.currentStep];
        if (!curve) return;
        const pos = getInterpolatedPoint(curve, ball.progress);
        ctx.save();
        ctx.shadowBlur = 16;
        ctx.shadowColor = ball.color;
        ctx.fillStyle = ball.color;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, CANVAS_CONFIG.BALL_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      particlesRef.current.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, PARTICLE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      ctx.restore();
      animationId = requestAnimationFrame(updateAndRender);
    };

    animationId = requestAnimationFrame(updateAndRender);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(animationId);
    };
  }, [rows, risk, buckets, addRecentMultiplier]);

  return { canvasRef };
};
