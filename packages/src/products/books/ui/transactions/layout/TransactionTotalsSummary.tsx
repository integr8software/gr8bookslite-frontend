import { Fragment, type ReactNode } from "react";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

export type TransactionTotalsSummaryRow = {
  label: string;
  value: ReactNode;
};

export function TransactionTotalsSummary({
  children,
  className,
  defaultCollapsed = false,
  number,
  rows,
  title,
  totalLabel,
  totalValue,
}: {
  children?: ReactNode;
  className?: string;
  defaultCollapsed?: boolean;
  number?: number | string;
  rows: TransactionTotalsSummaryRow[];
  title: string;
  totalLabel: string;
  totalValue: ReactNode;
}) {
  return (
    <TransactionSection
      number={number}
      title={title}
      className={className}
      flush
      collapsible
      defaultCollapsed={defaultCollapsed}
    >
      <div className="bg-offwhite/45 px-4 py-4">
        <dl className="ml-auto grid w-full max-w-xl grid-cols-2 gap-x-6 gap-y-1 text-sm tabular-nums">
          {rows.map((row) => (
            <Fragment key={row.label}>
              <dt className="text-black">{row.label}</dt>
              <dd className="text-right text-black">{row.value}</dd>
            </Fragment>
          ))}
          <dt className="border-t border-darknavy/15 pt-2 font-bold text-black">{totalLabel}</dt>
          <dd className="border-t border-darknavy/15 pt-2 text-right text-sm font-bold text-black">{totalValue}</dd>
        </dl>
        {children}
      </div>
    </TransactionSection>
  );
}
