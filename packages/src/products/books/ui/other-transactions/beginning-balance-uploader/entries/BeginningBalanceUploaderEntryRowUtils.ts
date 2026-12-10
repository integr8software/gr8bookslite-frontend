import type { BeginningBalanceUploaderRow } from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";

export function calculateEntryRowDebitCredit(row: BeginningBalanceUploaderRow) {
  const debit = Number.parseFloat(row.debit.replace(/,/g, "")) || 0;
  const credit = Number.parseFloat(row.credit.replace(/,/g, "")) || 0;
  return { debit, credit };
}

export function formatEntryAmountCell(value: string | number) {
  const num = typeof value === "string" ? Number.parseFloat(value.replace(/,/g, "")) : value;
  return Number.isFinite(num) && num !== 0 ? formatCurrency(num) : "";
}
