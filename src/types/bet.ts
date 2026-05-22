export interface BetSeedRef {
  serverSeedHash: string;
  clientSeed: string;
  nonce: number;
}

export interface BetResponse {
  betId: string;
  amount: string;
  rows: number;
  risk: Record<string, unknown>;
  path: string;
  bucketIndex: number;
  multiplier: string;
  payout: string;
  balanceAfter: string;
  seed?: BetSeedRef;
  createdAt?: string;
}

export interface BetListResponse {
  items: BetResponse[];
  nextCursor: string | null;
}
