/** Betting mode: a single manual drop, or an automated sequence of bets. */
export type GameMode = "manual" | "auto";

/** Risk profile selected by the player; determines which payout table applies. */
export type RiskLevel = "low" | "medium" | "high";

/** Dynamic game configuration fetched from the API (allowed rows, bet limits, payouts). */
export interface GameConfig {
  rows: number[];
  risks: string[];
  minBet: string;
  maxBet: string;
  payoutTables: Record<string, Record<string, number[]>>;
}

/** A multiplier from a recently completed round, shown in the history strip. */
export interface RecentMultiplier {
  id: string;
  value: string;
}

/** POST body for placing a bet. `amount` is a BigInt string in minimal units; `risk` is lowercase and uppercased at the call site. */
export interface BetPayload {
  amount: string;
  rows: number;
  risk: RiskLevel;
}

/** A single ball in play, with its resolved drop path and settlement result. */
export interface PlinkoBall {
  id: string;
  path: string;
  bucketIndex: number;
  multiplier: string;
  payout: string;
  balanceAfter: string;
}
