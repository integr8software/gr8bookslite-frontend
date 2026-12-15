import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { applyFundReferenceRow } from "@gr8books/frontend/products/books/data/financial-setup/funds/FundsData";
import { fetchFund, FundsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

export function useFundDetail(fundId: string | null | undefined) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  return useQuery({
    queryKey: FundsQueryKeys.detail(companyId, fundId ?? ""),
    queryFn: () => fetchFund(fundId ?? ""),
    enabled: companyId !== null && Boolean(fundId),
  }).data;
}

export function useFundReferenceRow(fundId: string | null | undefined, rows: ModuleReferenceRow[]) {
  const fund = useFundDetail(fundId);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  return {
    fund,
    rows: applyFundReferenceRow(rows, fund, () => setIsDrawerOpen(true)),
    isDrawerOpen: Boolean(fund) && isDrawerOpen,
    closeDrawer: () => setIsDrawerOpen(false),
  };
}
