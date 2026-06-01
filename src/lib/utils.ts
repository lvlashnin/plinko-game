import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MINIMAL_UNITS_PER_CREDIT, CREDIT_DECIMAL_PLACES } from "@/lib/constants/game";
import { PROGRESS_PERCENT_MAX, PROGRESS_PERCENT_MIN } from "@/lib/constants/progression";

const ZERO_CREDITS_STRING = "0.00";
const ZERO_CREDITS_BIGINT = 0n;
const THOUSANDS_SEPARATOR_REGEX = /[, ]/g;

export const cn = (...inputs: ClassValue[]): string => twMerge(clsx(inputs));

export const formatCredits = (raw: string): string => {
  if (!raw) return ZERO_CREDITS_STRING;
  try {
    const v = BigInt(raw);
    const whole = v / MINIMAL_UNITS_PER_CREDIT;
    const frac = (v % MINIMAL_UNITS_PER_CREDIT)
      .toString()
      .padStart(CREDIT_DECIMAL_PLACES, "0")
      .slice(0, 2);
    return `${whole.toLocaleString("en-US")}.${frac}`;
  } catch {
    return ZERO_CREDITS_STRING;
  }
};

export const parseCredits = (input: string): bigint => {
  if (!input) return ZERO_CREDITS_BIGINT;
  try {
    const sanitized = input.replace(THOUSANDS_SEPARATOR_REGEX, "").trim();
    const [w, f = ""] = sanitized.split(".");
    const fractionPadded = f.padEnd(CREDIT_DECIMAL_PLACES, "0").slice(0, CREDIT_DECIMAL_PLACES);
    return BigInt(w || "0") * MINIMAL_UNITS_PER_CREDIT + BigInt(fractionPadded);
  } catch {
    return ZERO_CREDITS_BIGINT;
  }
};

export const formatBetTime = (isoString?: string): string => {
  if (!isoString) return "";
  try {
    const date = new Date(isoString);
    const pad = (n: number) => n.toString().padStart(2, "0");
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}, ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  } catch {
    return "";
  }
};

export const formatMonthYear = (isoString?: string): string => {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

export const getRiskString = (risk: unknown): string => {
  if (!risk) return "";
  if (typeof risk === "string") return risk.toUpperCase();
  if (typeof risk === "object") {
    const r = risk as Record<string, unknown>;
    return String(r.name ?? r.key ?? r.value ?? "").toUpperCase();
  }
  return "";
};

export const getProgressPercent = (progress: number, target: number): number => {
  if (target <= 0) return PROGRESS_PERCENT_MIN;
  const pct = (progress / target) * PROGRESS_PERCENT_MAX;
  return Math.min(PROGRESS_PERCENT_MAX, Math.max(PROGRESS_PERCENT_MIN, pct));
};
