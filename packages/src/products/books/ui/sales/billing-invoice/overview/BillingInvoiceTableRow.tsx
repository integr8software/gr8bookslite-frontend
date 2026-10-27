import type { Row } from "@tanstack/react-table";
import {
	formatBillingInvoiceCurrency,
	formatBillingInvoiceDate,
} from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import type {
	BillingInvoiceRecord,
	BillingInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import { BillingInvoiceRecordActions } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/overview/BillingInvoiceRecordActions";
import { BillingInvoiceStatusBadge } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/overview/BillingInvoiceStatusBadge";

export function BillingInvoiceTableRow({
	row,
	onUpdateStatus,
}: {
	row: Row<BillingInvoiceRecord>;
	onUpdateStatus: (
		record: BillingInvoiceRecord,
		status: BillingInvoiceStatus,
	) => void;
}) {
	const record = row.original;
	const cells = {
		transactionNo: record.transactionNo,
		documentDate: formatBillingInvoiceDate(record.documentDate),
		customerName: record.customerName,
		invoiceNo: record.invoiceNo,
		referenceNo: record.referenceNo,
		amount: formatBillingInvoiceCurrency(record.amount),
		status: <BillingInvoiceStatusBadge status={record.status} />,
		actions: <BillingInvoiceRecordActions record={record} onUpdateStatus={onUpdateStatus} />,
	};

	return (
		<tr
			key={row.id}
			className="module-table-row border-b border-darknavy/8 last:border-b-0"
		>
			{row.getVisibleCells().map((cell) => (
				<td
					key={cell.id}
					className={
						cell.column.id === "transactionNo"
							? "font-semibold text-skyblue"
							: cell.column.id === "amount"
								? "font-semibold text-darknavy"
								: cell.column.id === "actions"
									? "text-center"
									: undefined
					}
				>
					{cells[cell.column.id as keyof typeof cells]}
				</td>
			))}
		</tr>
	);
}
