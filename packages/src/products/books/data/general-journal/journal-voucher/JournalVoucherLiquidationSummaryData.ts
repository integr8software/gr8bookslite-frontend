import type { CashAdvanceRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import type {
  JournalVoucherLiquidationHistoryRow,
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
}): JournalVoucherLiquidationSummary | null {
  const { settlement, cashAdvance } = input;
  if (!settlement) return null;
  const released = toAmount(settlement.amounts?.released);
  // Only posted liquidations reduce the CA; this JV is counted once, as the current liquidation.
  const previous: JournalVoucherLiquidationHistoryRow[] = (settlement.journalVouchers ?? [])
    .filter((journal) => journal.status === "Posted" && journal.id !== input.currentJournalVoucherId && journal.amount != null)
    .map((journal) => ({ id: journal.id, date: journal.documentDate, documentNo: `${journal.number} (Liquidation)`, amount: toAmount(journal.amount), isCurrent: false }))
    .sort((left, right) => left.date.localeCompare(right.date));
  const previouslyLiquidated = round(previous.reduce((sum, row) => sum + row.amount, 0));
  const currentLiquidation = toAmount(input.currentLiquidation);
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
    pendingOutcome: overLiquidated > 0 ? "For Reimbursement" : remaining > 0 ? "For Refund" : null,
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
