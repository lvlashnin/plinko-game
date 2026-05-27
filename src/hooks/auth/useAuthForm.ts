"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient, setCookie } from "@/lib/api";
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, GAME_PATH, ERROR_MESSAGES } from "@/lib/constants";
import { USER_ME_KEY } from "@/lib/constants/query-keys";
import type { TokensResponse, AuthPayload } from "@/types/auth";

interface UseAuthFormProps {
  endpoint: string;
  fallbackError: string;
}

export const useAuthForm = ({ endpoint, fallbackError }: UseAuthFormProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const mutation = useMutation({
    mutationFn: (payload: AuthPayload) =>
      apiClient<TokensResponse>(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
        requireAuth: false,
      }),
    onSuccess: (data) => {
      setCookie(ACCESS_TOKEN_KEY, data.accessToken);
      setCookie(REFRESH_TOKEN_KEY, data.refreshToken);
      queryClient.invalidateQueries({ queryKey: USER_ME_KEY });
      router.push(GAME_PATH);
    },
  });

  const validate = (): boolean => {
    let isValid = true;
    setEmailError("");
    setPasswordError("");

    if (!email) {
      setEmailError(ERROR_MESSAGES.EMAIL_REQUIRED);
      isValid = false;
    }
    if (!password) {
      setPasswordError(ERROR_MESSAGES.PASSWORD_REQUIRED);
      isValid = false;
    }

    return isValid;
  };

  const handleEmailChange = (val: string) => setEmail(val);
  const handlePasswordChange = (val: string) => setPassword(val);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    mutation.mutate({ email, password });
  };

  return {
    email,
    password,
    // Aliased for consumers that destructure `isLoading`; no manual state.
    isLoading: mutation.isPending,
    isPending: mutation.isPending,
    // Derived from mutation, not manual state. Falls back to the caller's
    // fallbackError string only when the thrown error has no message.
    error: mutation.error?.message ?? (mutation.isError ? fallbackError : ""),
    emailError,
    passwordError,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
  };
};
