import { Search } from "lucide-react";
import {
	ItemPromotionStatusFilterOptions,
	ItemPromotionsTablePaginationStorageKey,
} from "@gr8books/frontend/products/books/constants/item-management/item-promotions/ItemPromotionsConstants";
import type { useItemPromotionsListPage } from "@gr8books/frontend/products/books/hooks/item-management/item-promotions/useItemPromotionsListPage";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import {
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
			emptyDescription="Add an item promotion to manage item-level discounts and offers."
			emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
			emptyTitle="No item promotions found"
			isLoading={page.isLoading}
			lastSyncedAt={page.lastSyncedAt}
			minWidthClassName="min-w-[116rem]"
			paginationStorageKey={ItemPromotionsTablePaginationStorageKey}
			table={page.table}
			tableTitle="Item Promotions"
			toolbar={
				<ModuleTableToolbar>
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
					<ModuleTableResetButton onClick={page.resetFilters} />
				</ModuleTableToolbar>
			}
			renderRow={({ id, original }) => (
				<ItemPromotionsTableRow
					key={id}
					row={original}
					onStatusChange={page.setPendingStatusRow}
				/>
			)}
		/>
	);
}
