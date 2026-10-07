"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { fetchJournalVouchers } from "@/app/src/services/modules/general-journal/journal-voucher/JournalVoucherService";

export function useCashAdvanceWorkflowJournal(paymentKind: "CV" | "DV", voucherNo: string) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: ["cash-advance-workflow", "journal-for-payment", activeCompanyId, activeBranchId, paymentKind, voucherNo],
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
