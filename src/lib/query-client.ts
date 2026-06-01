import { QueryClient, QueryCache, MutationCache } from "@tanstack/react-query";
import { useStatusStore } from "@/lib/store/useStatusStore";
import { DEFAULT_STALE_TIME_MS, DEFAULT_GC_TIME_MS, QUERY_RETRY_COUNT } from "@/lib/constants/query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: DEFAULT_STALE_TIME_MS,
      gcTime: DEFAULT_GC_TIME_MS,
      retry: QUERY_RETRY_COUNT,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: 0,
    },
  },
  queryCache: new QueryCache({
    onError: (error) => useStatusStore.getState().setError(error.message),
  }),
  mutationCache: new MutationCache({
    onMutate: () => useStatusStore.getState().incrementInFlight(),
    onSettled: () => useStatusStore.getState().decrementInFlight(),
    onError: (error) => useStatusStore.getState().setError(error.message),
  }),
});
