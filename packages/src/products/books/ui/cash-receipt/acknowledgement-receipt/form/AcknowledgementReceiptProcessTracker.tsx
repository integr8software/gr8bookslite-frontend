"use client";

import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { AcknowledgementReceiptHref } from "@gr8books/frontend/products/books/constants/cash-receipt/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { createCashAdvanceWorkflowStages } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";
import { useCashAdvanceProcessSummary } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceProcessSummary";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function AcknowledgementReceiptProcessTracker({ documentId, receiptNo }: { documentId?: string; receiptNo: string }) {
  const { source, summary } = useCashAdvanceProcessSummary("AR", documentId);
  if (!documentId) return null;
  if (source.isLoading) return <p role="status" className="text-sm">Loading Acknowledgement Receipt workflow…</p>;
  if (source.isError && !source.data) return <p role="alert" className="text-sm">Could not load Acknowledgement Receipt workflow. <button type="button" className="underline" onClick={() => source.refetch()}>Retry</button></p>;
  if (source.data === null) return <ModuleTransactionTracker
    label="Acknowledgement receipt workflow"
    currentStep="AR"
    steps={[{ code: "AR", label: "Acknowledgement Receipt", documentNo: receiptNo, href: `${AcknowledgementReceiptHref}/view/${documentId}` }]}
  />;
  if (source.data === undefined) return null;
  if (summary.isLoading) return <p role="status" className="text-sm">Loading Acknowledgement Receipt workflow…</p>;
  if (summary.isError && !summary.data) return <p role="alert" className="text-sm">Could not load Acknowledgement Receipt workflow. <button type="button" className="underline" onClick={() => summary.refetch()}>Retry</button></p>;
  if (!summary.data) return <p role="status" className="text-sm">No Cash Advance workflow information available for this Acknowledgement Receipt.</p>;

  const isSettlement = summary.data.documents.some((document) => document.type === "AR" && document.documentId === documentId);

  return <ModuleTransactionTracker
    label="Acknowledgement receipt workflow"
    currentStep={isSettlement ? "AR" : ""}
    steps={[
      { code: "CA", label: "Cash Advance", documentNo: source.data.no, href: getCashAdvanceViewLink(source.data.id) },
      ...createCashAdvanceWorkflowStages(summary.data).map((stage) => stage.code === "SETTLEMENT" && isSettlement
        ? { ...stage, code: "AR", documentNo: receiptNo, href: `${AcknowledgementReceiptHref}/view/${documentId}` }
        : stage),
    ]}
  />;
}
