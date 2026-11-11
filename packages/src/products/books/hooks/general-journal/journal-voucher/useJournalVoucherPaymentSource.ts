"use client";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import { useQuery } from "@tanstack/react-query";
import { fetchCashVoucherById, fetchCashVoucherList } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-voucher/CashVoucherApi";
import {
  fetchDisbursementVoucherById,
  fetchDisbursementVoucherList,
} from "@gr8books/frontend/products/books/services/cash-disbursement/disbursement-voucher/DisbursementVoucherApi";
export function useJournalVoucherPaymentSource(
  activeCompanyId: number | null,
  activeBranchId: number | null,
  sourceKind: string | undefined,
  sourceId: string,
  sourceNo: string,
) {
  return useQuery({
    queryKey: JournalVoucherQueryKeys.journalSource(activeCompanyId, activeBranchId, sourceKind, sourceId, sourceNo),
    enabled: activeCompanyId !== null && (sourceKind === "CV" || sourceKind === "DV") && Boolean(sourceId || sourceNo),
    queryFn: async () => {
      if (sourceKind === "CV") {
        const voucher = sourceId
          ? await fetchCashVoucherById(sourceId)
          : (await fetchCashVoucherList({ branchUnitId: activeBranchId ?? undefined, search: sourceNo, limit: 100 })).data.find(
              (candidate) => candidate.voucherNo.toLowerCase() === sourceNo.toLowerCase(),
            );
        return voucher ? { id: voucher.id, no: voucher.voucherNo, kind: "CV" as const, referenceNo: voucher.voucherReferenceNo, referenceModule: voucher.referenceModule } : null;
      }
      const voucher = sourceId
        ? await fetchDisbursementVoucherById(sourceId)
        : (await fetchDisbursementVoucherList({ branchUnitId: activeBranchId ?? undefined, search: sourceNo, limit: 100 })).data.find(
            (candidate) => candidate.voucherNo.toLowerCase() === sourceNo.toLowerCase(),
          );
      return voucher ? { id: voucher.id, no: voucher.voucherNo, kind: "DV" as const, referenceNo: voucher.voucherReferenceNo, referenceModule: voucher.referenceModule } : null;
    },
  });
}
