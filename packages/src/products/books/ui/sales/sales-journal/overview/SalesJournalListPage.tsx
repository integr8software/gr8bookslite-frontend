"use client";

import { FileText, Search } from "lucide-react";
import {
	SalesJournalStatusFilterOptions,
	SalesJournalTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/sales/sales-journal/SalesJournalConstants";
import { useSalesJournalListPage } from "@gr8books/frontend/products/books/hooks/sales/sales-journal/useSalesJournalListPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { AmountRangePicker } from "@gr8books/frontend/shared/ui/amount-range-picker/AmountRangePicker";
import { DateRangePicker } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { SalesJournalListHeaderActions } from "@gr8books/frontend/products/books/ui/sales/sales-journal/overview/SalesJournalListHeaderActions";
import { SalesJournalMetrics } from "@gr8books/frontend/products/books/ui/sales/sales-journal/overview/SalesJournalMetrics";
import { SalesJournalTableRow } from "@gr8books/frontend/products/books/ui/sales/sales-journal/overview/SalesJournalTableRow";

export function SalesJournalListPage() {
	const {
		amountRange,
		dateRange,
		handleConfirmDelete,
		handleQueryChange,
		isLoading,
		isMutating,
		lastSyncedAt,
		pendingDeleteRecord,
		query,
		records,
		resetFilters,
		setAmountRange,
		setDateRange,
		setPendingDeleteRecord,
		setStatusFilter,
		statusFilter,
		table,
		updateRecordStatus,
	} = useSalesJournalListPage();

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="panel"
				titleAs="h1"
				title="Sales Journal"
				description="Search sales journals, review document dates, and create or update accounting entries."
				eyebrow={
					<>
						<FileText className="h-3.5 w-3.5" aria-hidden="true" />
						Sales
					</>
				}
				actions={<SalesJournalListHeaderActions />}
			/>

			<SalesJournalMetrics records={records} />

			<ModuleTable
				emptyDescription="Try a different document number, party, date, amount, or status."
				emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
				emptyTitle="No sales journals matched"
				isLoading={isLoading}
				lastSyncedAt={lastSyncedAt}
				minWidthClassName="min-w-[86rem]"
				pageSizeOptions={[5, 10, 15, 20, 25, 50]}
				paginationLabel="entries"
				paginationStorageKey={SalesJournalTablePaginationStorageKey}
				table={table}
				tableTitle="Journal entries"
				toolbar={
					<ModuleTableToolbar className="xl:grid-cols-[minmax(18rem,2fr)_minmax(14rem,1fr)_minmax(14rem,1fr)_minmax(12rem,1fr)_auto]">
						<ModuleTableSearch
							label="Search sales journals"
							value={query}
							onChange={handleQueryChange}
							placeholder="Search by document no., party, remarks, or status"
						/>
						<DateRangePicker
							label="Document Date"
							value={dateRange}
							onChange={setDateRange}
						/>
						<AmountRangePicker
							label="Debit Amount"
							value={amountRange}
							onChange={setAmountRange}
						/>
						<ModuleTableFilterSelect
							label="Status"
							value={statusFilter}
							options={SalesJournalStatusFilterOptions}
							onChange={(value) =>
								setStatusFilter(
									value as Parameters<typeof setStatusFilter>[0],
								)
							}
						/>
						<ModuleTableResetButton onClick={resetFilters} />
					</ModuleTableToolbar>
				}
				renderRow={({ id, original }) => (
					<SalesJournalTableRow
						key={id}
						record={original}
						onDeleteRecord={setPendingDeleteRecord}
						onUpdateStatus={updateRecordStatus}
					/>
				)}
			/>

			<AppDialog
				isOpen={Boolean(pendingDeleteRecord)}
				isPending={isMutating}
				title="Delete sales journal?"
				description={`This will remove ${pendingDeleteRecord?.documentNo ?? "the selected sales journal"}.`}
				confirmLabel="Delete Sales Journal"
				tone="danger"
				onCancel={() => setPendingDeleteRecord(null)}
				onConfirm={handleConfirmDelete}
			/>
		</section>
	);
}
