"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import { PROFILE_ME_ENDPOINT } from "@/lib/constants";
import { PROFILE_KEY, USER_ME_KEY } from "@/lib/constants/query-keys";
import {
  NICKNAME_MIN_LENGTH,
  NICKNAME_MAX_LENGTH,
  NICKNAME_PATTERN,
  PROFILE_STRINGS,
} from "@/lib/constants/profile";
import type { ProfileResponse, UpdateNicknamePayload } from "@/types/profile";

const PATCH_METHOD = "PATCH";

export const useNicknameEdit = (currentNickname: string) => {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(currentNickname);
  const [error, setError] = useState("");

  const mutation = useMutation({
    mutationFn: (payload: UpdateNicknamePayload) =>
      apiClient<ProfileResponse>(PROFILE_ME_ENDPOINT, {
        method: PATCH_METHOD,
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PROFILE_KEY });
      queryClient.invalidateQueries({ queryKey: USER_ME_KEY });
      setIsEditing(false);
      setError("");
    },
    onError: (err: Error) => setError(err.message),
  });

  const start = () => {
    setDraft(currentNickname);
    setError("");
    setIsEditing(true);
  };

  const cancel = () => {
    setError("");
    setIsEditing(false);
  };

  const change = (value: string) => setDraft(value);

  const save = () => {
    if (mutation.isPending) return;
    const trimmed = draft.trim();
    if (
      trimmed.length < NICKNAME_MIN_LENGTH ||
      trimmed.length > NICKNAME_MAX_LENGTH ||
      !NICKNAME_PATTERN.test(trimmed)
    ) {
      setError(PROFILE_STRINGS.NICKNAME_INVALID);
      return;
    }
    mutation.mutate({ nickname: trimmed });
  };

  return {
    isEditing,
    draft,
    error,
    start,
    change,
    cancel,
    save,
    isSaving: mutation.isPending,
  };
};
