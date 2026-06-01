import { Home, Trophy, History, User } from "lucide-react";
import {
  GAME_PATH,
  HISTORY_PATH,
  PROGRESS_PATH,
  PROFILE_PATH,
} from "@/lib/constants/routes";
import type { NavItem } from "@/types/navigation";

export const NAV_ITEMS: NavItem[] = [
  { key: "game", label: "Game", icon: Home, path: GAME_PATH },
  { key: "progress", label: "Progress", icon: Trophy, path: PROGRESS_PATH },
  { key: "history", label: "History", icon: History, path: HISTORY_PATH },
  { key: "profile", label: "Profile", icon: User, path: PROFILE_PATH },
];
