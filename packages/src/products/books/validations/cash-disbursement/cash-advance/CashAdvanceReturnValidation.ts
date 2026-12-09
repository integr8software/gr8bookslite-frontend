import type { CashAdvanceReturnSummary } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceSettlementTypes";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

/** Mirrors the backend rule: with partial returns disabled, one receipt must return the whole unliquidated balance. */
export function validateCashAdvancePartialReturn(summary: CashAdvanceReturnSummary | null) {
  if (!summary || summary.allowPartialReturns || summary.state !== "Partially Settled") return null;
  const fullBalance = Math.round((summary.remaining + summary.currentReturn) * 100) / 100;
  return `Partial returns are disabled in Cash Advance Settings. Return the full ${formatAmount(fullBalance)} in this receipt.`;
}
