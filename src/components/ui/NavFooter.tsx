"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useNavFooter } from "@/hooks/ui/useNavFooter";
import type { NavFooterItem } from "@/types/navigation";

const NavFooterTab: React.FC<{ item: NavFooterItem }> = ({ item }) => {
  const Icon = item.icon;

  const className = cn(
    "relative flex flex-col items-center gap-1 px-4 py-1 text-xs font-medium transition-colors select-none",
    item.isActive ? "text-primary" : "text-gray-400 hover:text-white",
    item.disabled && "cursor-not-allowed text-gray-600 hover:text-gray-600"
  );

  const content = (
    <>
      {item.isActive && (
        <span className="absolute inset-x-0 -top-2.5 h-0.5 rounded-full bg-primary" />
      )}
      <Icon className="h-5 w-5" />
      <span>{item.label}</span>
    </>
  );

  if (item.disabled || !item.path) {
    return (
      <span className={className} aria-disabled="true">
        {content}
      </span>
    );
  }

  return (
    <Link href={item.path} className={className}>
      {content}
    </Link>
  );
};

export const NavFooter: React.FC = () => {
  const items = useNavFooter();

  return (
    <nav className="w-full flex-shrink-0 border-t border-game-border bg-game-surface px-2 py-2.5">
      <div className="mx-auto flex w-full max-w-[890px] items-center justify-around">
        {items.map((item) => (
          <NavFooterTab key={item.key} item={item} />
        ))}
      </div>
    </nav>
  );
};
