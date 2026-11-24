import type { Row } from "@tanstack/react-table";
import {
	formatSalesInvoiceCurrency,
	formatSalesInvoiceDate,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFormatters";
import type {
	SalesInvoiceRecord,
	SalesInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import { SalesInvoiceRecordActions } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/overview/SalesInvoiceRecordActions";
import { SalesInvoiceStatusBadge } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/overview/SalesInvoiceStatusBadge";

export function SalesInvoiceTableRow({
	onUpdateStatus,
	onVoid,
	row,
}: {
	onUpdateStatus: (record: SalesInvoiceRecord, status: SalesInvoiceStatus) => void;
	onVoid: (record: SalesInvoiceRecord) => void;
	row: Row<SalesInvoiceRecord>;
}) {
	const record = row.original;
	const cells = {
		invoiceNo: record.invoiceNo,
		invoiceDate: formatSalesInvoiceDate(record.invoiceDate),
		customerName: record.customerName,
		referenceNo: record.referenceNo,
		dueDate: formatSalesInvoiceDate(record.dueDate),
		amount: formatSalesInvoiceCurrency(record.amount),
		status: <SalesInvoiceStatusBadge status={record.status} />,
		actions: <SalesInvoiceRecordActions record={record} onUpdateStatus={onUpdateStatus} onVoid={onVoid} />,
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
						cell.column.id === "invoiceNo"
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
