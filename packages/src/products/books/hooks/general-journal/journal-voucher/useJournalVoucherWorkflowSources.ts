"use client";

import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchCashAdvanceById, fetchCashAdvanceList } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import {
  fetchCashAdvanceVoucherSource,
  fetchCashAdvanceSettlement,
  fetchCashAdvanceReceiptSource,
} from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceSettlementApi";
import { getCashAdvanceReference } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import { createCashAdvanceReferenceRows, sortCashAdvanceReferenceRows } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceReferenceData";
import { formatTransactionDisplayDate } from "@gr8books/frontend/shared/utils/date.util";
import { type JournalVoucherLinkedReferenceOptions } from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";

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
      if (sourceDocument?.id) return fetchCashAdvanceVoucherSource(sourceDocument.type, sourceDocument.id);
      const response = await fetchCashAdvanceList({ search: cashAdvanceNo, limit: 100 });
      const record = response.data.find((candidate) => candidate.transNo.trim().toLowerCase() === cashAdvanceNo.toLowerCase());
      return record ? { id: record.id, no: record.transNo, documentDate: record.documentDate } : null;
    },
  });
}

export function useJournalVoucherLinkedReferences({
  referenceText,
  sourceCashAdvanceNo,
  sourceDocument,
  receiptType,
  receiptId,
  currentDocumentNo,
  rows,
}: JournalVoucherLinkedReferenceOptions) {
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
  return {
    mergedRows: sortCashAdvanceReferenceRows(mergedRows, settlement.data),
    isLoading,
    isError,
    hasLinkedRows: linkedRows.length > 0,
    // Only Cash Advance flows should surface Cash Advance wording in the reference table.
    hasCashAdvanceSource: Boolean(sourceId),
    retry: () => {
      if (source.isError) void source.refetch();
      if (receiptType && receiptId) void receiptSource.refetch();
      if (sourceId) void settlement.refetch();
    },
  };
}

/** Cash Advance header details (employee, type, due date) for the JV Liquidation Summary. */
export function useJournalVoucherCashAdvanceRecord(cashAdvanceId?: string) {
  return useQuery({
    queryKey: CashAdvanceQueryKeys.record(cashAdvanceId ?? ""),
    queryFn: () => fetchCashAdvanceById(cashAdvanceId ?? ""),
    enabled: Boolean(cashAdvanceId),
  });
}
