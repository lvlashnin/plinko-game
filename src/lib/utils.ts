const MINIMAL_UNITS_PER_CREDIT = 1_000_000n;
const MAX_FRACTION_LENGTH = 6;
const DISPLAY_FRACTION_LENGTH = 2;
const PAD_CHARACTER = "0";
const DECIMAL_SEPARATOR = ".";
const ZERO_CREDITS_STRING = "0.00";
const ZERO_CREDITS_BIGINT = 0n;
const FRACTION_PADDING_STRING = "000000";
const CLASS_SEPARATOR = " ";
const THOUSANDS_SEPARATOR_REGEX = /[, ]/g;

export const formatCredits = (raw: string): string => {
  if (!raw) return ZERO_CREDITS_STRING;
  try {
    const v = BigInt(raw);
    const whole = v / MINIMAL_UNITS_PER_CREDIT;
    const frac = (v % MINIMAL_UNITS_PER_CREDIT).toString().padStart(MAX_FRACTION_LENGTH, PAD_CHARACTER).slice(0, DISPLAY_FRACTION_LENGTH);
    return `${whole.toLocaleString("en-US")}${DECIMAL_SEPARATOR}${frac}`;
  } catch {
    return ZERO_CREDITS_STRING;
  }
}

export const parseCredits = (input: string): bigint => {
  if (!input) return ZERO_CREDITS_BIGINT;
  try {
    const [w, f = ""] = input.replace(THOUSANDS_SEPARATOR_REGEX, "").split(DECIMAL_SEPARATOR);
    const whole = BigInt(w || "0") * MINIMAL_UNITS_PER_CREDIT;
    const frac = BigInt((f + FRACTION_PADDING_STRING).slice(0, MAX_FRACTION_LENGTH));
    return whole + frac;
  } catch {
    return ZERO_CREDITS_BIGINT;
  }
}

export const cn = (...classes: (string | undefined | null | false)[]) => {
  return classes.filter(Boolean).join(CLASS_SEPARATOR);
}
