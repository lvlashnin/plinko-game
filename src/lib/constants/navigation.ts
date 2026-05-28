import { Home, Trophy, History, User } from "lucide-react";
import { GAME_PATH, HISTORY_PATH } from "@/lib/constants/routes";
import type { NavItem } from "@/types/navigation";

export const NAV_ITEMS: NavItem[] = [
  { key: "game", label: "Game", icon: Home, path: GAME_PATH },
  { key: "progress", label: "Progress", icon: Trophy, disabled: true },
  { key: "history", label: "History", icon: History, path: HISTORY_PATH },
  { key: "profile", label: "Profile", icon: User, disabled: true },
];
