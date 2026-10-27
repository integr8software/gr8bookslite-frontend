"use client";

import { FileText, Search } from "lucide-react";
import {
	BillingInvoiceStatusFilterOptions,
	BillingInvoiceTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/sales/billing-invoice/BillingInvoiceConstants";
import {
	useBillingInvoiceStore,
	useBillingInvoiceTable,
} from "@gr8books/frontend/products/books/hooks/sales/billing-invoice/useBillingInvoice";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableColumnVisibilityButton,
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { BillingInvoiceListHeaderActions } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/overview/BillingInvoiceListHeaderActions";
import { BillingInvoiceMetrics } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/overview/BillingInvoiceMetrics";
import { BillingInvoiceTableRow } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/overview/BillingInvoiceTableRow";

export function BillingInvoiceListPage() {
	const { invoices, isLoading, isRefreshing, lastSyncedAt, refreshRecords, updateInvoiceStatus } =
		useBillingInvoiceStore();
	const tableState = useBillingInvoiceTable(invoices);

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="panel"
				titleAs="h1"
				title="Billing Invoice"
				description="Prepare billing charges, tax amounts, shipment references, and invoice line entries."
				eyebrow={
					<>
						<FileText className="h-3.5 w-3.5" aria-hidden="true" />
						Sales
					</>
				}
				actions={<BillingInvoiceListHeaderActions />}
			/>

			<BillingInvoiceMetrics records={invoices} onStatusSelect={tableState.setStatusFilter} statusFilter={tableState.statusFilter} />

			<ModuleTable
				density="compact"
				emptyDescription="Try a different transaction number, customer, invoice, reference, or status."
				emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
				emptyTitle="No billing invoices matched"
				isLoading={isLoading}
				isSyncing={isRefreshing}
				minWidthClassName="min-w-[74rem]"
				paginationLabel="entries"
				paginationStorageKey={BillingInvoiceTablePaginationStorageKey}
				lastSyncedAt={lastSyncedAt}
				pageSizeOptions={[5, 10, 15, 20, 25, 50]}
				table={tableState.table}
				tableTitle="Billing Invoice Entries"
				toolbar={<BillingInvoiceTableToolbar tableState={tableState} isRefreshing={isRefreshing} refreshRecords={refreshRecords} />}
				renderRow={(row) => (
					<BillingInvoiceTableRow
						key={row.id}
						row={row}
						onUpdateStatus={updateInvoiceStatus}
					/>
				)}
			/>
		</section>
	);
}

function BillingInvoiceTableToolbar({
	tableState,
	isRefreshing,
	refreshRecords,
}: {
	tableState: ReturnType<typeof useBillingInvoiceTable>;
	isRefreshing: boolean;
	refreshRecords: () => void;
}) {
	return (
		<ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
			<div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
			<ModuleTableSearch
				label="Search Billing Invoices"
				value={tableState.query}
				onChange={tableState.setQuery}
				placeholder="Search by trans no., customer, invoice no., or reference"
			/>
			<DateRangePicker
				label="Date Range"
				value={tableState.dateRange}
				onChange={tableState.setDateRange}
			/>
			<AmountRangePicker
				label="Total Amount"
				value={tableState.amountRange}
				onChange={tableState.setAmountRange}
			/>
			<ModuleTableFilterSelect
				label="Status"
				value={tableState.statusFilter}
				options={BillingInvoiceStatusFilterOptions}
				onChange={(value) =>
					tableState.setStatusFilter(
						value as Parameters<typeof tableState.setStatusFilter>[0],
					)
				}
			/>
			</div>
			<div className="grid grid-cols-2 gap-2 xl:w-[7rem]">
				<ModuleTableColumnVisibilityButton table={tableState.table} />
				<ModuleTableResetButton className="px-2" isRefreshing={isRefreshing} onClick={refreshRecords} />
			</div>
		</ModuleTableToolbar>
	);
}
