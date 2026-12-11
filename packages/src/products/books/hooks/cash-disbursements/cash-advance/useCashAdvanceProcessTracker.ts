import { useState } from "react";
import { skipToken, useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { fetchCashAdvanceProcessSources, fetchCashAdvanceSettlement } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceSettlementApi";
import type { CashAdvanceProcessTrackerProps } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceProcessTypes";

export function useCashAdvanceProcessTracker({ documentType, documentId, copiedSources }: CashAdvanceProcessTrackerProps) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const [selection, setSelection] = useState<{ context: string; id: string }>();
  const context = `${companyId}:${branchId}:${documentType}:${documentId ?? "new"}`;
  const sourceQuery = useQuery({
    queryKey: [...CashAdvanceQueryKeys.all, "process-sources", companyId, branchId, documentType, documentId],
    queryFn: copiedSources === undefined && companyId && documentId ? () => fetchCashAdvanceProcessSources(documentType, documentId) : skipToken,
    refetchOnMount: "always",
  });
  const sources = copiedSources === undefined ? sourceQuery.data?.sources ?? [] : Array.from(new Map(copiedSources.map((source) => [source.id, source])).values());
  const source = sources.find((item) => selection?.context === context && item.id === selection.id) ?? sources[0];
  const summary = useQuery({
    queryKey: [...CashAdvanceQueryKeys.settlement(source?.id ?? ""), companyId, branchId],
    queryFn: companyId && source?.id ? () => fetchCashAdvanceSettlement(source.id) : skipToken,
    refetchOnMount: "always",
  });
  return { sources, source, sourceQuery, summary, isLoadingSources: copiedSources === undefined && Boolean(documentId) && sourceQuery.isPending, selectSource: (id: string) => setSelection({ context, id }) };
}
