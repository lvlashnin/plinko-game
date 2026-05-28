"use client";

import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/constants/navigation";
import type { NavFooterItem } from "@/types/navigation";

export const useNavFooter = (): NavFooterItem[] => {
  const pathname = usePathname();

  return NAV_ITEMS.map((item) => ({
    ...item,
    isActive: !item.disabled && item.path === pathname,
  }));
};
