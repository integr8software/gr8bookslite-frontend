"use client";

import {
	Ban,
	CheckCircle2,
	GitBranch,
	Layers3,
	Plus,
	Settings2,
	Tags,
	XCircle,
} from "lucide-react";
import { useItemCategoryPage } from "@gr8books/frontend/products/books/hooks/item-management/item-category/useItemCategoryPage";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import {
	ModuleHeader,
	moduleHeaderActionClassNames,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
	type ModuleStatisticCardItem,
	ModuleStatisticCards,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { ItemCategoryDrawer } from "@gr8books/frontend/products/books/ui/item-management/item-category/ItemCategoryDrawer";
import { ItemCategoryTable } from "@gr8books/frontend/products/books/ui/item-management/item-category/ItemCategoryTable";
import { ItemCategoryConfigDescription } from "@gr8books/frontend/products/books/ui/item-management/item-category/ItemCategoryText";
import { ItemCategoryActiveStatus } from "@gr8books/frontend/products/books/constants/item-management/item-category/ItemCategoryConstants";

export function ItemCategoryListPage() {
	const page = useItemCategoryPage();
	const hasActiveFilters =
		page.query.trim().length > 0 ||
		page.accountingFilter !== "" ||
		page.statusFilter !== ItemCategoryActiveStatus;
	const metrics: ModuleStatisticCardItem[] = [
		{
			helper: "All parent and child category records",
			icon: Tags,
			label: "All Categories",
			value: page.metrics.totalCount,
		},
		{
			helper: "Available for selection",
			icon: CheckCircle2,
			label: "Active",
			tone: "emerald",
			value: page.metrics.activeCount,
		},
		{
			helper: "Unavailable for selection",
			icon: XCircle,
			label: "Inactive",
			tone: "slate",
			value: page.metrics.inactiveCount,
		},
		{
			helper: "Auto-created item accounts",
			icon: Settings2,
			label: "Configured",
			tone: "blue",
			value: page.metrics.configuredCount,
		},
		{
			helper: "Using parent accounting setup",
			icon: GitBranch,
			label: "Inherited",
			tone: "cyan",
			value: page.metrics.inheritedCount,
		},
		{
			helper: "Cannot add child categories",
			icon: Ban,
			label: "Subcategories Locked",
			tone: "amber",
			value: page.metrics.subcategoryLockedCount,
		},
	];

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="panel"
				titleAs="h1"
				title="Item Categories"
				description={ItemCategoryConfigDescription}
				eyebrow={
					<>
						<Layers3 className="h-3.5 w-3.5" aria-hidden="true" />
						Item setup
					</>
				}
				actions={
					page.permissions.canCreate ? (
						<button
							type="button"
							onClick={() => page.setDrawerState({ mode: "add" })}
							className={moduleHeaderActionClassNames.primary}
						>
							<Plus className="h-4 w-4" aria-hidden="true" />
							New Item Category
						</button>
					) : null
				}
			/>
			<ModuleStatisticCards compact items={metrics} className="!gap-3 xl:grid-cols-6" />

			<ItemCategoryTable
				accountingFilter={page.accountingFilter}
				allRows={page.allRows}
				expandedIds={page.expandedIds}
				filteredRows={page.filteredRows}
				hasActiveFilters={hasActiveFilters}
				isLoading={page.isLoading}
				isRefreshing={page.isRefreshing}
				lastSyncedAt={page.lastSyncedAt}
				permissions={page.permissions}
				query={page.query}
				statusFilter={page.statusFilter}
				onAccountingFilterChange={page.handleAccountingFilterChange}
				onEditRecord={(row) => page.setDrawerState({ mode: "edit", row })}
				onQueryChange={page.handleQueryChange}
				onRefresh={page.refreshCategories}
				onStatusChange={page.setPendingStatusRow}
				onStatusFilterChange={page.handleStatusFilterChange}
				onToggleExpanded={page.toggleExpanded}
				onViewRecord={(row) => page.setDrawerState({ mode: "view", row })}
			/>
			<ItemCategoryDrawer
				drawerState={page.drawerState}
				onClose={() => page.setDrawerState(null)}
			/>
			<AppDialog
				isOpen={Boolean(page.pendingStatusRow)}
				isPending={page.isMutating}
				title={
					page.pendingStatusRow?.record.status === ItemCategoryActiveStatus
						? "Deactivate item category?"
						: "Activate item category?"
				}
				description={
					page.pendingStatusRow?.record.status === ItemCategoryActiveStatus
						? `${page.pendingStatusRow.record.name} will remain in history and references, but will no longer be active for normal selection.`
						: `${page.pendingStatusRow?.record.name ?? "This category"} will be available for selection again.`
				}
				confirmLabel={
					page.pendingStatusRow?.record.status === ItemCategoryActiveStatus
						? "Deactivate"
						: "Activate"
				}
				tone={
					page.pendingStatusRow?.record.status === ItemCategoryActiveStatus
						? "deactivate"
						: "activate"
				}
				onCancel={() => page.setPendingStatusRow(null)}
				onConfirm={page.handleConfirmStatusChange}
			/>
		</section>
	);
}
