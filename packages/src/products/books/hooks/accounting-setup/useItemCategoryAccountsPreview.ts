"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { AccountingSetupQueryKeys, previewItemCategoryAccounts } from "@gr8books/frontend/products/books/services/accounting-setup/AccountingSetupApi";

/** The accounts each top-level category would reuse, and the ones Finish would create, by category name. */
export function useItemCategoryAccountsPreview(names: readonly string[]) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const sorted = [...new Set(names.map((name) => name.trim()).filter(Boolean))].sort();
  const query = useQuery({
    queryKey: AccountingSetupQueryKeys.itemCategoryAccounts(companyId, sorted),
    queryFn: () => previewItemCategoryAccounts(sorted),
    enabled: sorted.length > 0,
    staleTime: 60_000,
  });
  const byName = new Map((query.data ?? []).map((preview) => [preview.name.toLowerCase(), preview]));
  return { previewOf: (name: string) => byName.get(name.trim().toLowerCase()), loading: query.isFetching, error: query.error, retry: () => void query.refetch() };
}
