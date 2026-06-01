"use client";

import { useGameStore } from "@/lib/store/useGameStore";

interface BetPanelModal {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

export const useBetPanelModal = (): BetPanelModal => {
  const isOpen = useGameStore((state) => state.isBetPanelOpen);
  const setIsBetPanelOpen = useGameStore((state) => state.setIsBetPanelOpen);

  return {
    isOpen,
    open: () => setIsBetPanelOpen(true),
    close: () => setIsBetPanelOpen(false),
  };
};
