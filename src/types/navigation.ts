import type { LucideIcon } from "lucide-react";

export interface NavItem {
  key: string;
  label: string;
  icon: LucideIcon;
  path?: string;
  disabled?: boolean;
}

export interface NavFooterItem extends NavItem {
  isActive: boolean;
}
