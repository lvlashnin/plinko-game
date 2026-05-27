"use client";

import React from "react";
import { usePlinkoCanvas } from "@/hooks/game/usePlinkoCanvas";

export const PlinkoCanvas: React.FC = React.memo(() => {
  const { canvasRef } = usePlinkoCanvas();

  return (
    <div className="relative w-full h-full min-h-[360px] flex items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(var(--color-grid-dot)_1.2px,transparent_1.2px)] [background-size:24px_24px] opacity-15" />
      <canvas ref={canvasRef} className="block select-none pointer-events-none max-w-full max-h-full" />
    </div>
  );
});

PlinkoCanvas.displayName = "PlinkoCanvas";
