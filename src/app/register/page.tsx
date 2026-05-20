"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Target } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { apiClient, setCookie } from "@/lib/api";
import { AuthResponse } from "@/types/auth";
import {
  LOGIN_PATH,
  GAME_PATH,
  REGISTER_ENDPOINT,
  ERROR_MESSAGES,
  UI_STRINGS,
  ACCESS_TOKEN_KEY,
  REFRESH_TOKEN_KEY,
} from "@/lib/constants";

export default function RegisterPage() {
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsLoading(true);
    try {
      const data = await apiClient<AuthResponse>(REGISTER_ENDPOINT, {
        method: "POST",
        body: JSON.stringify({ email, password }),
        requireAuth: false,
      });

      setCookie(ACCESS_TOKEN_KEY, data.accessToken);
      setCookie(REFRESH_TOKEN_KEY, data.refreshToken);
      
      router.push(GAME_PATH);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message || ERROR_MESSAGES.REGISTER_FAILED);
      } else {
        setError(ERROR_MESSAGES.REGISTER_FAILED);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      {error && (
        <div className="absolute top-4 right-4 flex items-center gap-2 rounded-md bg-surface p-4 border border-error">
          <span className="text-sm text-foreground">{error}</span>
        </div>
      )}
      
      <div className="w-full max-w-sm rounded-xl bg-surface p-8 shadow-lg border border-border">
        <div className="mb-8 flex flex-col items-center justify-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary">
            <Target className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">{UI_STRINGS.PLINKO}</h1>
          <p className="text-sm text-foreground opacity-70">{UI_STRINGS.CREATE_ACCOUNT_SUB}</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label={UI_STRINGS.EMAIL_LABEL}
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={emailError}
          />
          <Input
            label={UI_STRINGS.PASSWORD_LABEL}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={passwordError}
          />
          
          <div className="mt-2">
            <Button
              type="submit"
              isLoading={isLoading}
              loadingText={UI_STRINGS.CREATING_ACCOUNT}
            >
              {UI_STRINGS.SIGN_UP}
            </Button>
          </div>
        </form>

        <div className="mt-6 text-center text-sm text-foreground opacity-70">
          {UI_STRINGS.HAS_ACCOUNT}{" "}
          <Link href={LOGIN_PATH} className="font-medium text-primary hover:text-primary-hover transition-colors">
            {UI_STRINGS.SIGN_IN}
          </Link>
        </div>
      </div>
      
      <div className="mt-8 text-xs text-foreground opacity-50">
        By continuing, you agree to our Terms and Privacy Policy
      </div>
    </div>
  );
}
