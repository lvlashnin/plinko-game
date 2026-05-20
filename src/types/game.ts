export interface GameConfigResponse {
  rows: number[];
  risks: Record<string, unknown>[];
  minBet: string;
  maxBet: string;
  payoutTables: Record<string, Record<string, number[]>>;
}
