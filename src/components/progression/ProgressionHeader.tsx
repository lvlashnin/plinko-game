"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, LogOut } from "lucide-react";
import { logout } from "@/lib/api";
import { GAME_PATH, UI_STRINGS } from "@/lib/constants";
import { PROGRESSION_STRINGS } from "@/lib/constants/progression";

export const ProgressionHeader: React.FC = React.memo(() => {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <Link
          href={GAME_PATH}
          className="flex items-center justify-center bg-game-surface hover:bg-game-border border border-game-border hover:border-game-border-hover p-2.5 rounded-xl text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
        >
          <ArrowLeft className="h-4 w-4 text-primary" />
        </Link>
        <h1 className="text-2xl font-black text-white tracking-wide">
          {PROGRESSION_STRINGS.TITLE}
        </h1>
      </div>

      <button
        onClick={logout}
        className="flex items-center gap-2 bg-game-surface hover:bg-game-border border border-game-border hover:border-game-border-hover px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
      >
        <LogOut className="h-4 w-4 text-primary" />
        <span>{UI_STRINGS.LOGOUT}</span>
      </button>
    </div>
  );
});

ProgressionHeader.displayName = "ProgressionHeader";
