"use client";

import { skipToken, useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchCashAdvanceById, fetchCashAdvanceList } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { fetchCashAdvanceReceiptSource, fetchCashAdvanceSettlement } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceSettlementApi";
import { createCashAdvanceReturnSummary } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceReturnSummaryData";
import type { CashAdvanceRefundDocumentType } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettlementTypes";

/**
 * Resolves the Cash Advance a receipt returns cash to and builds its return summary.
 * Query keys match the receipt linked-reference hooks so the settlement is fetched once per page.
 */
export function useCashAdvanceReturnSummary({
  sourceCashAdvanceNo,
  receiptType,
  receiptId,
  currentReturn,
}: {
  sourceCashAdvanceNo: string;
  receiptType: CashAdvanceRefundDocumentType;
  receiptId?: string;
  currentReturn: number;
}) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const cashAdvanceNo = sourceCashAdvanceNo.trim();
  const receiptSource = useQuery({
    queryKey: [...CashAdvanceQueryKeys.all, "receipt-source", companyId, receiptType, receiptId],
    queryFn: () => (receiptId ? fetchCashAdvanceReceiptSource(receiptType, receiptId) : null),
    enabled: companyId !== null && Boolean(receiptId),
  });
  const numberSource = useQuery({
    queryKey: [...CashAdvanceQueryKeys.all, ...CashAdvanceQueryKeys.cashAdvanceSource(companyId, branchId, cashAdvanceNo), undefined, undefined],
    enabled: companyId !== null && Boolean(cashAdvanceNo),
    queryFn: async () => {
      const response = await fetchCashAdvanceList({ search: cashAdvanceNo, limit: 100 });
      const record = response.data.find((candidate) => candidate.transNo.trim().toLowerCase() === cashAdvanceNo.toLowerCase());
      return record ? { id: record.id, no: record.transNo, documentDate: record.documentDate } : null;
    },
  });
  const sourceId = receiptSource.data?.id ?? numberSource.data?.id;
  const settlement = useQuery({
    queryKey: CashAdvanceQueryKeys.settlement(sourceId ?? ""),
    queryFn: () => (sourceId ? fetchCashAdvanceSettlement(sourceId) : null),
    enabled: Boolean(sourceId),
    refetchOnMount: "always",
  });
  const record = useQuery({
    queryKey: [...CashAdvanceQueryKeys.record(sourceId ?? ""), companyId, branchId],
    queryFn: companyId && sourceId ? () => fetchCashAdvanceById(sourceId) : skipToken,
  });
  const summary = useMemo(
    () => createCashAdvanceReturnSummary({ settlement: settlement.data, cashAdvance: record.data, currentReceiptId: receiptId, currentReturn }),
    [settlement.data, record.data, receiptId, currentReturn],
  );
  return {
    hasSource: Boolean(sourceId || cashAdvanceNo),
    summary,
    isLoading: receiptSource.isLoading || numberSource.isLoading || settlement.isLoading,
    isError: receiptSource.isError || numberSource.isError || settlement.isError,
    retry: () => {
      if (receiptSource.isError) void receiptSource.refetch();
      if (numberSource.isError) void numberSource.refetch();
      if (sourceId) void settlement.refetch();
      if (record.isError) void record.refetch();
    },
  };
}
