"use client";

import React from "react";
import { Pencil } from "lucide-react";
import { useNicknameEdit } from "@/hooks/profile/useNicknameEdit";
import { PROFILE_STRINGS } from "@/lib/constants/profile";

interface NicknameFieldProps {
  nickname: string;
  email: string;
}

export const NicknameField: React.FC<NicknameFieldProps> = React.memo(
  ({ nickname, email }) => {
    const { isEditing, draft, error, start, change, cancel, save, isSaving } =
      useNicknameEdit(nickname);

    if (isEditing) {
      return (
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <input
              value={draft}
              onChange={(e) => change(e.target.value)}
              autoFocus
              className="h-9 rounded-md border border-game-border bg-game-input px-3 text-sm font-semibold text-white focus:border-primary focus:outline-none"
            />
            <button
              onClick={save}
              disabled={isSaving}
              className="rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-70"
            >
              {PROFILE_STRINGS.SAVE}
            </button>
            <button
              onClick={cancel}
              className="rounded-md border border-game-border px-3 py-1.5 text-xs font-semibold text-gray-300 transition-colors hover:text-white"
            >
              {PROFILE_STRINGS.CANCEL}
            </button>
          </div>
          {error && <span className="text-xs text-error">{error}</span>}
        </div>
      );
    }

    return (
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-2">
          <span className="text-base font-black text-white sm:text-lg">{nickname}</span>
          <button
            onClick={start}
            className="text-gray-400 transition-colors hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
        </div>
        <span className="text-xs text-gray-400">{email}</span>
      </div>
    );
  }
);

NicknameField.displayName = "NicknameField";
