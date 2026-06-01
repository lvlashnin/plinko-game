import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { UI_STRINGS } from "@/lib/constants";

interface HistoryHeaderProps {
  backHref: string;
  title: string;
}

export const HistoryHeader: React.FC<HistoryHeaderProps> = React.memo(({ backHref, title }) => {
  return (
    <div className="flex items-center gap-4">
      <Link
        href={backHref}
        className="flex items-center gap-2 bg-game-surface hover:bg-game-border border border-game-border hover:border-game-border-hover px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
      >
        <ArrowLeft className="h-4 w-4 text-primary" />
        <span>{UI_STRINGS.BACK_TO_GAME}</span>
      </Link>
      <h1 className="text-2xl font-black text-white tracking-wide">
        {title}
      </h1>
    </div>
  );
});

HistoryHeader.displayName = "HistoryHeader";
