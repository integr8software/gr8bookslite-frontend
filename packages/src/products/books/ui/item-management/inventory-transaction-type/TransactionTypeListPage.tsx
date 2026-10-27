"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, CirclePause, Network, Package } from "lucide-react";
import {
	TransactionTypeDescription,
	TransactionTypeActiveStatus,
	TransactionTypeParentLabel,
	TransactionTypeTitle,
} from "@gr8books/frontend/products/books/constants/item-management/inventory-transaction-type/TransactionTypeConstants";
import { useTransactionTypeListPage } from "@gr8books/frontend/products/books/hooks/item-management/inventory-transaction-type/useTransactionTypeListPage";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import { ModuleHeader } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";
import {
	ModuleStatisticCards,
	type ModuleStatisticCardItem,
} from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { TransactionTypeHeaderActions } from "@gr8books/frontend/products/books/ui/item-management/inventory-transaction-type/TransactionTypeHeaderActions";
import { TransactionTypeTable } from "@gr8books/frontend/products/books/ui/item-management/inventory-transaction-type/TransactionTypeTable";
import { TransactionTypeDrawer } from "@gr8books/frontend/products/books/ui/item-management/inventory-transaction-type/TransactionTypeDrawer";
import type { TransactionTypeDrawerState } from "@gr8books/frontend/products/books/types/item-management/inventory-transaction-type/TransactionTypeTypes";

export function TransactionTypeListPage() {
	const page = useTransactionTypeListPage();
	const [drawerState, setDrawerState] =
		useState<TransactionTypeDrawerState>(null);
	useMaintenanceAddDrawerSpotlight(
		() => setDrawerState({ mode: "add" }),
		() => setDrawerState(null),
	);
	const statisticCards = useMemo<ModuleStatisticCardItem[]>(
		() => [
			{
				icon: Package,
				iconClassName: "bg-skyblue/20 text-skyblue",
				label: "Total Types",
				summary: "All inventory movement types",
				value: page.transactionTypes.length,
			},
			{
				icon: CheckCircle2,
				iconClassName: "bg-emerald-50 text-emerald-700",
				label: "Active Types",
				summary: "Available for GR/GI selection",
				value: page.transactionTypes.filter(
					(type) => type.status === TransactionTypeActiveStatus,
				).length,
			},
			{
				icon: CirclePause,
				iconClassName: "bg-amber-50 text-amber-700",
				label: "Inactive Types",
				summary: "Currently inactive",
				value: page.transactionTypes.filter(
					(type) => type.status === "Inactive",
				).length,
			},
			{
				icon: Network,
				iconClassName: "bg-cyan-50 text-cyan-700",
				label: "Linked Modules",
				summary: "Modules using transaction types",
				value: page.moduleFilterOptions.length,
			},
		],
		[page.moduleFilterOptions.length, page.transactionTypes],
	);

	return (
		<section className="grid gap-3">
			<ModuleHeader
				variant="panel"
				titleAs="h1"
				title={TransactionTypeTitle}
				description={TransactionTypeDescription}
				eyebrow={
					<>
						<Package className="h-3.5 w-3.5" aria-hidden="true" />
						{TransactionTypeParentLabel}
					</>
				}
				actions={<TransactionTypeHeaderActions onAdd={() => setDrawerState({ mode: "add" })} />}
			/>

			<ModuleStatisticCards
				compact
				items={statisticCards}
				className="!gap-3 xl:grid-cols-4"
			/>

			<TransactionTypeTable
				filteredTransactionTypes={page.filteredTransactionTypes}
				hasActiveFilters={page.hasActiveFilters}
				isLoading={page.isLoading}
				isRefreshing={page.isRefreshing}
				isSyncing={page.isRefreshing || page.isMutating}
				lastSyncedAt={page.lastSyncedAt}
				moduleFilter={page.moduleFilter}
				moduleFilterOptions={page.moduleFilterOptions}
				searchTerm={page.searchTerm}
				statusFilter={page.statusFilter}
				table={page.table}
				transactionTypes={page.transactionTypes}
				onEdit={(transactionType) => setDrawerState({ mode: "edit", transactionType })}
				onModuleFilterChange={page.setModuleFilter}
				onRefresh={page.refreshTransactionTypes}
				onSearchTermChange={page.setSearchTerm}
				onStatusFilterChange={page.setStatusFilter}
				onToggleStatus={page.setPendingStatusTransactionType}
				onView={(transactionType) => setDrawerState({ mode: "view", transactionType })}
			/>
			<TransactionTypeDrawer isOpen={Boolean(drawerState)} mode={drawerState?.mode ?? "add"} onClose={() => setDrawerState(null)} transactionType={drawerState?.transactionType} />
			<AppDialog
				isOpen={Boolean(page.pendingStatusTransactionType)}
				isPending={page.isMutating}
				title={
					page.pendingStatusTransactionType?.status === TransactionTypeActiveStatus
						? "Deactivate inventory transaction type?"
						: "Activate inventory transaction type?"
				}
				description={
					page.pendingStatusTransactionType?.status === TransactionTypeActiveStatus
						? `${page.pendingStatusTransactionType.name} will remain in history and references, but will no longer be active for normal selection.`
						: `${page.pendingStatusTransactionType?.name ?? "This inventory transaction type"} will be available for selection again.`
				}
				confirmLabel={
					page.pendingStatusTransactionType?.status === TransactionTypeActiveStatus
						? "Deactivate"
						: "Activate"
				}
				tone={
					page.pendingStatusTransactionType?.status === TransactionTypeActiveStatus
						? "deactivate"
						: "activate"
				}
				onCancel={() => page.setPendingStatusTransactionType(null)}
				onConfirm={page.confirmTransactionTypeStatusChange}
			/>
		</section>
	);
}
