"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { BetPanel } from "@/components/game/BetPanel";
import { GameBoard } from "@/components/game/GameBoard";
import { getCookie } from "@/lib/api";
import { ACCESS_TOKEN_KEY, LOGIN_PATH } from "@/lib/constants";

export default function GamePage() {
  const router = useRouter();

  useEffect(() => {
    const token = getCookie(ACCESS_TOKEN_KEY);
    if (!token) {
      router.push(LOGIN_PATH);
    }
  }, [router]);

  return (
    <main className="flex h-screen w-screen flex-col-reverse lg:flex-row overflow-hidden bg-[#0b0f19]">
      <section className="w-full lg:w-[340px] h-[480px] lg:h-full flex-shrink-0 z-10 shadow-[8px_0_24px_rgba(0,0,0,0.3)]">
        <BetPanel />
      </section>

      <section className="flex-1 h-full min-w-0">
        <GameBoard />
      </section>
    </main>
  );
}
