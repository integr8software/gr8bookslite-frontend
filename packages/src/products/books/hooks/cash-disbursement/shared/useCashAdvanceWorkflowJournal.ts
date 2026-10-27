"use client";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchJournalVouchers } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";

export function useCashAdvanceWorkflowJournal(paymentKind: "CV" | "DV", voucherNo: string) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: JournalVoucherQueryKeys.journalForPayment(activeCompanyId, activeBranchId, paymentKind, voucherNo),
    enabled: activeCompanyId !== null && activeBranchId !== null && Boolean(voucherNo),
    refetchOnMount: "always",
    queryFn: async () => {
      const response = await fetchJournalVouchers({
        branchUnitId: activeBranchId,
        sourceVoucherKind: paymentKind,
        sourceVoucherNo: voucherNo,
        limit: 20,
      });
      const record = response.records.find((candidate) => candidate.status !== "Cancelled");
      return record ? { id: record.id, no: record.transactionNo } : null;
    },
  });
}
