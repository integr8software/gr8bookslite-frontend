import { QueryClient } from "@tanstack/react-query";
import { IsUnauthorizedApiError } from "@gr8books/frontend/shared/services/api/ApiClient";

const DefaultQueryStaleTime = 5 * 60 * 1000;

const DefaultQueryGcTime = 15 * 60 * 1000;

export function CreateQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: DefaultQueryStaleTime,
        gcTime: DefaultQueryGcTime,
        refetchOnMount: "always",
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
        retry: (failureCount, error) =>
          !IsUnauthorizedApiError(error) && failureCount < 1,
      },
      mutations: {
        retry: 0,
      },
    },
  });
}
