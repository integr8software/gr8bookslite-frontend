"use client";

import { skipToken, useQuery } from "@tanstack/react-query";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { createCashAdvanceWorkflowStages } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { fetchCashAdvanceReceiptSource, fetchCashAdvanceSettlement, fetchCashAdvanceVoucherSource } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceSettlementApi";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

type ProcessDocumentType = "CV" | "DV" | "JV" | "AR" | "CR" | "OR";

export function CashAdvanceProcessTracker({ documentType, documentId }: { documentType: ProcessDocumentType; documentId?: string }) {
  const companyId = useAppStore((state) => state.activeCompanyId);
  const branchId = useAppStore((state) => state.activeBranchId);
  const source = useQuery({
    queryKey: [...CashAdvanceQueryKeys.all, "process-source", companyId, branchId, documentType, documentId],
    queryFn: companyId !== null && documentId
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

  if (!documentId) return null;
  if (source.isLoading) return <p role="status" className="text-sm">Loading Cash Advance workflow…</p>;
  if (source.isError && !source.data) return <p role="alert" className="text-sm">Could not load Cash Advance workflow. <button type="button" className="underline" onClick={() => source.refetch()}>Retry</button></p>;
  // The source endpoint returns null when this document has no unique Cash Advance.
  if (source.data === null) return <p role="status" className="text-sm">No single Cash Advance workflow to display.</p>;
  if (source.data === undefined) return null;
  if (summary.isLoading) return <p role="status" className="text-sm">Loading Cash Advance workflow…</p>;
  if (summary.isError && !summary.data) return <p role="alert" className="text-sm">Could not load Cash Advance workflow. <button type="button" className="underline" onClick={() => summary.refetch()}>Retry</button></p>;
  if (!summary.data) return <p className="text-sm">No Cash Advance workflow information available.</p>;

  const currentDocument = documentType === "JV"
    ? summary.data.journalVouchers?.some((journal) => journal.id === documentId)
      ? "JV" : undefined
    : summary.data.documents.some((document) => document.type === documentType && document.documentId === documentId && document.purpose === "ADVANCE_RELEASE") ||
      summary.data.pendingReleaseDocuments?.some((document) => document.type === documentType && document.documentId === documentId)
      ? "DV/CV"
      : summary.data.documents.some((document) => document.type === documentType && document.documentId === documentId)
        ? "SETTLEMENT" : undefined;

  return <ModuleTransactionTracker
    label="Cash advance workflow"
    currentStep={currentDocument ?? ""}
    steps={[
      { code: "CA", label: "Cash Advance", documentNo: source.data.no, href: getCashAdvanceViewLink(source.data.id) },
      ...createCashAdvanceWorkflowStages(summary.data),
    ]}
  />;
}
