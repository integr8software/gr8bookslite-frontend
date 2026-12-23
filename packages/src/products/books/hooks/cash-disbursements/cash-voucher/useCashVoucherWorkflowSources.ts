"use client";

import { PettyCashReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentQueryKeys";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  fetchPettyCashReplenishmentById,
  fetchPettyCashReplenishmentList,
} from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentApi";
import {
  getPettyCashReplenishmentReference,
  getRevolvingFundReplenishmentReference,
  getCashAdvanceReference,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import { RevolvingFundReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentQueryKeys";
import {
  fetchRevolvingFundReplenishmentById,
  fetchRevolvingFundReplenishmentList,
} from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentApi";
import { getPettyCashReplenishmentSourceVouchers } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentSourceData";
import { getRevolvingFundReplenishmentSourceFunds } from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentSourceData";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { fetchCashAdvanceList } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import {
  fetchCashAdvanceVoucherSource,
  fetchCashAdvanceSettlement,
  fetchCashAdvanceReceiptSource,
} from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceSettlementApi";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import { fetchJournalVouchers } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { createCashAdvanceReferenceRows, sortCashAdvanceReferenceRows } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceReferenceData";
import { useCashAdvanceReimbursementReference } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvance";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { type CashVoucherLinkedReferenceOptions } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";

export function usePettyCashWorkflowSource(referenceText: string, sourcePcrId = "") {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const pcrNo = getPettyCashReplenishmentReference(referenceText);

  return useQuery({
    queryKey: PettyCashReplenishmentQueryKeys.pettyCashSource(activeCompanyId, activeBranchId, sourcePcrId, pcrNo),
    enabled: Boolean(activeCompanyId !== null && (sourcePcrId || pcrNo)),
    queryFn: async () => {
      let record;
      if (sourcePcrId) {
        record = await fetchPettyCashReplenishmentById(sourcePcrId);
      } else {
        const response = await fetchPettyCashReplenishmentList({ branchUnitId: activeBranchId ?? undefined, search: pcrNo, limit: 100 });
        const match = response.data.find((candidate) => candidate.transactionNo.trim().toLowerCase() === pcrNo.toLowerCase());
        record = match ? await fetchPettyCashReplenishmentById(match.id) : undefined;
      }
      if (!record) return null;
      const entries = record.formValues?.entries ?? record.entries;
      const sourcePcv = entries?.find((entry) => entry.pettyCashVoucherId || entry.pettyCashNo);
      return {
        pcr: { id: record.id, no: record.transactionNo, date: record.documentDate },
        pcv: sourcePcv ? { id: sourcePcv.pettyCashVoucherId, no: sourcePcv.pettyCashNo } : undefined,
        pcvs: getPettyCashReplenishmentSourceVouchers(entries),
      };
    },
  });
}

export function useRevolvingFundWorkflowSource(referenceText: string, sourceRfrId = "") {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const rfrNo = getRevolvingFundReplenishmentReference(referenceText);

  return useQuery({
    queryKey: RevolvingFundReplenishmentQueryKeys.revolvingFundSource(activeCompanyId, activeBranchId, sourceRfrId, rfrNo),
    enabled: activeCompanyId !== null && Boolean(sourceRfrId || rfrNo),
    queryFn: async () => {
      let record;
      if (sourceRfrId) {
        record = await fetchRevolvingFundReplenishmentById(sourceRfrId);
      } else {
        const response = await fetchRevolvingFundReplenishmentList({
          branchUnitId: activeBranchId ?? undefined,
          search: rfrNo,
          limit: 100,
        });
        const match = response.data.find((candidate) => candidate.transactionNo.trim().toLowerCase() === rfrNo.toLowerCase());
        record = match ? await fetchRevolvingFundReplenishmentById(match.id) : undefined;
      }
      if (!record) return null;
      const entries = record.formValues?.entries ?? record.entries;
      const sourceRf = entries?.find((entry) => entry.revolvingFundId || entry.revolvingFundNo);
      return {
        rfr: { id: record.id, no: record.transactionNo },
        rf: sourceRf ? { id: sourceRf.revolvingFundId, no: sourceRf.revolvingFundNo } : undefined,
        rfs: getRevolvingFundReplenishmentSourceFunds(entries),
      };
    },
  });
}

export function useCashAdvanceWorkflowSource(
  referenceText: string,
  sourceCaNo = "",
  sourceDocument?: { type: "CV" | "DV" | "JV"; id?: string },
) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const cashAdvanceNo = sourceCaNo || getCashAdvanceReference(referenceText);

  return useQuery({
    queryKey: [
      ...CashAdvanceQueryKeys.all,
      ...CashAdvanceQueryKeys.cashAdvanceSource(activeCompanyId, activeBranchId, cashAdvanceNo),
      sourceDocument?.type,
      sourceDocument?.id,
    ],
    enabled: activeCompanyId !== null && Boolean(sourceDocument?.id || cashAdvanceNo),
    queryFn: async () => {
      if (sourceDocument?.id) {
        const linkedSource = await fetchCashAdvanceVoucherSource(sourceDocument.type, sourceDocument.id);
        if (linkedSource || !cashAdvanceNo) return linkedSource;
      }
      const response = await fetchCashAdvanceList({ search: cashAdvanceNo, limit: 100 });
      const record = response.data.find((candidate) => candidate.transNo.trim().toLowerCase() === cashAdvanceNo.toLowerCase());
      return record ? { id: record.id, no: record.transNo, documentDate: record.documentDate } : null;
    },
  });
}

