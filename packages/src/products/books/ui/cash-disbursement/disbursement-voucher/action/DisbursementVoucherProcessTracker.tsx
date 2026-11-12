"use client";

import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { createCashAdvanceWorkflowStages } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";
import { useCashAdvanceProcessSummary } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceProcessSummary";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function DisbursementVoucherProcessTracker({ documentId, voucherNo }: { documentId?: string; voucherNo: string }) {
  const { source, summary } = useCashAdvanceProcessSummary("DV", documentId);
  if (!documentId) return null;
  if (source.isLoading) return <p role="status" className="text-sm">Loading Disbursement Voucher workflow…</p>;
  if (source.isError && !source.data) return <p role="alert" className="text-sm">Could not load Disbursement Voucher workflow. <button type="button" className="underline" onClick={() => source.refetch()}>Retry</button></p>;
  if (source.data === null) return <ModuleTransactionTracker
    label="Disbursement voucher workflow"
    currentStep="DV"
    steps={[{ code: "DV", label: "Disbursement Voucher", documentNo: voucherNo, href: documentId ? getDisbursementVoucherViewLink(documentId) : undefined }]}
  />;
  if (source.data === undefined) return null;
  if (summary.isLoading) return <p role="status" className="text-sm">Loading Disbursement Voucher workflow…</p>;
  if (summary.isError && !summary.data) return <p role="alert" className="text-sm">Could not load Disbursement Voucher workflow. <button type="button" className="underline" onClick={() => summary.refetch()}>Retry</button></p>;
  if (!summary.data) return <p role="status" className="text-sm">No Cash Advance workflow information available for this Disbursement Voucher.</p>;

  const isRelease = summary.data.documents.some((document) => document.type === "DV" && document.documentId === documentId && document.purpose === "ADVANCE_RELEASE") ||
    summary.data.pendingReleaseDocuments?.some((document) => document.type === "DV" && document.documentId === documentId);
  const isSettlement = summary.data.documents.some((document) => document.type === "DV" && document.documentId === documentId);
  const currentStage = isRelease ? "DV/CV" : isSettlement ? "SETTLEMENT" : undefined;

  return <ModuleTransactionTracker
    label="Disbursement voucher workflow"
    currentStep={currentStage ? "DV" : ""}
    steps={[
      { code: "CA", label: "Cash Advance", documentNo: source.data.no, href: getCashAdvanceViewLink(source.data.id) },
      ...createCashAdvanceWorkflowStages(summary.data).map((stage) => stage.code === currentStage
        ? { ...stage, code: "DV", documentNo: voucherNo, href: getDisbursementVoucherViewLink(documentId) }
        : stage),
    ]}
  />;
}
