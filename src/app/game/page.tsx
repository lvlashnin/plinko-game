"use client";

import React from "react";
import { BetPanel } from "@/components/game/BetPanel";
import { GameBoard } from "@/components/game/GameBoard";
import { SettingsModal } from "@/components/game/SettingsModal";

const GamePage = () => {
  return (
    <main className="flex h-screen w-screen flex-col-reverse lg:flex-row overflow-hidden bg-[#0b0f19]">
      <section className="w-full lg:w-[340px] h-[480px] lg:h-full flex-shrink-0 z-10 shadow-[8px_0_24px_rgba(0,0,0,0.3)]">
        <BetPanel />
      </section>

      <section className="flex-1 h-full min-w-0">
        <GameBoard />
      </section>

      <SettingsModal />
    </main>
  );
};

export default GamePage;

