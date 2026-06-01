"use client";

import Link from "next/link";
import { Target } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useAuthForm } from "@/hooks/auth/useAuthForm";
import {
  LOGIN_PATH,
  REGISTER_ENDPOINT,
  ERROR_MESSAGES,
  UI_STRINGS,
} from "@/lib/constants";

const RegisterPage = () => {
  const {
    email,
    password,
    isLoading,
    error,
    emailError,
    passwordError,
    handleEmailChange,
    handlePasswordChange,
    handleSubmit,
  } = useAuthForm({
    endpoint: REGISTER_ENDPOINT,
    fallbackError: ERROR_MESSAGES.REGISTER_FAILED,
  });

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
            onChange={(e) => handleEmailChange(e.target.value)}
            error={emailError}
          />
          <Input
            label={UI_STRINGS.PASSWORD_LABEL}
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => handlePasswordChange(e.target.value)}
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
        {UI_STRINGS.TERMS_PRIVACY}
      </div>
    </div>
  );
};

export default RegisterPage;
