import { getCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { getDisbursementVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { JournalVoucherHref } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import type { CashAdvanceProcessSource } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceProcessTypes";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import type { CashAdvanceVoucherHistoryRow, CashAdvanceVoucherSummaryContext, CashAdvanceVoucherSummaryRow } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceVoucherSummaryTypes";

// Money is converted to integer cents before addition/subtraction. Missing evidence stays unavailable.
function cents(value: string | number | null | undefined): number | null {
  if (value == null || value === "") return null;
  const text = String(value).replaceAll(",", "").trim();
  if (!/^-?\d+(?:\.\d{1,2})?$/.test(text)) return null;
  const [whole, fraction = ""] = text.replace("-", "").split(".");
  const result = (Number(whole) * 100 + Number(fraction.padEnd(2, "0"))) * (text.startsWith("-") ? -1 : 1);
  return Number.isSafeInteger(result) ? result : null;
}

export function createCashAdvanceVoucherSummary(source: CashAdvanceProcessSource, summary: SettlementSummary, context: CashAdvanceVoucherSummaryContext) {
  const isReimbursement = source.role === "REIMBURSEMENT";
  const isCurrent = (document: { type: string; documentId: string }) => document.type === context.documentType && document.documentId === context.documentId;
  const currentDocument = summary.documents.find(isCurrent);
  const currentRows = context.entries.filter((entry) => isReimbursement
    ? entry.refId?.trim().toUpperCase() === `CA-REIMBURSEMENT:${source.id}`
    : entry.cashAdvanceDetailId === source.id && !/^CA-REIMBURSEMENT/i.test(entry.refId ?? ""));
  // View can include older vouchers without local source metadata. Use persisted per-CA allocation there.
  const currentCents = currentRows.length ? currentRows.reduce<number | null>((total, entry) => {
    const debit = cents(entry.debit);
    const credit = cents(entry.credit);
    return total == null || debit == null || credit == null ? null : total + debit - credit;
  }, 0) : context.documentId ? cents(currentDocument?.amount ?? summary.pendingReleaseDocuments.find(isCurrent)?.amount) : null;
  const amount = (value: string | number | null | undefined) => {
    const valueInCents = cents(value);
    return valueInCents == null ? null : valueInCents / 100;
  };
  const row = (label: string, value: string | number | null | undefined, highlighted = false): CashAdvanceVoucherSummaryRow => ({ label, amount: amount(value), highlighted });
  const warnings = [summary.classificationWarning, summary.reimbursementWarning, summary.historicalWarning, getCashAdvanceCheckReleaseWarning(summary)].filter(
    (warning): warning is string => Boolean(warning),
  );
  if (summary.needsReconciliation) warnings.push("This Cash Advance requires reconciliation. Review its accounting entries before preparing payment.");

  let rows: CashAdvanceVoucherSummaryRow[];
  let history: CashAdvanceVoucherHistoryRow[];
  if (isReimbursement) {
    rows = [
      row("Total CA Released", summary.amounts.released),
      row("Gross Liquidation", summary.amounts.grossLiquidated),
      ...(Number(summary.amounts.liquidationWithholding) ? [row("Less: Expanded Withholding Tax", summary.amounts.liquidationWithholding)] : []),
      row("Net Liquidation", summary.amounts.liquidated),
      row("Employee Payable", summary.amounts.employeePayable),
      row("Total Reimbursed", summary.amounts.reimbursed),
      { label: "Current Voucher Amount", amount: currentCents == null ? null : currentCents / 100 },
      row("Outstanding Reimbursement", summary.amounts.reimbursementOutstanding, true),
    ];
    history = Array.from(new Map(summary.journalVouchers.map((journal) => [journal.id, journal])).values()).map((journal) => ({
      key: journal.id, number: journal.number, date: journal.documentDate, status: journal.status,
      amount: amount(journal.amount), href: `${JournalVoucherHref}/view/${journal.id}`,
      // The existing API returns the JV's document total, not a CA-specific expense allocation.
      note: "JV document total",
    }));
  } else {
    const posted = cents(summary.amounts.released);
    const approved = cents(summary.amounts.approved);
    const cancelled = cents(summary.amounts.releaseCancelled);
    const pending = Array.from(new Map(summary.pendingReleaseDocuments.filter((document) => !isCurrent(document)).map((document) => [`${document.type}:${document.documentId}`, document])).values())
      .reduce<number | null>((total, document) => {
        const value = cents(document.amount);
        return total == null || value == null ? null : total + value;
      }, 0);
    const inactive = ["CANCELLED", "DISAPPROVED", "VOID", "VOIDED"].includes(context.status.toUpperCase());
    const currentAlreadyReleased = Boolean(currentDocument?.effective);
    const available = approved == null || cancelled == null || posted == null || pending == null ? null : approved - cancelled - posted - pending;
    const afterCurrent = available == null || currentCents == null ? null : available - (currentAlreadyReleased || inactive ? 0 : currentCents);
    if (afterCurrent != null && afterCurrent < 0) warnings.push("This voucher and existing releases exceed the remaining release commitment.");
    rows = [
      row("Requested Amount", summary.amounts.requested),
      ...(summary.approvalAmountEnabled ? [row("Approved Amount", summary.amounts.approved)] : []),
      ...(Number(summary.amounts.releaseCancelled) ? [row("Cancelled Remainder", summary.amounts.releaseCancelled)] : []),
      row("Posted Releases", summary.amounts.released),
      { label: "Other Pending Releases", amount: pending == null ? null : pending / 100 },
      { label: "Current Voucher Amount", amount: currentCents == null ? null : currentCents / 100 },
      { label: currentAlreadyReleased ? "Remaining Release Capacity" : "Available Before This Voucher", amount: available == null ? null : available / 100 },
      { label: "Remaining After This Voucher", amount: afterCurrent == null ? null : afterCurrent / 100, highlighted: true },
    ];
    const releases = new Map(summary.documents.filter((document) => document.purpose === "ADVANCE_RELEASE").map((document) => [`${document.type}:${document.documentId}`, document]));
    for (const document of summary.pendingReleaseDocuments) {
      const key = `${document.type}:${document.documentId}`;
      if (!releases.has(key)) releases.set(key, { ...document, id: key, purpose: "ADVANCE_RELEASE", effective: false });
    }
    history = Array.from(releases, ([key, document]) => ({
      key, number: document.number || `${document.type} #${document.documentId}`, date: document.documentDate,
      status: document.status, amount: amount(document.amount),
      href: document.type === "CV" ? getCashVoucherViewLink(document.documentId) : getDisbursementVoucherViewLink(document.documentId),
      note: summary.releaseConfirmations?.find((confirmation) => confirmation.documentType === document.type && confirmation.documentId === document.documentId)?.reason,
    }));
  }
  return { isReimbursement, rows, history, warnings };
}

/**
 * A Cash Advance released or reimbursed by check moves forward only when every check on the DV is released.
 * Returns the waiting message, or null when no posted DV is waiting for its checks.
 */
export function getCashAdvanceCheckReleaseWarning(summary: Pick<SettlementSummary, "documents" | "awaitingCheckReleaseDocuments">): string | null {
  const numbers = [
    ...(summary.awaitingCheckReleaseDocuments ?? []).map((document) => document.number),
    ...summary.documents.filter((document) => document.awaitingCheckRelease).map((document) => document.number),
  ].filter((number, index, all): number is string => Boolean(number) && all.indexOf(number) === index);
  if (!numbers.length) return null;
  return `Waiting for check release: ${numbers.join(", ")}. Release all checks in Check Releasing before this Cash Advance moves forward.`;
}
