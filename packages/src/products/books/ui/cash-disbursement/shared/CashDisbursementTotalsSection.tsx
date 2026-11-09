import type { ReactNode } from "react";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export function CashDisbursementTotalsSection({
  children,
  currency,
  number,
  rows,
  title,
  totalAmount,
  totalLabel = "Total Amount",
  showCurrencySymbol = true,
}: {
  children?: ReactNode;
  currency: string;
  number?: number;
  rows: { label: string; amount: number | string; deduction?: boolean }[];
  title: string;
  totalAmount: number | string;
  totalLabel?: string;
  showCurrencySymbol?: boolean;
}) {
  const format = (amount: number | string) => {
    const value = parseMoneyNumberInput(amount);
    const formatted = formatAmount(Math.abs(value));
    const withSign = value < 0 ? `(${formatted})` : formatted;
    return showCurrencySymbol ? `${currency.trim() || "PHP"} ${withSign}` : withSign;
  };

  return (
    <TransactionTotalsSummary
      className="[&_h2]:text-black [&_dt]:text-black [&_dd]:text-black"
      number={number}
      title={title}
      rows={rows.map((row) => ({ label: row.label, value: `${row.deduction ? "− " : ""}${format(row.amount)}` }))}
      totalLabel={totalLabel}
      totalValue={format(totalAmount)}
    >
      {children}
    </TransactionTotalsSummary>
  );
}
