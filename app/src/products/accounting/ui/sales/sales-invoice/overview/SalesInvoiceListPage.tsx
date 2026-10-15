"use client";

import { FileText, Search } from "lucide-react";
import {
	SalesInvoiceStatusFilterOptions,
	SalesInvoiceTablePaginationStorageKey,
} from "@/app/src/products/accounting/constants/sales/sales-invoice/SalesInvoiceConstants";
import {
	useSalesInvoiceStore,
	useSalesInvoiceTable,
} from "@/app/src/products/accounting/hooks/sales/sales-invoice/useSalesInvoice";
import { AmountRangePicker } from "@/app/src/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@/app/src/shared/ui/date-range-picker/DateRangePicker";
import { ModuleHeader } from "@/app/src/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@/app/src/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@/app/src/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { SalesInvoiceListHeaderActions } from "@/app/src/products/accounting/ui/sales/sales-invoice/overview/SalesInvoiceListHeaderActions";
import { SalesInvoiceMetrics } from "@/app/src/products/accounting/ui/sales/sales-invoice/overview/SalesInvoiceMetrics";
import { SalesInvoiceTableRow } from "@/app/src/products/accounting/ui/sales/sales-invoice/overview/SalesInvoiceTableRow";

export function SalesInvoiceListPage() {
	const { invoices, lastSyncedAt, updateInvoiceStatus } = useSalesInvoiceStore();
	const tableState = useSalesInvoiceTable(invoices);

	return (
		<section className="grid gap-5">
			<ModuleHeader
				variant="panel"
				titleAs="h1"
				title="Sales Invoice"
				description="Prepare sales invoices, review customer billing details, and track invoice status."
				eyebrow={
					<>
						<FileText className="h-3.5 w-3.5" aria-hidden="true" />
						Sales
					</>
				}
				actions={<SalesInvoiceListHeaderActions />}
			/>

			<SalesInvoiceMetrics records={invoices} onStatusSelect={tableState.setStatusFilter} statusFilter={tableState.statusFilter} />

			<ModuleTable
				emptyDescription="Try a different invoice number, customer, reference, amount, or status."
				emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
				emptyTitle="No sales invoices matched"
				lastSyncedAt={lastSyncedAt}
				minWidthClassName="min-w-[88rem]"
				pageSizeOptions={[5, 10, 15, 20, 25, 50]}
				paginationLabel="entries"
				paginationStorageKey={SalesInvoiceTablePaginationStorageKey}
				table={tableState.table}
				tableTitle="Sales invoice entries"
				toolbar={
					<ModuleTableToolbar className="xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)_auto]">
						<ModuleTableSearch
							label="Search Sales Invoices"
							value={tableState.query}
							onChange={tableState.setQuery}
							placeholder="Search by invoice no., customer, or reference"
						/>
						<DateRangePicker
							label="Date Range"
							value={tableState.dateRange}
							onChange={tableState.setDateRange}
						/>
						<AmountRangePicker
							label="Amount"
							value={tableState.amountRange}
							onChange={tableState.setAmountRange}
						/>
						<ModuleTableFilterSelect
							label="Status"
							value={tableState.statusFilter}
							options={SalesInvoiceStatusFilterOptions}
							onChange={(value) =>
								tableState.setStatusFilter(
									value as Parameters<typeof tableState.setStatusFilter>[0],
								)
							}
						/>
						<ModuleTableResetButton onClick={tableState.resetFilters} />
					</ModuleTableToolbar>
				}
				renderRow={({ id, original }) => (
					<SalesInvoiceTableRow
						key={id}
						record={original}
						rowId={id}
						onUpdateStatus={updateInvoiceStatus}
					/>
				)}
			/>
		</section>
	);
}
