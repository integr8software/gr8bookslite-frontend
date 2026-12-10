import { CashVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { formatCashAdvanceAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import type { CashAdvanceProcessDocumentType, CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceProcessTypes";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettlementTypes";

export function getCashAdvanceProcessStage(role?: CashAdvanceProcessSource["role"]) {
  return role === "ADVANCE_RELEASE" ? "RELEASE" : role === "LIQUIDATION" ? "LIQUIDATION" : "SETTLEMENT";
}

/** Cash Advances a voucher releases (line links) or reimburses (voucher link). */
export function getCopiedCashAdvanceVoucherSources(
  entries: Array<{ source?: { cashAdvanceId?: string } }>,
  cashAdvanceReimbursementId?: string,
): CashAdvanceProcessSource[] {
  const sources: CashAdvanceProcessSource[] = [
    ...entries.flatMap((entry): CashAdvanceProcessSource[] => (entry.source?.cashAdvanceId ? [{ id: entry.source.cashAdvanceId, role: "ADVANCE_RELEASE" }] : [])),
    ...(cashAdvanceReimbursementId ? [{ id: cashAdvanceReimbursementId, role: "REIMBURSEMENT" as const }] : []),
  ];
  return Array.from(new Map(sources.map((source) => [source.id, source])).values());
}

const CashAdvanceProcessDocumentLabels: Record<CashAdvanceProcessDocumentType, string> = {
  CV: "Cash Voucher",
  DV: "Disbursement Voucher",
  JV: "Journal Voucher",
  AR: "Acknowledgement Receipt",
  CR: "Collection Receipt",
  OR: "Official Receipt",
};

/**
 * Step frame shown while the Cash Advance workflow loads, so the tracker keeps its place like other
 * process trackers instead of flashing text. The source role, when known, decides the current stage.
 */
export function createCashAdvanceLoadingSteps(documentType: CashAdvanceProcessDocumentType, documentNo?: string, role?: CashAdvanceProcessSource["role"]) {
  const currentStep = role
    ? getCashAdvanceProcessStage(role)
    : documentType === "JV"
      ? "LIQUIDATION"
      : documentType === "CV" || documentType === "DV"
        ? "RELEASE"
        : "SETTLEMENT";
  const current = { label: CashAdvanceProcessDocumentLabels[documentType], documentNo: documentNo || documentType };
  const steps = [
    { code: "CA", label: "Cash Advance" },
    { code: "RELEASE", label: "Release (CV/DV)" },
    { code: "LIQUIDATION", label: "Liquidation (JV)" },
    { code: "SETTLEMENT", label: "Settlement" },
  ].map((step) => (step.code === currentStep ? { ...step, ...current } : step));
  return { currentStep, steps };
}

/**
 * Approved amount still available to release: approved − released − cancelled releases − pending release vouchers
 * − posted CVs and DVs waiting for their cash or checks to be released (not counted as released yet, but they hold the amount).
 */
export function getCashAdvanceRemainingReleaseAmount(summary: SettlementSummary | undefined) {
  if (!summary) return 0;
  const pending = [...summary.pendingReleaseDocuments, ...(summary.awaitingCheckReleaseDocuments ?? [])]
    .reduce((sum, document) => sum + (Number(document.amount) || 0), 0);
  return Math.max(0, Number(summary.amounts.approved) - Number(summary.amounts.released) - Number(summary.amounts.releaseCancelled) - pending);
}

/** "Create … release" menu entries for a partially released Cash Advance, until it is fully released. */
export function createCashAdvanceAdditionalReleaseReferences({
  amount,
  sourceCaNo,
  currency,
  canCreateCv,
  canCreateDv,
}: {
  amount: number;
  sourceCaNo?: string;
  currency: string;
  canCreateCv: boolean;
  canCreateDv: boolean;
}): Array<{ label: string; href: string }> {
  if (!(amount > 0)) return [];
  const query = sourceCaNo ? `?${new URLSearchParams({ sourceCaNo })}` : "";
  const value = `${currency} ${formatCashAdvanceAmount(amount)}`;
  return [
    ...(canCreateDv ? [{ label: `Create Disbursement Voucher release · ${value}`, href: `${DisbursementVoucherAddLink}${query}` }] : []),
    ...(canCreateCv ? [{ label: `Create Cash Voucher release · ${value}`, href: `${CashVoucherAddLink}${query}` }] : []),
  ];
}
