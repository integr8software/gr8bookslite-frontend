import { Fragment, type ReactNode } from "react";
import { TransactionSection } from "@gr8books/books/ui/transaction-screen/TransactionSection";

export type TransactionTotalsSummaryRow = {
	label: string;
	value: ReactNode;
};

export function TransactionTotalsSummary({
	className,
	defaultCollapsed = false,
	number,
	rows,
	title,
	totalLabel,
	totalValue,
}: {
	className?: string;
	defaultCollapsed?: boolean;
	number?: number | string;
	rows: TransactionTotalsSummaryRow[];
	title: string;
	totalLabel: string;
	totalValue: ReactNode;
}) {
	return (
		<TransactionSection number={number} title={title} className={className} flush collapsible defaultCollapsed={defaultCollapsed}>
			<div className="bg-offwhite/45 px-4 py-4">
				<dl className="ml-auto grid w-full max-w-xl grid-cols-2 gap-x-6 gap-y-1 text-sm tabular-nums">
					{rows.map((row) => (
						<Fragment key={row.label}>
							<dt className="text-darknavy/65">{row.label}</dt>
							<dd className="text-right">{row.value}</dd>
						</Fragment>
					))}
					<dt className="border-t border-darknavy/15 pt-2 font-bold text-darknavy">{totalLabel}</dt>
					<dd className="border-t border-darknavy/15 pt-2 text-right text-lg font-bold text-darknavy">{totalValue}</dd>
				</dl>
			</div>
		</TransactionSection>
	);
}
