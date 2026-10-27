"use client";

import { Search } from "lucide-react";
import {
	ItemCategoryPaginationStorageKey,
	getItemCategoryTableMinWidthClassName,
} from "@gr8books/frontend/products/books/constants/item-management/item-category/ItemCategoryConstants";
import { useItemCategoryTable } from "@gr8books/frontend/products/books/hooks/item-management/item-category/useItemCategoryTable";
import type { ItemCategoryTableProps } from "@gr8books/frontend/products/books/types/item-management/item-category/ItemCategoryTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ItemCategoryTableFilters } from "@gr8books/frontend/products/books/ui/item-management/item-category/ItemCategoryTableFilters";
import { ItemCategoryTableRow } from "@gr8books/frontend/products/books/ui/item-management/item-category/ItemCategoryTableRow";

export function ItemCategoryTable({
	accountingFilter,
	allRows,
	expandedIds,
	filteredRows,
	hasActiveFilters,
	isLoading,
	isRefreshing,
	lastSyncedAt,
	permissions,
	query,
	statusFilter,
	onAccountingFilterChange,
	onEditRecord,
	onQueryChange,
	onRefresh,
	onStatusChange,
	onStatusFilterChange,
	onToggleExpanded,
	onViewRecord,
}: ItemCategoryTableProps) {
	const table = useItemCategoryTable(filteredRows);
	const exportFilteredRows = table
		.getPrePaginationRowModel()
		.rows.map((row) => row.original);
	const tableMinWidthClassName = getItemCategoryTableMinWidthClassName(
		table.getVisibleLeafColumns().length,
	);

	return (
		<div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
			<ModuleTable
				variant="embedded"
				emptyDescription="Add a category to start grouping inventory, services, and item groups."
				emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
				emptyTitle="No categories found"
				isLoading={isLoading}
				isSyncing={isRefreshing}
				lastSyncedAt={lastSyncedAt}
				minWidthClassName={`${tableMinWidthClassName} table-fixed`}
				paginationStorageKey={ItemCategoryPaginationStorageKey}
				table={table}
				tableTitle="Item Categories"
				toolbar={
					<ItemCategoryTableFilters
						accountingFilter={accountingFilter}
						exportAllRows={allRows}
						exportFilteredRows={exportFilteredRows}
						hasActiveFilters={hasActiveFilters}
						isRefreshing={isRefreshing}
						permissions={permissions}
						query={query}
						statusFilter={statusFilter}
						table={table}
						onAccountingFilterChange={onAccountingFilterChange}
						onQueryChange={onQueryChange}
						onRefresh={onRefresh}
						onStatusFilterChange={onStatusFilterChange}
					/>
				}
				renderRow={(row) => (
					<ItemCategoryTableRow
						key={row.id}
						expandedIds={expandedIds}
						permissions={permissions}
						row={row}
						onEditRecord={onEditRecord}
						onStatusChange={onStatusChange}
						onToggleExpanded={onToggleExpanded}
						onViewRecord={onViewRecord}
					/>
				)}
			/>
		</div>
	);
}
