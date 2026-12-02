import { SalesInvoiceHref } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { isOfficialSalesInvoiceNumber } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceStatusData";
import type {
	SalesInvoiceRecord,
	SalesInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import {
	ModuleTableActionButton,
	ModuleTableActionLink,
	ModuleTableActions,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableActions";

export function SalesInvoiceRecordActions({
	onUpdateStatus,
	onVoid,
	record,
}: {
	onUpdateStatus: (record: SalesInvoiceRecord, status: SalesInvoiceStatus) => void;
	onVoid: (record: SalesInvoiceRecord) => void;
	record: SalesInvoiceRecord;
}) {
	// An issued (official) number is voided with a reason; temporary drafts are simply cancelled.
	const requiresVoid = record.status !== "Cancelled" && isOfficialSalesInvoiceNumber(record.invoiceNo);
	return (
		<ModuleTableActions className="justify-center">
			<ModuleTableActionLink
				href={`${SalesInvoiceHref}/view/${record.id}`}
				label={`View ${record.invoiceNo}`}
				variant="view"
			/>
			<ModuleTableActionLink
				href={`${SalesInvoiceHref}/edit/${record.id}`}
				label={`Edit ${record.invoiceNo}`}
				variant="edit"
			/>
			<ModuleTableActionButton
				label={
					record.status === "Cancelled"
						? `Reactivate ${record.invoiceNo}`
						: requiresVoid
							? `Void ${record.invoiceNo}`
							: `Cancel ${record.invoiceNo}`
				}
				onClick={() =>
					requiresVoid
						? onVoid(record)
						: onUpdateStatus(record, record.status === "Cancelled" ? "Active" : "Cancelled")
				}
				variant={record.status === "Cancelled" ? "active" : "inactive"}
			/>
		</ModuleTableActions>
	);
}
