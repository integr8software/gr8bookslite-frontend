"use client";

import { Search } from "lucide-react";
import { TransactionTypePaginationStorageKey } from "@gr8books/frontend/products/books/constants/item-management/inventory-transaction-type/TransactionTypeConstants";
import { getTransactionTypeTableMinWidthClassName } from "@gr8books/frontend/products/books/data/item-management/inventory-transaction-type/TransactionTypeData";
import { createTransactionTypeTableRecord } from "@gr8books/frontend/products/books/hooks/item-management/inventory-transaction-type/useTransactionTypeTable";
import type { TransactionTypeTableProps } from "@gr8books/frontend/products/books/types/item-management/inventory-transaction-type/TransactionTypeTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { TransactionTypeFilters } from "@gr8books/frontend/products/books/ui/item-management/inventory-transaction-type/TransactionTypeFilters";
import { TransactionTypeTableRow } from "@gr8books/frontend/products/books/ui/item-management/inventory-transaction-type/TransactionTypeTableRow";

export function TransactionTypeTable({
	filteredTransactionTypes,
	hasActiveFilters,
	isLoading,
	isRefreshing,
	isSyncing,
	lastSyncedAt,
	moduleFilter,
	moduleFilterOptions,
	searchTerm,
	statusFilter,
	table,
	transactionTypes,
	onEdit,
	onModuleFilterChange,
	onRefresh,
	onSearchTermChange,
	onStatusFilterChange,
	onToggleStatus,
	onView,
}: TransactionTypeTableProps) {
	const tableMinWidthClassName = getTransactionTypeTableMinWidthClassName(
		table.getVisibleLeafColumns().length,
	);
	const exportAllRows = transactionTypes.map(createTransactionTypeTableRecord);
	const exportFilteredRows = filteredTransactionTypes.map(
		createTransactionTypeTableRecord,
	);

	return (
		<div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
			<ModuleTable
				variant="embedded"
				emptyDescription="Add an inventory transaction type to start classifying goods receipt and goods issue movements."
				emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
				emptyTitle="No Inventory Transaction Types Found"
				isLoading={isLoading}
				isSyncing={isSyncing}
				lastSyncedAt={lastSyncedAt}
				minWidthClassName={`${tableMinWidthClassName} table-fixed`}
				paginationStorageKey={TransactionTypePaginationStorageKey}
				table={table}
				tableTitle="Inventory Transaction Types"
				toolbar={
					<TransactionTypeFilters
						exportAllRows={exportAllRows}
						exportFilteredRows={exportFilteredRows}
						hasActiveFilters={hasActiveFilters}
						isRefreshing={isRefreshing}
						moduleFilter={moduleFilter}
						moduleFilterOptions={moduleFilterOptions}
						searchTerm={searchTerm}
						statusFilter={statusFilter}
						table={table}
						onModuleFilterChange={onModuleFilterChange}
						onRefresh={onRefresh}
						onSearchTermChange={onSearchTermChange}
						onStatusFilterChange={onStatusFilterChange}
					/>
				}
				renderRow={(row) => (
					<TransactionTypeTableRow
						key={row.id}
						row={row}
						onEdit={onEdit}
						onToggleStatus={onToggleStatus}
						onView={onView}
					/>
				)}
			/>
		</div>
	);
}
