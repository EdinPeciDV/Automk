import { QueryClient } from '@tanstack/react-query';

/**
 * staleTime 60s + refetch on window focus: owner edits in the admin appear
 * quickly, without a redeploy. 4xx is never retried (an unknown car id shows
 * the not-found state at once); network errors, timeouts and 5xx at most twice.
 * Mutations (leads) never retry: a lead must not be stored twice.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 10 * 60_000,
      refetchOnWindowFocus: true,
      retry: (failureCount, error) => {
        const status = error && typeof error.status === 'number' ? error.status : 0;
        if (status >= 400 && status < 500) return false;
        return failureCount < 2;
      },
      retryDelay: attempt => Math.min(800 * 2 ** attempt, 4000)
    },
    mutations: { retry: false }
  }
});
