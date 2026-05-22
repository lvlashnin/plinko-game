"use client";

import React from "react";
import { useGameStore } from "@/lib/store/useGameStore";
import { formatCredits } from "@/lib/utils";

const MULTIPLIERS: Record<string, Record<number, number[]>> = {
  low: {
    8: [5.6, 1.6, 1.1, 1.0, 0.5, 1.0, 1.1, 1.6, 5.6],
    9: [5.6, 2.0, 1.6, 1.0, 0.7, 0.7, 1.0, 1.6, 2.0, 5.6],
    10: [8.9, 3.0, 1.4, 1.1, 1.0, 0.5, 1.0, 1.1, 1.4, 3.0, 8.9],
    11: [8.9, 3.0, 1.7, 1.4, 1.0, 0.7, 0.7, 1.0, 1.4, 1.7, 3.0, 8.9],
    12: [10, 4.0, 2.0, 1.6, 1.1, 1.0, 0.5, 1.0, 1.1, 1.6, 2.0, 4.0, 10],
    13: [10, 4.0, 3.0, 2.0, 1.4, 1.0, 0.7, 0.7, 1.4, 2.0, 3.0, 4.0, 10],
    14: [12, 5.2, 3.0, 2.0, 1.6, 1.0, 0.6, 0.6, 1.0, 1.6, 2.0, 3.0, 5.2, 12],
    15: [12, 5.2, 4.0, 3.0, 2.0, 1.1, 0.7, 0.7, 1.1, 2.0, 3.0, 4.0, 5.2, 12],
    16: [16, 9.0, 2.0, 1.4, 1.2, 1.1, 1.0, 0.5, 1.0, 1.1, 1.2, 1.4, 2.0, 9.0, 16],
  },
  medium: {
    8: [13, 3.0, 1.3, 0.7, 0.4, 0.7, 1.3, 3.0, 13],
    9: [18, 4.0, 1.7, 0.9, 0.5, 0.5, 0.9, 1.7, 4.0, 18],
    10: [22, 5.0, 2.0, 1.4, 0.6, 0.4, 0.6, 1.4, 2.0, 5.0, 22],
    11: [24, 6.0, 3.0, 1.8, 0.7, 0.5, 0.5, 0.7, 1.8, 3.0, 6.0, 24],
    12: [33, 11, 4.0, 2.0, 1.1, 0.6, 0.3, 0.6, 1.1, 2.0, 4.0, 11, 33],
    13: [43, 13, 6.0, 3.0, 1.3, 0.7, 0.4, 0.4, 0.7, 1.3, 3.0, 6.0, 13, 43],
    14: [58, 15, 7.0, 4.0, 1.9, 1.0, 0.5, 0.2, 0.5, 1.0, 1.9, 4.0, 7.0, 15, 58],
    15: [88, 18, 9.0, 5.0, 2.5, 1.3, 0.5, 0.3, 0.3, 0.5, 1.3, 2.5, 5.0, 9.0, 18, 88],
    16: [110, 41, 15, 7.0, 4.0, 2.0, 1.0, 0.5, 1.0, 2.0, 4.0, 7.0, 15, 41, 110],
  },
  high: {
    8: [29, 4.0, 1.5, 0.3, 0.2, 0.3, 1.5, 4.0, 29],
    9: [43, 7.0, 2.0, 0.6, 0.2, 0.2, 0.6, 2.0, 7.0, 43],
    10: [76, 10, 3.0, 0.9, 0.3, 0.2, 0.3, 0.9, 3.0, 10, 76],
    11: [120, 14, 4.3, 1.4, 0.4, 0.2, 0.2, 0.4, 1.4, 4.3, 14, 120],
    12: [170, 24, 8.1, 2.0, 0.7, 0.2, 0.2, 0.2, 0.7, 2.0, 8.1, 24, 170],
    13: [260, 37, 11, 4.0, 1.0, 0.2, 0.2, 0.2, 0.2, 1.0, 4.0, 11, 37, 260],
    14: [420, 56, 18, 5.0, 1.9, 0.3, 0.2, 0.2, 0.2, 1.9, 5.0, 18, 56, 420],
    15: [620, 83, 27, 8.0, 3.0, 0.5, 0.2, 0.2, 0.2, 0.2, 0.5, 3.0, 8.0, 27, 83, 620],
    16: [1000, 130, 26, 9.0, 4.0, 2.0, 0.2, 0.2, 0.2, 2.0, 4.0, 9.0, 26, 130, 1000],
  },
};

