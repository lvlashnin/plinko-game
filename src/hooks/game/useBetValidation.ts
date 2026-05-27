"use client";

import { parseCredits } from "@/lib/utils";
import { ERROR_MESSAGES } from "@/lib/constants";

// Pure validation: `amount` is the raw credit input ("1.50"); `balance` is the
// API value (BigInt string in minimal units). All comparisons are BigInt.
export const useBetValidation = (amount: string, balance: string): string | null => {
  const bet = parseCredits(amount);
  if (bet <= 0n) return ERROR_MESSAGES.INVALID_BET_AMOUNT;
  if (bet > BigInt(balance)) return ERROR_MESSAGES.INSUFFICIENT_BALANCE;
  return null;
};