export function useCashAdvanceWorkflowJournal(paymentKind: "CV" | "DV", voucherId: string) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);

  return useQuery({
    queryKey: JournalVoucherQueryKeys.journalForPayment(activeCompanyId, activeBranchId, paymentKind, voucherId),
    enabled: activeCompanyId !== null && activeBranchId !== null && Boolean(voucherId),
    refetchOnMount: "always",
    queryFn: async () => {
      const response = await fetchJournalVouchers({
        branchUnitId: activeBranchId,
        sourceVoucherKind: paymentKind,
        sourceVoucherId: voucherId,
        limit: 20,
      });
      const record = response.records.find((candidate) => candidate.status !== "Cancelled");
      return record ? { id: record.id, no: record.transactionNo } : null;
    },
  });
}

export function useCashVoucherLinkedReferences({
  referenceText,
  isReimbursement = false,
  sourceCashAdvanceNo,
  sourceDocument,
  receiptType,
  receiptId,
  currentDocumentNo,
  rows,
}: CashVoucherLinkedReferenceOptions) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const source = useCashAdvanceWorkflowSource(referenceText, sourceCashAdvanceNo, sourceDocument);
  const receiptSource = useQuery({
    queryKey: [...CashAdvanceQueryKeys.all, "receipt-source", companyId, receiptType, receiptId],
    queryFn: () => (receiptType && receiptId ? fetchCashAdvanceReceiptSource(receiptType, receiptId) : null),
    enabled: companyId !== null && Boolean(receiptType && receiptId),
  });
  const sourceId = receiptSource.data?.id ?? source.data?.id;
  const settlement = useQuery({
    queryKey: CashAdvanceQueryKeys.settlement(sourceId ?? ""),
    queryFn: () => (sourceId ? fetchCashAdvanceSettlement(sourceId) : null),
    enabled: Boolean(sourceId),
    refetchOnMount: "always",
  });
  const reimbursement = useCashAdvanceReimbursementReference(referenceText, settlement.data, isReimbursement);
  const linkedRows = settlement.data
    ? createCashAdvanceReferenceRows(settlement.data, true).filter((row) => row.moduleRefNo !== currentDocumentNo)
    : [];
  const sourceDate = settlement.data?.documentDate ?? (source.data && "documentDate" in source.data ? source.data.documentDate : undefined);
  const sourceNo = (source.data?.no ?? settlement.data?.transactionNo)?.trim().toUpperCase();
  const datedRows = rows.map((row) =>
    sourceNo && row.moduleRefNo.replace(/^CA:/i, "").trim().toUpperCase() === sourceNo && sourceDate
      ? { ...row, referenceDate: formatTransactionDisplayDate(sourceDate) }
      : row,
  );
  const fallbackRows = linkedRows.length
    ? datedRows.filter((row) => row.moduleRefNo.replace(/^CA:/i, "").trim().toUpperCase() !== sourceNo)
    : datedRows;
  const mergedRows = Array.from(
    new Map(
      [...fallbackRows, ...linkedRows].filter((row) => row.moduleRefNo !== currentDocumentNo).map((row) => [row.moduleRefNo, row]),
    ).values(),
  );
  const isLoading = source.isLoading || receiptSource.isLoading || settlement.isLoading;
  const isError = source.isError || receiptSource.isError || settlement.isError;
  const reimbursementRows = reimbursement.row ? [reimbursement.row, ...linkedRows.filter((row) =>
    row.sourceModule !== "Journal Voucher" || row.moduleRefNo !== reimbursement.row?.moduleRefNo)] : linkedRows;
  return {
    mergedRows: sortCashAdvanceReferenceRows(isReimbursement ? reimbursementRows : mergedRows, settlement.data),
    isLoading: isReimbursement ? reimbursement.isLoading || (!reimbursement.row && isLoading) : isLoading,
    isError: isReimbursement ? reimbursement.isError || (!reimbursement.row && isError) : isError,
    hasLinkedRows: linkedRows.length > 0 || Boolean(reimbursement.row?.href),
    retry: () => {
      if (source.isError) void source.refetch();
      if (receiptType && receiptId) void receiptSource.refetch();
      if (sourceId) void settlement.refetch();
      if (isReimbursement && reimbursement.isError) void reimbursement.refetch();
    },
  };
}
