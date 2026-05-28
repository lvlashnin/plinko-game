"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GAME_PATH } from "@/lib/constants";
import { PROFILE_STRINGS } from "@/lib/constants/profile";

export const ProfileHeader: React.FC = React.memo(() => (
  <div className="flex items-center gap-4">
    <Link
      href={GAME_PATH}
      className="flex items-center justify-center bg-game-surface hover:bg-game-border border border-game-border hover:border-game-border-hover p-2.5 rounded-xl text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
    >
      <ArrowLeft className="h-4 w-4 text-primary" />
    </Link>
    <h1 className="text-2xl font-black text-white tracking-wide">
      {PROFILE_STRINGS.TITLE}
    </h1>
  </div>
));

ProfileHeader.displayName = "ProfileHeader";