export const GameBoard: React.FC = () => {
  const rows = useGameStore((state) => state.rows);
  const risk = useGameStore((state) => state.risk);
  const balance = useGameStore((state) => state.balance);

  const buckets = MULTIPLIERS[risk]?.[rows] || MULTIPLIERS.low[8];

  const getMultiplierColor = (val: number) => {
    if (val >= 10) return "bg-[#ef4444] border-[#f87171] text-white";
    if (val >= 2) return "bg-[#f97316] border-[#fb923c] text-white";
    if (val >= 1) return "bg-[#facc15] border-[#fde047] text-slate-900";
    return "bg-[#22c55e] border-[#4ade80] text-slate-900";
  };

  return (
    <div className="flex h-full w-full flex-col items-center justify-between bg-[#0b0f19] p-6 lg:p-8">
      <div className="flex w-full justify-between items-center lg:justify-end gap-4 border-b border-[#1f2a37]/50 pb-4 mb-4">
        <h1 className="text-xl font-bold text-white tracking-wide lg:hidden">Plinko</h1>
        <div className="flex items-center gap-2 bg-[#111928] border border-[#1f2a37] px-4 py-2 rounded-xl shadow-lg">
          <span className="text-xs font-semibold text-gray-400 uppercase">Balance</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] shadow-[0_0_8px_#10b981]" />
            <span className="font-extrabold text-sm text-[#f9fafb]">
              {formatCredits(balance)}
            </span>
          </div>
        </div>
      </div>

      <div className="relative flex flex-1 w-full max-w-[650px] flex-col items-center justify-center p-4">
        
        <div className="absolute inset-0 bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:16px_16px] opacity-25" />

        <div className="relative w-full flex-1 flex items-center justify-center min-h-[300px]">
          <svg
            className="w-full max-h-[460px] drop-shadow-[0_10px_20px_rgba(0,0,0,0.4)]"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {Array.from({ length: rows + 1 }).map((_, r) => {
              const numPegs = r + 3;
              const y = 8 + (r / (rows + 1)) * 80;
              return Array.from({ length: numPegs }).map((_, c) => {
                const spacing = 80 / (rows + 3);
                const x = 50 + (c - (numPegs - 1) / 2) * spacing;
                return (
                  <circle
                    key={`peg-${r}-${c}`}
                    cx={x}
                    cy={y}
                    r="1.0"
                    className="fill-[#9ca3af] hover:fill-[#10b981] transition-all duration-300 shadow-[0_0_6px_rgba(255,255,255,0.6)] cursor-pointer"
                  />
                );
              });
            })}
          </svg>

          <div className="absolute pointer-events-none select-none text-center">
            <span className="block text-[44px] font-black tracking-widest text-slate-800/15 uppercase">
              Plinko
            </span>
            <span className="block text-xs font-bold tracking-wider text-slate-700/25 uppercase">
              {risk} risk / {rows} rows
            </span>
          </div>
        </div>

        <div className="w-full mt-4">
          <div className="flex gap-1 justify-between select-none">
            {buckets.map((mult, idx) => (
              <div
                key={`bucket-${idx}`}
                className={`flex-1 flex flex-col items-center justify-center rounded-lg border-b-4 py-2.5 text-center transition-all duration-300 font-extrabold text-[10px] sm:text-xs shadow-md transform hover:scale-[1.08] hover:-translate-y-1 ${getMultiplierColor(
                  mult
                )}`}
              >
                <span>{mult}x</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div className="w-full max-w-[650px] border-t border-[#1f2a37]/50 pt-4 flex items-center gap-3">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
          History:
        </span>
        <div className="flex gap-1.5 overflow-hidden">
          <span className="bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/25 px-2 py-0.5 rounded text-xs font-bold">
            1.1x
          </span>
          <span className="bg-[#facc15]/10 text-[#facc15] border border-[#facc15]/25 px-2 py-0.5 rounded text-xs font-bold">
            2.0x
          </span>
          <span className="bg-[#22c55e]/10 text-[#22c55e] border border-[#22c55e]/25 px-2 py-0.5 rounded text-xs font-bold">
            0.5x
          </span>
          <span className="bg-[#ef4444]/10 text-[#ef4444] border border-[#ef4444]/25 px-2 py-0.5 rounded text-xs font-bold">
            13x
          </span>
          <span className="text-gray-600 text-xs self-center">...</span>
        </div>
      </div>
    </div>
  );
};
