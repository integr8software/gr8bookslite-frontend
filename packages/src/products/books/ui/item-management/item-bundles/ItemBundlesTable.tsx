import { Search } from "lucide-react";
import { ItemBundleStatusFilterOptions, ItemBundlesTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/item-management/item-bundles/ItemBundlesConstants";
import type { useItemBundlesListPage } from "@gr8books/frontend/products/books/hooks/item-management/item-bundles/useItemBundlesListPage";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableFilterSelect,
	ModuleTableColumnVisibilityButton,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ItemBundlesTableRow } from "@gr8books/frontend/products/books/ui/item-management/item-bundles/ItemBundlesTableRow";

type ItemBundlesListPageState = ReturnType<typeof useItemBundlesListPage>;

export function ItemBundlesTable({ page }: { page: ItemBundlesListPageState }) {
	return (
		<ModuleTable
			density="compact"
			emptyDescription="Add a bundle to group multiple component items under one sales item."
			emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
			emptyTitle="No item bundles found"
			isLoading={page.isLoading}
			lastSyncedAt={page.lastSyncedAt}
			minWidthClassName="min-w-0"
			paginationStorageKey={ItemBundlesTablePaginationStorageKey}
			table={page.table}
			tableTitle="Item Bundles"
			toolbar={
				<ModuleTableToolbar>
					<ModuleTableSearch
						label="Search item bundles"
						placeholder="Search by bundle, code, component, or status"
						value={page.query}
						onChange={page.handleQueryChange}
					/>
					<ModuleTableFilterSelect
						label="Status"
						value={page.statusFilter}
						options={ItemBundleStatusFilterOptions}
						onChange={page.handleStatusFilterChange}
					/>
					<ModuleTableResetButton onClick={page.resetFilters} />
					<ModuleTableColumnVisibilityButton table={page.table} />
				</ModuleTableToolbar>
			}
			renderRow={(row) => (
				<ItemBundlesTableRow
					key={row.id}
					row={row}
					onStatusChange={page.setPendingStatusRow}
				/>
			)}
		/>
	);
}
