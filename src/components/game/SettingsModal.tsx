"use client";

import React from "react";
import { X, Volume2, Zap } from "lucide-react";
import { useGameStore } from "@/lib/store/useGameStore";

export const SettingsModal: React.FC = () => {
  const {
    isSettingsOpen,
    setIsSettingsOpen,
    soundEffectsEnabled,
    setSoundEffectsEnabled,
    animationsEnabled,
    setAnimationsEnabled,
  } = useGameStore();

  if (!isSettingsOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs select-none p-4">
      {/* Backdrop tap to close */}
      <div 
        className="absolute inset-0 cursor-default" 
        onClick={() => setIsSettingsOpen(false)} 
      />

      {/* Modal Card */}
      <div className="relative w-full max-w-sm rounded-2xl bg-[#182030] border border-[#2a3547] p-6 shadow-2xl z-10 animate-scaleUp">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide">Settings</h2>
            <p className="text-xs text-gray-400 mt-1">Customize your gaming experience</p>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="rounded-lg p-1.5 text-gray-400 hover:text-white hover:bg-[#222d42] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Settings Body */}
        <div className="flex flex-col gap-6 mb-6">
          {/* Sound Effects Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10b981]/10 text-[#10b981]">
                <Volume2 className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Sound Effects</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">Play sound effects during gameplay</p>
              </div>
            </div>
            <button
              onClick={() => setSoundEffectsEnabled(!soundEffectsEnabled)}
              type="button"
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                soundEffectsEnabled ? "bg-[#10b981]" : "bg-gray-700"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  soundEffectsEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Animations Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10b981]/10 text-[#10b981]">
                <Zap className="h-4.5 w-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Animations</h3>
                <p className="text-[11px] text-gray-400 mt-0.5">Enable smooth ball animations</p>
              </div>
            </div>
            <button
              onClick={() => setAnimationsEnabled(!animationsEnabled)}
              type="button"
              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                animationsEnabled ? "bg-[#10b981]" : "bg-gray-700"
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                  animationsEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="border-t border-[#2a3547] pt-4 flex flex-col gap-1 text-[10px] font-medium text-gray-500">
          <div>Version: <span className="text-gray-400">1.0.0</span></div>
          <div>Mode: <span className="text-[#10b981]">Demo (Mock API)</span></div>
        </div>
      </div>
    </div>
  );
};
