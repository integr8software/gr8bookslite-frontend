import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { FundClassificationLabels } from "@gr8books/frontend/products/books/constants/financial-maintenance/fund-maintenance/FundMaintenanceConstants";
import { fetchFund, FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

/**
 * Reference row for the fund a CV/DV establishes or increases. A saved voucher keeps only its fundId
 * (the copied line Ref ID is not reloaded), so the fund is read by id to show the link on view.
 */
export function useFundReferenceRow(fundId: string | null | undefined, rows: ModuleReferenceRow[]): ModuleReferenceRow | null {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const fund = useQuery({
    queryKey: FundMaintenanceQueryKeys.detail(companyId, fundId ?? ""),
    queryFn: () => fetchFund(fundId ?? ""),
    enabled: companyId !== null && Boolean(fundId),
  }).data;
  if (!fund || rows.some((row) => row.moduleRefNo.trim().toUpperCase() === fund.fundCode.toUpperCase())) return null;
  return { moduleRefNo: fund.fundCode, otherRefNo: fund.fundName, sourceModule: FundClassificationLabels[fund.classification] };
}
