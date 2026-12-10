import { skipToken, useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchCashAdvanceById } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { createCashAdvanceVoucherSummary } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceVoucherSummaryData";
import type { CashAdvanceProcessState, CashAdvanceVoucherSummaryContext } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceVoucherSummaryTypes";

export function useCashAdvanceVoucherSummary(tracker: CashAdvanceProcessState, context: CashAdvanceVoucherSummaryContext) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const sourceId = tracker.source?.id;
  const record = useQuery({
    queryKey: [...CashAdvanceQueryKeys.record(sourceId ?? ""), companyId, branchId],
    queryFn: companyId && sourceId ? () => fetchCashAdvanceById(sourceId) : skipToken,
    refetchOnMount: "always",
  });
  const model = tracker.source && tracker.summary.data ? createCashAdvanceVoucherSummary(tracker.source, tracker.summary.data, context) : undefined;
  return { record, model };
}
