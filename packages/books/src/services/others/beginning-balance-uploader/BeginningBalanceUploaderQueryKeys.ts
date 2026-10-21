export const BeginningBalanceUploaderQueryKeys = {
  all: ["others", "beginning-balance-uploader"] as const,
  lists: () => [...BeginningBalanceUploaderQueryKeys.all, "list"] as const,
  list: (filters: Record<string, unknown> = {}) =>
    [...BeginningBalanceUploaderQueryKeys.lists(), filters] as const,
  details: () => [...BeginningBalanceUploaderQueryKeys.all, "detail"] as const,
  detail: (id?: string) =>
    [...BeginningBalanceUploaderQueryKeys.details(), id] as const,
  lookups: () => [...BeginningBalanceUploaderQueryKeys.all, "lookup"] as const,
};
