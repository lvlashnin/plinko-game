"use client";

import React from "react";
import { Settings, X, SlidersHorizontal } from "lucide-react";
import { useBetPanel } from "@/hooks/game/useBetPanel";
import { useBetPanelModal } from "@/hooks/game/useBetPanelModal";
import { useGameStore } from "@/lib/store/useGameStore";
import { BetForm } from "./BetForm";
import { BetActionButton } from "./BetActionButton";
import { BetModeToggle } from "./BetModeToggle";
import { BET_SUMMARY_SEPARATOR, ROWS_UNIT_LABEL } from "@/lib/constants/bet-panel";

const MemoizedSettings = React.memo(Settings);
const MemoizedX = React.memo(X);
const MemoizedSliders = React.memo(SlidersHorizontal);

type BetPanelVariant = "sidebar" | "mobile";

interface BetPanelProps {
  variant?: BetPanelVariant;
}

const SettingsGear: React.FC = () => {
  const setIsSettingsOpen = useGameStore((state) => state.setIsSettingsOpen);

  return (
    <div className="flex items-center justify-end border-t border-[#1f2a37] pt-4 mt-6 text-[#4b5563]">
      <button
        onClick={() => setIsSettingsOpen(true)}
        className="hover:text-white transition-colors cursor-pointer"
      >
        <MemoizedSettings className="h-4.5 w-4.5" />
      </button>
    </div>
  );
};

export const BetPanel: React.FC<BetPanelProps> = ({ variant = "sidebar" }) => {
  const controller = useBetPanel();
  const { isOpen, open, close } = useBetPanelModal();

  const {
    mode,
    betAmount,
    risk,
    rows,
    isPlaying,
    isAnimating,
    isManualDisabled,
    localAutoCount,
    autoBetsCount,
    handleAction,
    handleModeChange,
  } = controller;

  const renderActionButton = (onAction: () => void) => (
    <BetActionButton
      mode={mode}
      isPlaying={isPlaying}
      isAnimating={isAnimating}
      isManualDisabled={isManualDisabled}
      autoBetsCount={autoBetsCount}
      localAutoCount={localAutoCount}
      onAction={onAction}
    />
  );

  // In the mobile modal, starting a round (Bet / Start Auto) closes the modal first
  // so the board animation is visible. A Stop press keeps things as-is.
  const handleModalAction = () => {
    if (!isPlaying) close();
    handleAction();
  };

  if (variant === "sidebar") {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#111928] border-r border-[#1f2a37] p-5 text-white select-none">
        <div className="flex flex-col gap-5">
          <BetForm controller={controller} />
          {renderActionButton(handleAction)}
        </div>
        <SettingsGear />
      </div>
    );
  }

  return (
    <>
      <div className="p-3 text-white select-none">
        <div className="flex flex-col gap-3 rounded-2xl bg-game-surface border border-game-border p-3 shadow-lg">
          <button
            onClick={open}
            className="flex w-full items-center justify-start gap-2 px-1 text-sm font-medium text-gray-300 hover:text-white transition-colors cursor-pointer"
          >
            <MemoizedSliders className="h-4 w-4 text-gray-400" />
            <span className="text-white">{betAmount}</span>
            <span className="text-[#4b5563]">{BET_SUMMARY_SEPARATOR}</span>
            <span className="uppercase text-white">{risk}</span>
            <span className="text-[#4b5563]">{BET_SUMMARY_SEPARATOR}</span>
            <span className="text-white">
              {rows} {ROWS_UNIT_LABEL}
            </span>
          </button>
          {renderActionButton(handleAction)}
        </div>
      </div>

      {isOpen && (
        <div className="absolute inset-0 z-50 select-none">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            onClick={close}
          />
          <div className="absolute inset-y-0 left-0 z-10 w-[85%] max-w-sm overflow-y-auto bg-[#111928] border-r border-[#1f2a37] p-5 text-white animate-scaleUp">
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <BetModeToggle
                  mode={mode}
                  disabled={isPlaying || isAnimating}
                  onModeChange={handleModeChange}
                  className="flex-1"
                />
                <button
                  onClick={close}
                  aria-label="Close"
                  className="flex-shrink-0 rounded-lg bg-[#1f2a37] p-2 text-gray-400 hover:bg-[#374151] hover:text-white transition-colors cursor-pointer"
                >
                  <MemoizedX className="h-5 w-5" />
                </button>
              </div>
              <BetForm controller={controller} showModeToggle={false} />
              {renderActionButton(handleModalAction)}
            </div>
            <SettingsGear />
          </div>
        </div>
      )}
    </>
  );
};
