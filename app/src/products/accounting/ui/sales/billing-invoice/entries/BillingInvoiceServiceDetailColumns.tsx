import type { BillingInvoiceLineEntry } from "@/app/src/products/accounting/types/sales/billing-invoice/BillingInvoiceTypes";
import type { ModuleDataEntryColumn } from "@/app/src/products/accounting/ui/editable-entry-tables/ModuleDataEntry";
import { createServiceInvoiceServiceDetailColumns } from "@/app/src/products/accounting/ui/sales/service-invoice/entries/ServiceInvoiceServiceDetailColumns";

type BillingInvoiceLineEntryUpdater = (
	rowId: string,
	updates: Partial<BillingInvoiceLineEntry>,
) => void;

export function createBillingInvoiceServiceDetailColumns(
	isReadonly: boolean,
	onUpdateEntry: BillingInvoiceLineEntryUpdater,
): ModuleDataEntryColumn<BillingInvoiceLineEntry>[] {
	return createServiceInvoiceServiceDetailColumns(
		isReadonly,
		(rowId, updates) =>
			onUpdateEntry(
				rowId,
				updates as unknown as Partial<BillingInvoiceLineEntry>,
			),
	) as unknown as ModuleDataEntryColumn<BillingInvoiceLineEntry>[];
}
