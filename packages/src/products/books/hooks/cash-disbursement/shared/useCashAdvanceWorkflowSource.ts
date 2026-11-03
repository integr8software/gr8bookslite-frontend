"use client";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchCashAdvanceList } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import { fetchCashAdvanceVoucherSource } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";

export function getCashAdvanceReference(referenceText: string) {
  return referenceText.split(/[;,]/).map((reference) => reference.trim())
    .find((reference) => /^CA:/i.test(reference))?.split(":").slice(1).join(":").trim() ?? "";
}

export function useCashAdvanceWorkflowSource(referenceText: string, sourceCaNo = "", sourceDocument?: { type: "CV" | "DV" | "JV"; id?: string }) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const cashAdvanceNo = sourceCaNo || getCashAdvanceReference(referenceText);

  return useQuery({
    queryKey: [...CashAdvanceQueryKeys.all, ...CashAdvanceQueryKeys.cashAdvanceSource(activeCompanyId, activeBranchId, cashAdvanceNo), sourceDocument?.type, sourceDocument?.id],
    enabled: activeCompanyId !== null && Boolean(sourceDocument?.id || cashAdvanceNo),
    queryFn: async () => {
      if (sourceDocument?.id) return fetchCashAdvanceVoucherSource(sourceDocument.type, sourceDocument.id);
      const response = await fetchCashAdvanceList({ search: cashAdvanceNo, limit: 100 });
      const record = response.data.find((candidate) => candidate.transNo.trim().toLowerCase() === cashAdvanceNo.toLowerCase());
      return record ? { id: record.id, no: record.transNo } : null;
    },
  });
}
