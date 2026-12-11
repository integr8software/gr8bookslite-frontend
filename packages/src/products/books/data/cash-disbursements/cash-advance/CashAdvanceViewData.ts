import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettlementTypes";
import { createCashAdvanceReferenceRows } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceReferenceData";

export function createCashAdvanceStatusSteps(summary: SettlementSummary) {
  const closed = summary.lifecycle === "Closed" && !summary.needsReconciliation;
  const settled = summary.settlementStatus === "Settled";
  return [
    { label: "Released", detail: summary.releaseStatus, complete: summary.releaseStatus === "Fully Released" || summary.canClose || closed },
    { label: "Liquidated", detail: summary.liquidationProgress, complete: ["For Settlement", "Fully Liquidated"].includes(summary.liquidationProgress) },
    { label: summary.outcome === "For Refund" || Number(summary.amounts.refunded) > 0 ? "Refund" : summary.outcome === "For Reimbursement" || Number(summary.amounts.reimbursed) > 0 ? "Reimbursement" : "Settlement", detail: summary.settlementStatus, complete: settled },
    { label: "Closed", detail: summary.needsReconciliation ? "Reconciliation Required" : summary.lifecycle, complete: closed },
  ];
}

export function createCashAdvanceSettlementHistory(summary: SettlementSummary) {
  const documents = [...summary.documents, ...summary.pendingReleaseDocuments.map((document) => ({ ...document, purpose: "ADVANCE_RELEASE" as const }))];
  const unique = Array.from(new Map(documents.map((document) => [`${document.type}:${document.documentId}`, document])).values());
  const rows = createCashAdvanceReferenceRows(summary);
  return rows.map((row) => {
    const document = unique.find((candidate) => (candidate.number ?? `${candidate.type} #${candidate.documentId}`) === row.moduleRefNo && row.sourceModule === ({ CV: "Cash Voucher", DV: "Disbursement Voucher", AR: "Acknowledgement Receipt", CR: "Collection Receipt", OR: "Official Receipt" }[candidate.type]));
    const journal = !document && row.sourceModule === "Journal Voucher" ? summary.journalVouchers.find((candidate) => candidate.number === row.moduleRefNo) : undefined;
    return { ...row, module: document?.type ?? "JV", status: document?.status ?? journal?.status ?? "Unavailable", purpose: journal ? "Liquidation (Expenses)" : document?.purpose === "ADVANCE_RELEASE" ? "CA Release" : document?.purpose === "REFUND" ? "Refund (Unused Advance)" : "Reimbursement (Excess)" };
  });
}
