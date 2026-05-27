Read CLAUDE.md and the SKILL.md files: refactor-to-laws, create-hook, 
tanstack-query, api-integration.

TASK: Refactor src/hooks/useHistory.ts to use TanStack Query.

CURRENT VIOLATION: Calls apiClient directly inside the hook (likely via 
useEffect) instead of useQuery. Manual loading/error state (if any). 
Server data possibly stored in Zustand or local useState.

REQUIRED CHANGES:

1. Inspect the current useHistory.ts and determine:
   - What endpoint it hits.
   - What query parameters (filters, pagination) it accepts.
   - Whether it currently writes to Zustand.

2. Add the endpoint constant to src/lib/constants/game.ts (or api.ts) 
   if not present: HISTORY_ENDPOINT or similar.

3. Verify BETS_HISTORY_KEY already exists in src/lib/constants/query-keys.ts 
   (it should — usePlaceBetMutation invalidates it). If filters are involved, 
   make the key a function that accepts the filter object so different filter 
   combinations cache separately:
   
   export const BETS_HISTORY_KEY = (filters: HistoryFilters) => 
     ['bets', 'history', filters] as const;

4. Move src/hooks/useHistory.ts to src/hooks/history/useHistoryQuery.ts.
   Rewrite as useQuery using apiClient inside queryFn. Use throwOnError: true.
   Return clean domain data (items array), not { data, isLoading, error }.

5. If the original hook also exposed filter state (current filter, setFilter), 
   keep that part in src/hooks/history/useHistoryFilters.ts using Zustand 
   or useState — but separate it from the query hook. The query hook receives 
   filters as an argument; the filter hook owns the UI state.

6. If filtering is just client-side over the full list (no query param), 
   skip step 5 — fetch the full list, filter in a useMemo in the consuming 
   component or in a small derived hook.

7. Update every importer of the old useHistory path.

CONSTRAINTS:
- Zero apiClient calls outside queryFn.
- Zero manual isLoading / error state.
- Filters that go to the server become part of the query key so cache 
  separates correctly.

After the refactor:
1. List every file you created / modified / deleted with one line of justification.
2. Run `npm run build` and report the result.
3. Update .claude/audit-report.md.

Stop after this task.