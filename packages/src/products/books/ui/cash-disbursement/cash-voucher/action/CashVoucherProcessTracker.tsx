"use client";

import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { createCashAdvanceWorkflowStages } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";
import { useCashAdvanceProcessSummary } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceProcessSummary";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function CashVoucherProcessTracker({ documentId, voucherNo }: { documentId?: string; voucherNo: string }) {
  const { source, summary } = useCashAdvanceProcessSummary("CV", documentId);
  if (!documentId) return null;
  if (source.isLoading) return <p role="status" className="text-sm">Loading Cash Voucher workflow…</p>;
  if (source.isError && !source.data) return <p role="alert" className="text-sm">Could not load Cash Voucher workflow. <button type="button" className="underline" onClick={() => source.refetch()}>Retry</button></p>;
  if (source.data === null) return <ModuleTransactionTracker
    label="Cash voucher workflow"
    currentStep="CV"
    steps={[{ code: "CV", label: "Cash Voucher", documentNo: voucherNo, href: documentId ? getCashVoucherViewLink(documentId) : undefined }]}
  />;
  if (source.data === undefined) return null;
  if (summary.isLoading) return <p role="status" className="text-sm">Loading Cash Voucher workflow…</p>;
  if (summary.isError && !summary.data) return <p role="alert" className="text-sm">Could not load Cash Voucher workflow. <button type="button" className="underline" onClick={() => summary.refetch()}>Retry</button></p>;
  if (!summary.data) return <p role="status" className="text-sm">No Cash Advance workflow information available for this Cash Voucher.</p>;

  const isRelease = summary.data.documents.some((document) => document.type === "CV" && document.documentId === documentId && document.purpose === "ADVANCE_RELEASE") ||
    summary.data.pendingReleaseDocuments?.some((document) => document.type === "CV" && document.documentId === documentId);
  const isSettlement = summary.data.documents.some((document) => document.type === "CV" && document.documentId === documentId);
  const currentStage = isRelease ? "DV/CV" : isSettlement ? "SETTLEMENT" : undefined;

  return <ModuleTransactionTracker
    label="Cash voucher workflow"
    currentStep={currentStage ? "CV" : ""}
    steps={[
      { code: "CA", label: "Cash Advance", documentNo: source.data.no, href: getCashAdvanceViewLink(source.data.id) },
      ...createCashAdvanceWorkflowStages(summary.data).map((stage) => stage.code === currentStage
        ? { ...stage, code: "CV", documentNo: voucherNo, href: getCashVoucherViewLink(documentId) }
        : stage),
    ]}
  />;
}
