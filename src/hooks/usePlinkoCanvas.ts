"use client";

import { useRef, useEffect } from "react";
import { useGameStore, PlinkoBall, RiskLevel } from "@/lib/store/useGameStore";
import {
  CANVAS_CONFIG,
  COLORS,
  MULTIPLIERS,
} from "@/lib/constants";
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
  const ballsQueue = useGameStore((state) => state.balls);
  const removeBall = useGameStore((state) => state.removeBall);
  const setBalance = useGameStore((state) => state.setBalance);
  const addRecentMultiplier = useGameStore((state) => state.addRecentMultiplier);
  const config = useGameStore((state) => state.config);
  const animationsEnabled = useGameStore((state) => state.animationsEnabled);
  const soundEffectsEnabled = useGameStore((state) => state.soundEffectsEnabled);
  
  const animationsEnabledRef = useRef(animationsEnabled);
  useEffect(() => {
    animationsEnabledRef.current = animationsEnabled;
  }, [animationsEnabled]);

  const soundEffectsEnabledRef = useRef(soundEffectsEnabled);
  useEffect(() => {
    soundEffectsEnabledRef.current = soundEffectsEnabled;
  }, [soundEffectsEnabled]);

  const activeBallsRef = useRef<RenderBall[]>([]);
  const flashingPegsRef = useRef<FlashingPeg[]>([]);
  const flashingBucketsRef = useRef<FlashingBucket[]>([]);
  const particlesRef = useRef<Particle[]>([]);

  const getBuckets = (): number[] => {
    if (config) {
      const riskUpper = risk.toUpperCase();
      const rowsStr = rows.toString();
      const table = config.payoutTables[riskUpper]?.[rowsStr];
      if (table) {
        return table;
      }
    }
    return MULTIPLIERS[risk]?.[rows] || MULTIPLIERS.low[8];
  };

  const buckets = getBuckets();

  const getBucketStyle = (val: number) => {
    if (val >= 10) {
      return {
        border: "#ef4444",
        text: "#ef4444",
        fill: "rgba(239, 68, 68, 0.15)",
      };
    }
    if (val >= 2) {
      return {
        border: "#f97316",
        text: "#f97316",
        fill: "rgba(249, 115, 22, 0.15)",
      };
    }
    if (val >= 1) {
      return {
        border: "#eab308",
        text: "#eab308",
        fill: "rgba(234, 179, 8, 0.15)",
      };
    }
    if (val >= 0.5) {
      return {
        border: "#22c55e",
        text: "#22c55e",
        fill: "rgba(34, 197, 94, 0.15)",
      };
    }
    return {
      border: "#15803d",
      text: "#22c55e", // Slightly brighter text for perfect legibility on dark background
      fill: "rgba(21, 128, 61, 0.12)",
    };
  };

  const getBucketColor = (val: number): string => {
    return getBucketStyle(val).border;
  };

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
    const startY = 40;
    const endY = 510;
    const dy = (endY - startY) / totalRows;
    const spacingX = 640 / (totalRows + 3);
    const numPegs = r + 3;
    const x = CANVAS_CONFIG.VIRTUAL_WIDTH / 2 + (c - (numPegs - 1) / 2) * spacingX;
    const y = startY + r * dy;
    return { x, y };
  };

  const solveBezierSpline = (ball: PlinkoBall, totalRows: number): BezierCurve[] => {
    const curves: BezierCurve[] = [];
    const directions = ball.path.split("").map((char) => (char === "R" ? 1 : 0));
    
    const startY = 40;
    const endY = 510;
    const dy = (endY - startY) / totalRows;
    const spacingX = 640 / (totalRows + 3);

    const spawnX = CANVAS_CONFIG.VIRTUAL_WIDTH / 2;
    const spawnY = 10;
    const target0 = getPegCoordinates(0, 1, totalRows);
    
    curves.push({
      p0: { x: spawnX, y: spawnY },
      p1: { x: spawnX, y: spawnY + 10 },
      p2: { x: target0.x, y: target0.y - 20 },
      p3: { x: target0.x, y: target0.y - 8.6 },
      duration: CANVAS_CONFIG.SPAWN_DURATION,
    });

    let currentPegIndex = 1;
    for (let i = 0; i < totalRows - 1; i++) {
      const pA = getPegCoordinates(i, currentPegIndex, totalRows);
      const nextDir = directions[i];
      const nextPegIndex = currentPegIndex + nextDir;
      const pB = getPegCoordinates(i + 1, nextPegIndex, totalRows);
      
      const dirOffset = nextDir === 1 ? 1 : -1;
      const p0 = { x: pA.x + dirOffset * 5, y: pA.y - 8.6 };
      const p3 = { x: pB.x + (directions[i + 1] === 1 ? 1 : -1) * 5, y: pB.y - 8.6 };
      const p1 = { x: p0.x + dirOffset * 12, y: p0.y - 12 };
      const p2 = { x: p3.x - dirOffset * 4, y: p3.y - 22 };

      curves.push({ p0, p1, p2, p3, duration: CANVAS_CONFIG.BASE_BOUNCE_DURATION });
      currentPegIndex = nextPegIndex;
    }

    const pLast = getPegCoordinates(totalRows - 1, currentPegIndex, totalRows);
    const lastDir = directions[totalRows - 1];
    const finalDirOffset = lastDir === 1 ? 1 : -1;
    
    const p0 = { x: pLast.x + finalDirOffset * 5, y: pLast.y - 8.6 };
    const bucketX = CANVAS_CONFIG.VIRTUAL_WIDTH / 2 + (ball.bucketIndex - totalRows / 2) * spacingX;
    const bucketY = 565;
    
    const p3 = { x: bucketX, y: bucketY };
    const p1 = { x: p0.x + finalDirOffset * 15, y: p0.y - 10 };
    const p2 = { x: p3.x, y: p3.y - 25 };

    curves.push({ p0, p1, p2, p3, duration: CANVAS_CONFIG.BUCKET_DURATION });

    return curves;
  };

  const getInterpolatedPoint = (curve: BezierCurve, t: number): Coordinate => {
    const mt = 1 - t;
    const mt2 = mt * mt;
    const mt3 = mt2 * mt;
    const t2 = t * t;
    const t3 = t2 * t;

    const x = mt3 * curve.p0.x + 3 * mt2 * t * curve.p1.x + 3 * mt * t2 * curve.p2.x + t3 * curve.p3.x;
    const y = mt3 * curve.p0.y + 3 * mt2 * t * curve.p1.y + 3 * mt * t2 * curve.p2.y + t3 * curve.p3.y;
    
    return { x, y };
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

  useEffect(() => {
    if (ballsQueue.length > 0) {
      ballsQueue.forEach((ball) => {
        const alreadyActive = activeBallsRef.current.some((ab) => ab.id === ball.id);
        if (!alreadyActive) {
          const ballCurves = solveBezierSpline(ball, rows);
          activeBallsRef.current.push({
            id: ball.id,
            curves: ballCurves,
            currentStep: 0,
            progress: 0,
            color: getRiskColor(risk),
            glowColor: getRiskGlow(risk),
            balanceAfter: ball.balanceAfter,
            multiplier: ball.multiplier,
            payout: ball.payout,
          });
        }
      });
    }
  }, [ballsQueue, rows, risk]);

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
            directions.forEach((dir) => {
              colIndex += dir;
            });
            flashingPegsRef.current.push({ row: ball.currentStep - 1, col: colIndex, startTime: now });
            if (soundEffectsEnabledRef.current) soundManager.playPegSound();
          } else if (ball.currentStep === ball.curves.length) {
            flashingBucketsRef.current.push({ index: ball.curves[ball.curves.length - 1].p3.x, startTime: now });
            spawnParticles(curve.p3.x, curve.p3.y, getBucketColor(parseFloat(ball.multiplier)));
            if (soundEffectsEnabledRef.current) soundManager.playBucketSound(parseFloat(ball.multiplier));
            setBalance(ball.balanceAfter);
            addRecentMultiplier(ball.multiplier);
            removeBall(ball.id);
          }
        }
      });

      activeBallsRef.current = activeBallsRef.current.filter((ball) => ball.currentStep < ball.curves.length);
      flashingPegsRef.current = flashingPegsRef.current.filter((fp) => now - fp.startTime < CANVAS_CONFIG.FLASH_DURATION);
      flashingBucketsRef.current = flashingBucketsRef.current.filter((fb) => now - fb.startTime < CANVAS_CONFIG.FLASH_DURATION);

      for (let r = 0; r <= rows; r++) {
        const numPegs = r + 3;
        for (let c = 0; c < numPegs; c++) {
          const coords = getPegCoordinates(r, c, rows);
          const isFlashing = flashingPegsRef.current.some((fp) => fp.row === r && fp.col === c);

          ctx.beginPath();
          ctx.arc(coords.x, coords.y, isFlashing ? CANVAS_CONFIG.PEG_RADIUS * 1.6 : CANVAS_CONFIG.PEG_RADIUS, 0, Math.PI * 2);
          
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

      const spacingX = 640 / (rows + 3);
      buckets.forEach((mult, idx) => {
        const bucketX = CANVAS_CONFIG.VIRTUAL_WIDTH / 2 + (idx - rows / 2) * spacingX;
        const bucketY = 565;
        const w = spacingX - 3.5;
        const h = 32;

        const isFlashing = flashingBucketsRef.current.some((fb) => {
          const matchX = Math.abs(fb.index - bucketX) < 1;
          return matchX;
        });

        const bucketStyle = getBucketStyle(mult);

        ctx.save();
        if (isFlashing) {
          ctx.shadowBlur = 24;
          ctx.shadowColor = bucketStyle.border;
          ctx.translate(0, -4);
        }

        // Draw bucket background fill
        ctx.fillStyle = bucketStyle.fill;
        ctx.beginPath();
        ctx.roundRect(bucketX - w / 2, bucketY, w, h, 8);
        ctx.fill();

        // Draw bucket border outline
        ctx.strokeStyle = bucketStyle.border;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Draw text inside
        ctx.fillStyle = bucketStyle.text;
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(`${mult}x`, bucketX, bucketY + h / 2);
        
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
        ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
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
  }, [rows, risk, buckets]);

  return {
    canvasRef,
  };
}
