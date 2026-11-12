"use client";

import { getCashAdvanceViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-advance/CashAdvanceConstants";
import { getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { createCashAdvanceWorkflowStages } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-advance/CashAdvanceReferenceData";
import { useCashAdvanceProcessSummary } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceProcessSummary";
import { ModuleTransactionTracker } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";

export function JournalVoucherProcessTracker({ documentId, voucherNo, paymentSource }: { documentId?: string; voucherNo: string; paymentSource?: { kind: "CV" | "DV"; id: string; no: string } }) {
  const { source, summary } = useCashAdvanceProcessSummary("JV", documentId);
  if (!documentId) return null;
  if (source.isLoading) return <p role="status" className="text-sm">Loading Journal Voucher workflow…</p>;
  if (source.isError && !source.data) return <p role="alert" className="text-sm">Could not load Journal Voucher workflow. <button type="button" className="underline" onClick={() => source.refetch()}>Retry</button></p>;
  if (source.data === null) return <ModuleTransactionTracker
    label="Journal voucher workflow"
    currentStep="JV"
    steps={[
      ...(paymentSource ? [{
        code: paymentSource.kind,
        label: paymentSource.kind === "CV" ? "Cash Voucher" : "Disbursement Voucher",
        documentNo: paymentSource.no,
        href: paymentSource.kind === "CV" ? getCashVoucherViewLink(paymentSource.id) : getDisbursementVoucherViewLink(paymentSource.id),
      }] : []),
      { code: "JV", label: "Journal Voucher", documentNo: voucherNo, href: `${JournalVoucherHref}/view/${documentId}` },
    ]}
  />;
  if (source.data === undefined) return null;
  if (summary.isLoading) return <p role="status" className="text-sm">Loading Journal Voucher workflow…</p>;
  if (summary.isError && !summary.data) return <p role="alert" className="text-sm">Could not load Journal Voucher workflow. <button type="button" className="underline" onClick={() => summary.refetch()}>Retry</button></p>;
  if (!summary.data) return <p role="status" className="text-sm">No Cash Advance workflow information available for this Journal Voucher.</p>;

  const isLiquidation = summary.data.journalVouchers?.some((journal) => journal.id === documentId);

  return <ModuleTransactionTracker
    label="Journal voucher workflow"
    currentStep={isLiquidation ? "JV" : ""}
    steps={[
      { code: "CA", label: "Cash Advance", documentNo: source.data.no, href: getCashAdvanceViewLink(source.data.id) },
      ...createCashAdvanceWorkflowStages(summary.data).map((stage) => stage.code === "JV" && isLiquidation
        ? { ...stage, documentNo: voucherNo, href: `${JournalVoucherHref}/view/${documentId}` }
        : stage),
    ]}
  />;
}
