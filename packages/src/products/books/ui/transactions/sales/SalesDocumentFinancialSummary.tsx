import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

type SalesDocumentFinancialSummaryProps = {
  number?: number;
  grossAmount: number | string;
  netAmount: number | string;
  taxAmount: number | string;
};

export function SalesDocumentFinancialSummary({
  number = 3,
  grossAmount,
  netAmount,
  taxAmount,
}: SalesDocumentFinancialSummaryProps) {
  const format = (amount: number | string) =>
    new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(amount) || 0);

  return (
    <TransactionSection number={number} title="Invoice Summary" collapsible>
      <dl className="grid gap-3 sm:grid-cols-3">
        {[
          ["Net Amount", netAmount],
          ["Tax Amount", taxAmount],
          ["Gross Amount", grossAmount],
        ].map(([label, amount]) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-slate-50/60 px-4 py-3">
            <dt className="text-xs font-medium text-darknavy/55">{label}</dt>
            <dd className="mt-1 text-base font-semibold tabular-nums text-darknavy">{format(amount)}</dd>
          </div>
        ))}
      </dl>
    </TransactionSection>
  );
}
