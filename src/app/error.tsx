"use client";

import React, { useEffect } from "react";
import { useStatusStore } from "@/lib/store/useStatusStore";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const RootError = ({ error, reset }: ErrorProps) => {
  const lastErrorMessage = useStatusStore((s) => s.lastErrorMessage);
  const clearError = useStatusStore((s) => s.clearError);

  const message = lastErrorMessage ?? error.message ?? "Something went wrong";

  useEffect(() => {
    return () => clearError();
  }, [clearError]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background text-foreground">
      <p className="text-sm text-text-muted">{message}</p>
      <button
        onClick={reset}
        className="rounded-lg bg-emerald px-4 py-2 text-sm font-semibold text-white"
      >
        Try again
      </button>
    </div>
  );
};

export default RootError;
