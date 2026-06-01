// Query key constants — all TanStack Query keys are declared here.
// Keys are arrays so invalidateQueries can match by prefix.
// Pattern: most general scope first → narrow right.
// Example: ['bets'] invalidates history, detail, and infinite caches in one call.

export const USER_ME_KEY = ["user", "me"] as const;
export const GAME_CONFIG_KEY = ["game", "config"] as const;
export const PROGRESSION_KEY = ["progression", "me"] as const;
export const PROFILE_KEY = ["profile", "me"] as const;
export const BETS_HISTORY_KEY_PREFIX = ["bets", "history"] as const;
export const BETS_HISTORY_KEY = (filters: { rows: string }) =>
  [...BETS_HISTORY_KEY_PREFIX, filters] as const;

// Mutation key so useMutationState can subscribe to bet results in the canvas hook.
export const PLACE_BET_MUTATION_KEY = ["place-bet"] as const;
