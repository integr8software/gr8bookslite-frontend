import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";

export type CashAdvanceRefundReceiptType = "AR" | "CR" | "OR";

/**
 * Settlement actions available after liquidation, shared by the Cash Advance view
 * and the posted liquidation JV tracker. Refund receipts follow Module Settings
 * (allowed types and refund destination) and the user's create permissions.
 */
export function getCashAdvanceSettlementActionState(summary?: SettlementSummary) {
  const isPending = (purpose: "REFUND" | "REIMBURSEMENT") => Boolean(summary?.documents.some((document) =>
    document.purpose === purpose && !document.effective && !["CANCELLED", "DISAPPROVED"].includes(document.status)));
  const pendingRefund = isPending("REFUND");
  const pendingReimbursement = isPending("REIMBURSEMENT");
  const needsRefund = summary?.outcome === "For Refund" && Number(summary.amounts.advanceOutstanding) > 0;
  const needsReimbursement = summary?.outcome === "For Reimbursement" && Number(summary.amounts.reimbursementOutstanding) > 0;
  const canRefundTo = (type: CashAdvanceRefundReceiptType) => Boolean(summary?.allowedRefundDocumentTypes.includes(type) &&
    (summary.allowMultipleRefundDestinations || !summary.refundDocumentType || summary.refundDocumentType === type));
  const refundPermissions = { AR: summary?.permissions.canCreateAr, CR: summary?.permissions.canCreateCr, OR: summary?.permissions.canCreateOr };
  const showRefundActions = Boolean(needsRefund && !pendingRefund && !summary?.classificationWarning);
  // Reimbursement disabled in Cash Advance Settings (snapshot-first): offer no CV/DV the save would reject.
  const showReimbursementActions = Boolean(needsReimbursement && !pendingReimbursement && !summary?.classificationWarning &&
    summary?.allowExcessReimbursement !== false &&
    summary?.reimbursementJournalId && (summary.permissions.canCreateReimbursementCash || summary.permissions.canCreateReimbursementCheck));

  return {
    needsRefund,
    needsReimbursement,
    pendingRefund,
    pendingReimbursement,
    showRefundActions,
    showReimbursementActions,
    // Same order as the Cash Advance view buttons.
    refundTypes: showRefundActions ? (["OR", "CR", "AR"] as const).filter((type) => refundPermissions[type] && canRefundTo(type)) : [],
    reimbursementKinds: showReimbursementActions ? (["CV", "DV"] as const).filter((kind) =>
      kind === "CV" ? summary?.permissions.canCreateReimbursementCash : summary?.permissions.canCreateReimbursementCheck) : [],
  };
}
