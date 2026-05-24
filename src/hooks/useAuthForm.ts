"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient, setCookie } from "@/lib/api";
import {
  ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
  GAME_PATH,
  ERROR_MESSAGES,
} from "@/lib/constants";

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
}

interface UseAuthFormProps {
  endpoint: string;
  fallbackError: string;
}

export const useAuthForm = ({ endpoint, fallbackError }: UseAuthFormProps) => {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const validate = () => {
    let isValid = true;
    setEmailError("");
    setPasswordError("");
    setError("");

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

  const handleEmailChange = (val: string) => {
    setEmail(val);
  };

  const handlePasswordChange = (val: string) => {
    setPassword(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const data = await apiClient<AuthResponse>(endpoint, {
        method: "POST",
        body: JSON.stringify({ email, password }),
        requireAuth: false,
      });

      setCookie(ACCESS_TOKEN_KEY, data.accessToken);
      setCookie(REFRESH_TOKEN_KEY, data.refreshToken);
      
      router.push(GAME_PATH);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || fallbackError);
      } else {
        setError(fallbackError);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    email,
    password,
    isLoading,
    error,
    emailError,
    passwordError,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
  };
}
