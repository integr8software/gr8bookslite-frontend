"use client";

import type { ComponentProps } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { getCashAdvanceReference, useCashAdvanceWorkflowSource } from "@gr8books/frontend/products/books/hooks/cash-disbursement/shared/useCashAdvanceWorkflowSource";
import { createCashAdvanceReferenceRows } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { fetchCashAdvanceSettlement, fetchCashAdvanceReceiptSource } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";
import { ModuleReferenceTable } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";

export function CashAdvanceLinkedReferenceTable({ referenceText, sourceCashAdvanceNo, sourceDocument, receiptType, receiptId, currentDocumentNo, rows, emptyMessage = "No linked Cash Advance references.", emptyState, ...props }: ComponentProps<typeof ModuleReferenceTable> & { referenceText: string; sourceCashAdvanceNo?: string; sourceDocument?: { type: "CV" | "DV" | "JV"; id?: string }; receiptType?: "OR" | "AR" | "CR"; receiptId?: string; currentDocumentNo?: string }) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const source = useCashAdvanceWorkflowSource(referenceText, sourceCashAdvanceNo, sourceDocument);
  const receiptSource = useQuery({
    queryKey: [...CashAdvanceQueryKeys.all, "receipt-source", companyId, receiptType, receiptId],
    queryFn: () => receiptType && receiptId ? fetchCashAdvanceReceiptSource(receiptType, receiptId) : null,
    enabled: companyId !== null && Boolean(receiptType && receiptId),
  });
  const sourceId = receiptSource.data?.id ?? source.data?.id;
  const settlement = useQuery({
    queryKey: CashAdvanceQueryKeys.settlement(sourceId ?? ""),
    queryFn: () => sourceId ? fetchCashAdvanceSettlement(sourceId) : null,
    enabled: Boolean(sourceId),
    refetchOnMount: "always",
  });
  const linkedRows = settlement.data ? createCashAdvanceReferenceRows(settlement.data, true).filter((row) => row.moduleRefNo !== currentDocumentNo) : [];
  const fallbackRows = linkedRows.length ? rows.filter((row) => !getCashAdvanceReference(row.moduleRefNo)) : rows;
  const mergedRows = Array.from(new Map([...fallbackRows, ...linkedRows].filter((row) => row.moduleRefNo !== currentDocumentNo).map((row) => [row.moduleRefNo, row])).values());
  const isLoading = source.isLoading || receiptSource.isLoading || settlement.isLoading;
  const isError = source.isError || receiptSource.isError || settlement.isError;
  return <>
    {isLoading ? <p role="status" className="text-sm">Loading Cash Advance references...</p> : null}
    {isError ? <p role="alert" className="text-sm">Could not load Cash Advance references. <button type="button" className="underline" onClick={() => { if (source.isError) void source.refetch(); if (receiptType && receiptId) void receiptSource.refetch(); if (sourceId) void settlement.refetch(); }}>Retry</button></p> : null}
    {(!isLoading && !isError) || mergedRows.length > 0 ? (
      <ModuleReferenceTable
        {...props}
        emptyState={mergedRows.length === 0 ? emptyState ?? <p role="status">{emptyMessage}</p> : undefined}
        rows={mergedRows}
        showAmount={Boolean(linkedRows.length) || props.showAmount}
      />
    ) : null}
  </>;
}
