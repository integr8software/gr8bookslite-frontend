import type { CashAdvanceRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { CashAdvanceReturnSummary, SettlementSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";

type ReturnSettlement = Pick<SettlementSummary, "id" | "transactionNo" | "documentDate" | "currencyCode" | "amounts" | "documents" | "allowPartialReturns">;
type ReturnCashAdvance = Pick<CashAdvanceRecord, "id" | "transNo" | "partyName" | "documentDate">;

const refundDocumentTypes = new Set(["AR", "CR", "OR"]);
const round = (amount: number) => Math.round((amount + Number.EPSILON) * 100) / 100;
const toAmount = (value: unknown) => {
  const amount = Number(value);
  return Number.isFinite(amount) ? round(amount) : 0;
};

export function createCashAdvanceReturnSummary(input: {
  settlement: ReturnSettlement | null | undefined;
  cashAdvance: ReturnCashAdvance | null | undefined;
  currentReceiptId?: string;
  currentReturn: number;
}): CashAdvanceReturnSummary | null {
  const { settlement, cashAdvance } = input;
  if (!settlement) return null;
  const released = toAmount(settlement.amounts?.released);
  const liquidated = toAmount(settlement.amounts?.liquidated);
  // A posted current receipt is already an effective refund document; count it once, as D.
  const previouslyReturned = round(
    (settlement.documents ?? [])
      .filter((document) => document.effective && document.purpose === "REFUND" && refundDocumentTypes.has(document.type) && document.documentId !== input.currentReceiptId)
      .reduce((total, document) => total + toAmount(document.amount), 0),
  );
  const currentReturn = toAmount(input.currentReturn);
  const difference = round(released - liquidated - previouslyReturned - currentReturn);
  const remaining = Math.max(0, difference);
  const overReturned = Math.max(0, -difference);
  return {
    cashAdvanceId: cashAdvance?.id ?? settlement.id ?? "",
    cashAdvanceNo: cashAdvance?.transNo || settlement.transactionNo || "",
    employeeName: cashAdvance?.partyName ?? "",
    cashAdvanceDate: cashAdvance?.documentDate || settlement.documentDate || "",
    currencyCode: settlement.currencyCode,
    released,
    liquidated,
    previouslyReturned,
    currentReturn,
    remaining,
    overReturned,
    allowPartialReturns: settlement.allowPartialReturns ?? true,
    state: overReturned > 0 ? "Over-Returned" : remaining > 0 ? "Partially Settled" : "Fully Settled",
  };
}
