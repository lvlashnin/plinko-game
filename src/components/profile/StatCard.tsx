import React from "react";

interface StatCardProps {
  label: string;
  value: string;
}

export const StatCard: React.FC<StatCardProps> = React.memo(
  ({ label, value }) => (
    <div className="w-full bg-game-surface border border-game-border rounded-xl p-5 shadow-md">
      <span className="block text-[11px] font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      <span className="mt-1 block text-xl font-black text-white">{value}</span>
    </div>
  )
);

StatCard.displayName = "StatCard";
