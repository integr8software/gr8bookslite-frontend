import type { CashAdvanceRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceTypes";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceSettlementTypes";
import type {
  JournalVoucherLiquidationHistoryRow,
  JournalVoucherLiquidationOutcome,
  JournalVoucherLiquidationSummary,
  JournalVoucherSourceDetail,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";

type LiquidationSettlement = Pick<SettlementSummary, "id" | "transactionNo" | "documentDate" | "amounts" | "journalVouchers">;
type LiquidationCashAdvance = Pick<CashAdvanceRecord, "id" | "transNo" | "partyName" | "cashAdvanceTypeName" | "documentDate" | "liquidationDueDate" | "liquidationDueAt">;

const round = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;
const toAmount = (value: unknown) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? round(amount) : 0;
};

export function createJournalVoucherLiquidationSummary(input: {
  settlement: LiquidationSettlement | null | undefined;
  cashAdvance: LiquidationCashAdvance | null | undefined;
  currentJournalVoucherId?: string;
  currentJournalVoucherNo: string;
  currentJournalVoucherDate: string;
  currentLiquidation: number;
  /** This JV's copied-release preview outcome (drives the Continue buttons); omit to use the CA-wide balance. */
  previewOutcome?: JournalVoucherLiquidationOutcome | null;
}): JournalVoucherLiquidationSummary | null {
  const { settlement, cashAdvance } = input;
  if (!settlement) return null;
  const released = toAmount(settlement.amounts?.released);
  // The settlement API returns the raw status enum (POSTED); accept either casing.
  const isPosted = (status: string | undefined) => status?.toUpperCase() === "POSTED";
  const previous: JournalVoucherLiquidationHistoryRow[] = (settlement.journalVouchers ?? [])
    .filter((journal) => isPosted(journal.status) && journal.id !== input.currentJournalVoucherId && journal.amount != null)
    .map((journal) => ({ id: journal.id, date: journal.documentDate, documentNo: `${journal.number} (Liquidation)`, amount: toAmount(journal.amount), isCurrent: false }))
    .sort((left, right) => left.date.localeCompare(right.date));
  const currentLiquidation = toAmount(input.currentLiquidation);
  // B follows the backend's liquidated total (advance cleared + employee payable of posted, reconciled JVs),
  // so it matches the CA page. A posted current JV is already in that total; count it once, as C.
  const isCurrentPosted = Boolean(input.currentJournalVoucherId) && (settlement.journalVouchers ?? [])
    .some((journal) => journal.id === input.currentJournalVoucherId && isPosted(journal.status));
  const previouslyLiquidated = Math.max(0, round(toAmount(settlement.amounts?.liquidated) - (isCurrentPosted ? currentLiquidation : 0)));
  const totalLiquidated = round(previouslyLiquidated + currentLiquidation);
  const difference = round(released - totalLiquidated);
  const remaining = Math.max(0, difference);
  const overLiquidated = Math.max(0, -difference);
  return {
    cashAdvanceId: cashAdvance?.id ?? settlement.id ?? "",
    cashAdvanceNo: cashAdvance?.transNo || settlement.transactionNo || "",
    employeeName: cashAdvance?.partyName ?? "",
    cashAdvanceType: cashAdvance?.cashAdvanceTypeName ?? "",
    cashAdvanceDate: cashAdvance?.documentDate || settlement.documentDate || "",
    liquidationDueDate: cashAdvance?.liquidationDueAt?.slice(0, 10) || cashAdvance?.liquidationDueDate || "",
    released,
    previouslyLiquidated,
    currentLiquidation,
    totalLiquidated,
    remaining,
    overLiquidated,
    state: overLiquidated > 0 ? "Over-Liquidated" : remaining > 0 ? "Partially Liquidated" : "Fully Liquidated",
    // The next settlement step follows this JV's copied releases (as the Continue buttons do), not other releases or pending JVs.
    pendingOutcome: input.previewOutcome !== undefined ? input.previewOutcome : overLiquidated > 0 ? "For Reimbursement" : remaining > 0 ? "For Refund" : null,
    history: [
      ...previous,
      { id: input.currentJournalVoucherId ?? "current", date: input.currentJournalVoucherDate, documentNo: "This JV (Current)", amount: currentLiquidation, isCurrent: true },
    ],
  };
}

/** Copied CV/DV release rows stay in form state for accounting; the Cash Advance grid shows only expenses. */
export function getJournalVoucherVisibleDetails(details: JournalVoucherSourceDetail[], isCashAdvanceProcess: boolean) {
  return isCashAdvanceProcess ? details.filter((detail) => detail.source !== "CV" && detail.source !== "DV") : details;
}
