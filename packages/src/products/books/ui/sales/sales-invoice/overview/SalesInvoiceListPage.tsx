"use client";

import { useState } from "react";
import { FileText, Search } from "lucide-react";
import {
	SalesInvoiceStatusFilterOptions,
	SalesInvoiceTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import {
	useSalesInvoiceStore,
	useSalesInvoiceTable,
} from "@gr8books/frontend/products/books/hooks/sales/sales-invoice/useSalesInvoice";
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
import { SalesInvoiceListHeaderActions } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/overview/SalesInvoiceListHeaderActions";
import { SalesInvoiceMetrics } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/overview/SalesInvoiceMetrics";
import { SalesInvoiceTableRow } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/overview/SalesInvoiceTableRow";
import { SalesInvoiceVoidDialog } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/overview/SalesInvoiceVoidDialog";
import { SalesInvoiceNumberRegisterDialog } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/overview/SalesInvoiceNumberRegisterDialog";
import type { SalesInvoiceRecord } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";

export function SalesInvoiceListPage() {
	const { invoices, isLoading, isRefreshing, lastSyncedAt, refreshRecords, updateInvoiceStatus, voidInvoice } = useSalesInvoiceStore();
	const [voidTarget, setVoidTarget] = useState<SalesInvoiceRecord | null>(null);
	const [isRegisterOpen, setIsRegisterOpen] = useState(false);
	const tableState = useSalesInvoiceTable(invoices);

	return (
		<section className="grid gap-3">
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
				actions={<SalesInvoiceListHeaderActions onOpenNumberRegister={() => setIsRegisterOpen(true)} />}
			/>

			<SalesInvoiceMetrics records={invoices} onStatusSelect={tableState.setStatusFilter} statusFilter={tableState.statusFilter} />

			<ModuleTable
				density="compact"
				emptyDescription="Try a different invoice number, customer, reference, amount, or status."
				emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
				emptyTitle="No sales invoices matched"
				isLoading={isLoading}
				isSyncing={isRefreshing}
				lastSyncedAt={lastSyncedAt}
				minWidthClassName="min-w-[74rem]"
				pageSizeOptions={[5, 10, 15, 20, 25, 50]}
				paginationLabel="entries"
				paginationStorageKey={SalesInvoiceTablePaginationStorageKey}
				table={tableState.table}
				tableTitle="Sales Invoice Entries"
				toolbar={
					<ModuleTableToolbar className="!grid-cols-1 !gap-2 rounded-none border-x-0 border-t-0 !p-3 shadow-none sm:!gap-2 sm:!p-3 xl:!grid-cols-[minmax(0,1fr)_auto]">
						<div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)]">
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
							label="Total Amount"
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
						</div>
						<div className="grid grid-cols-2 gap-2 xl:w-[7rem]">
							<ModuleTableColumnVisibilityButton table={tableState.table} />
							<ModuleTableResetButton className="px-2" isRefreshing={isRefreshing} onClick={refreshRecords} />
						</div>
					</ModuleTableToolbar>
				}
				renderRow={(row) => (
					<SalesInvoiceTableRow
						key={row.id}
						row={row}
						onUpdateStatus={updateInvoiceStatus}
						onVoid={setVoidTarget}
					/>
				)}
			/>
			<SalesInvoiceVoidDialog
				key={voidTarget?.id ?? "none"}
				invoice={voidTarget}
				onCancel={() => setVoidTarget(null)}
				onConfirm={async (reason) => {
					if (voidTarget && (await voidInvoice(voidTarget, reason))) setVoidTarget(null);
				}}
			/>
			<SalesInvoiceNumberRegisterDialog isOpen={isRegisterOpen} onClose={() => setIsRegisterOpen(false)} />
		</section>
	);
}
