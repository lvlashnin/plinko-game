import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface HistoryHeaderProps {
  backHref: string;
  title: string;
}

export const HistoryHeader: React.FC<HistoryHeaderProps> = React.memo(({ backHref, title }) => {
  return (
    <div className="flex items-center gap-4">
      <Link
        href={backHref}
        className="flex items-center gap-2 bg-[#111928] hover:bg-[#1f2a37] border border-[#1f2a37] hover:border-[#374151] px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-300 hover:text-white transition-all shadow-lg active:scale-95"
      >
        <ArrowLeft className="h-4 w-4 text-[#10b981]" />
        <span>Back to Game</span>
      </Link>
      <h1 className="text-2xl font-black text-white tracking-wide">
        {title}
      </h1>
    </div>
  );
});

HistoryHeader.displayName = "HistoryHeader";
