import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { applyFundReferenceRow } from "@gr8books/frontend/products/books/data/financial-maintenance/fund-maintenance/FundMaintenanceData";
import { fetchFund, FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

/** The fund a CV/DV establishes or increases, read by the voucher's fundId. */
export function useFundDetail(fundId: string | null | undefined) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  return useQuery({
    queryKey: FundMaintenanceQueryKeys.detail(companyId, fundId ?? ""),
    queryFn: () => fetchFund(fundId ?? ""),
    enabled: companyId !== null && Boolean(fundId),
  }).data;
}

/**
 * Reference rows with the voucher's fund row filled in: Reference Date is the fund's creation date and
 * View opens the fund. The caller renders the read-only fund drawer while `isDrawerOpen`.
 */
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
