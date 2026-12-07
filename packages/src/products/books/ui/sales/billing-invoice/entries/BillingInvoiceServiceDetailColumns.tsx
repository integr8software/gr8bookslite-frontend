import type { BillingInvoiceLineEntry } from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { createServiceInvoiceServiceDetailColumns } from "@gr8books/frontend/products/books/ui/sales/service-invoice/entries/ServiceInvoiceServiceDetailColumns";

type BillingInvoiceLineEntryUpdater = (
	rowId: string,
	updates: Partial<BillingInvoiceLineEntry>,
) => void;

export function createBillingInvoiceServiceDetailColumns(
	isReadonly: boolean,
	onUpdateEntry: BillingInvoiceLineEntryUpdater,
): ModuleDataEntryColumn<BillingInvoiceLineEntry>[] {
	const updateEntry = (rowId: string, updates: object) =>
		onUpdateEntry(rowId, updates as Partial<BillingInvoiceLineEntry>);
	const columns = createServiceInvoiceServiceDetailColumns(isReadonly, updateEntry);
	// Billing Invoice prices are always VAT inclusive, so the VAT Inc cell is shown read-only.
	const lockedVatInclusiveColumn = createServiceInvoiceServiceDetailColumns(true, updateEntry).find(
		(column) => column.id === "vatInclusive",
	);

	return columns.map((column) =>
		column.id === "vatInclusive" && lockedVatInclusiveColumn ? lockedVatInclusiveColumn : column,
	) as unknown as ModuleDataEntryColumn<BillingInvoiceLineEntry>[];
}
