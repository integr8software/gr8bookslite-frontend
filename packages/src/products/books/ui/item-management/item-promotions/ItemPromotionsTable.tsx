import { Search } from "lucide-react";
import {
	ItemPromotionStatusFilterOptions,
	ItemPromotionsTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/item-management/item-promotions/ItemPromotionsConstants";
import type { useItemPromotionsListPage } from "@gr8books/frontend/products/books/hooks/item-management/item-promotions/useItemPromotionsListPage";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
	ModuleTableColumnVisibilityButton,
	ModuleTableFilterSelect,
	ModuleTableResetButton,
	ModuleTableSearch,
	ModuleTableToolbar,
} from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTableToolbar";
import { ItemPromotionsTableRow } from "@gr8books/frontend/products/books/ui/item-management/item-promotions/ItemPromotionsTableRow";

type ItemPromotionsListPageState = ReturnType<typeof useItemPromotionsListPage>;

export function ItemPromotionsTable({
	page,
}: {
	page: ItemPromotionsListPageState;
}) {
	return (
		<ModuleTable
			density="compact"
			emptyDescription="Add an item promotion to manage item-level discounts and offers."
			emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
			emptyTitle="No item promotions found"
			isLoading={page.isLoading}
			lastSyncedAt={page.lastSyncedAt}
			minWidthClassName="min-w-0"
			paginationStorageKey={ItemPromotionsTablePaginationStorageKey}
			table={page.table}
			tableTitle="Item Promotions"
			toolbar={
				<ModuleTableToolbar className="!grid-cols-1 !gap-2 !p-3 md:!grid-cols-[minmax(0,1fr)_auto]">
					<div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]">
						<ModuleTableSearch
							label="Search item promotions"
							placeholder="Search by promotion, type, item, value, or status"
							value={page.query}
							onChange={page.handleQueryChange}
						/>
						<ModuleTableFilterSelect
							label="Type"
							value={page.typeFilter}
							options={[
								{ label: "All", value: "All" },
								...page.typeOptions.map((type) => ({ label: type, value: type })),
							]}
							onChange={page.handleTypeFilterChange}
						/>
						<ModuleTableFilterSelect
							label="Status"
							value={page.statusFilter}
							options={ItemPromotionStatusFilterOptions}
							onChange={page.handleStatusFilterChange}
						/>
					</div>
					<div className="grid grid-cols-2 gap-2 md:w-24">
						<ModuleTableColumnVisibilityButton table={page.table} />
						<ModuleTableResetButton onClick={page.resetFilters} />
					</div>
				</ModuleTableToolbar>
			}
			renderRow={(row) => (
				<ItemPromotionsTableRow
					key={row.id}
					row={row}
					onStatusChange={page.setPendingStatusRow}
				/>
			)}
		/>
	);
}
