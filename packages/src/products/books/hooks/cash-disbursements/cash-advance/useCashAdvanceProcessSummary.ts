import { skipToken, useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { fetchCashAdvanceReceiptSource, fetchCashAdvanceSettlement, fetchCashAdvanceVoucherSource } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceSettlementApi";

type ProcessDocumentType = "CV" | "DV" | "JV" | "AR" | "CR" | "OR";

export function useCashAdvanceProcessSummary(documentType: ProcessDocumentType, documentId?: string, enabled = true) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const source = useQuery({
    queryKey: [...CashAdvanceQueryKeys.all, "process-source", companyId, branchId, documentType, documentId],
    queryFn: enabled && companyId !== null && documentId
      ? () => documentType === "AR" || documentType === "CR" || documentType === "OR"
        ? fetchCashAdvanceReceiptSource(documentType, documentId)
        : fetchCashAdvanceVoucherSource(documentType, documentId)
      : skipToken,
  });
  const sourceId = source.data?.id;
  const summary = useQuery({
    queryKey: CashAdvanceQueryKeys.settlement(sourceId ?? ""),
    queryFn: sourceId ? () => fetchCashAdvanceSettlement(sourceId) : skipToken,
    refetchOnMount: "always",
  });

  return { source, summary };
}
