"use client";

import React from "react";
import { BetPanel } from "@/components/game/BetPanel";
import { GameBoard } from "@/components/game/GameBoard";
import { SettingsModal } from "@/components/game/SettingsModal";
import { useMediaQuery } from "@/hooks/ui/useMediaQuery";
import { LG_MEDIA_QUERY } from "@/lib/constants/ui";

const DesktopLayout: React.FC = () => (
  <main className="flex h-full w-full flex-row overflow-hidden bg-game-bg">
    <section className="w-[340px] h-full flex-shrink-0 z-10 shadow-[8px_0_24px_rgba(0,0,0,0.3)]">
      <BetPanel variant="sidebar" />
    </section>

    <section className="flex-1 h-full min-w-0">
      <GameBoard />
    </section>

    <SettingsModal />
  </main>
);

const MobileLayout: React.FC = () => (
  <main className="relative flex h-full w-full flex-col overflow-hidden bg-game-bg">
    <section className="flex-1 min-h-0">
      <GameBoard />
    </section>

    {/* BetPanel renders the always-visible bar + the modal overlay, staying
        mounted so the auto-bet loop keeps running while the modal is closed */}
    <section className="flex-shrink-0 z-10">
      <BetPanel variant="mobile" />
    </section>

    <SettingsModal />
  </main>
);

const GamePage: React.FC = () => {
  const isDesktop = useMediaQuery(LG_MEDIA_QUERY);

  return isDesktop ? <DesktopLayout /> : <MobileLayout />;
};

export default GamePage;
