import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    // Route loaders prefetch queries; with a zero staleTime the component would refetch on mount.
    queries: { staleTime: 30_000 },
  },
});
