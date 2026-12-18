"use client";

import { ModuleImportHistory } from "@gr8books/frontend/products/books/ui/import-history/ModuleImportHistory";

import { useCallback, useState } from "react";
import { UnitOfMeasurementActiveStatus } from "@gr8books/frontend/products/books/constants/item-management/unit-of-measurement/UnitOfMeasurementConstants";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import { useUnitOfMeasurementListPage } from "@gr8books/frontend/products/books/hooks/item-management/unit-of-measurement/useUnitOfMeasurementListPage";
import type { UnitOfMeasurementDrawerState } from "@gr8books/frontend/products/books/types/item-management/unit-of-measurement/UnitOfMeasurementTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { UnitOfMeasurementDrawer } from "@gr8books/frontend/products/books/ui/item-management/unit-of-measurement/UnitOfMeasurementDrawer";
import { UnitOfMeasurementHeader } from "@gr8books/frontend/products/books/ui/item-management/unit-of-measurement/UnitOfMeasurementHeader";
import { UnitOfMeasurementImportDialog } from "@gr8books/frontend/products/books/ui/item-management/unit-of-measurement/UnitOfMeasurementImportDialog";
import { UnitOfMeasurementStatisticCards } from "@gr8books/frontend/products/books/ui/item-management/unit-of-measurement/UnitOfMeasurementStatisticCards";
import { UnitOfMeasurementTable } from "@gr8books/frontend/products/books/ui/item-management/unit-of-measurement/UnitOfMeasurementTable";

export function UnitOfMeasurementListPage() {
	const page = useUnitOfMeasurementListPage();
	const [drawerState, setDrawerState] =
		useState<UnitOfMeasurementDrawerState>(null);
	const [drawerVersion, setDrawerVersion] = useState(0);
	const [isImportOpen, setIsImportOpen] = useState(false);
	const closeDrawer = useCallback(() => {
		page.closeDrawer();
		setDrawerState(null);
	}, [page]);
	const openAddDrawer = useCallback(() => {
		setDrawerVersion((version) => version + 1);
		page.openAddDrawer();
		setDrawerState({ mode: "add" });
	}, [page]);
	const openEditDrawer = useCallback(
		(record: NonNullable<UnitOfMeasurementDrawerState>["record"]) => {
			if (!record) {
				return;
			}

			page.openEditDrawer(record);
			setDrawerState({ mode: "edit", record });
		},
		[page],
	);
	const openViewDrawer = useCallback(
		(record: NonNullable<UnitOfMeasurementDrawerState>["record"]) => {
			if (!record) {
				return;
			}

			page.openViewDrawer(record);
			setDrawerState({ mode: "view", record });
		},
		[page],
	);
	useMaintenanceAddDrawerSpotlight(
		() => {
			if (page.permissions.canCreate) {
				openAddDrawer();
			}
		},
		closeDrawer,
	);
	const activeDrawer = drawerState ?? page.drawer;
	const statistics = {
		totalUnits: page.records.length,
		activeUnits: page.activeCount,
		inactiveUnits: page.records.filter(
			(record) => record.status !== UnitOfMeasurementActiveStatus,
		).length,
		decimalUnits: page.decimalCount,
	};
	const hasActiveFilters =
		page.query.trim().length > 0 ||
		page.quantityModeFilter !== "All" ||
		page.statusFilter !== UnitOfMeasurementActiveStatus;

	return (
		<section className="grid gap-3">
			<UnitOfMeasurementHeader
				onAdd={openAddDrawer}
				onImport={() => setIsImportOpen(true)}
				permissions={page.permissions}
			/>
			<UnitOfMeasurementStatisticCards
				statistics={statistics}
				isLoading={page.isLoading}
			/>
			<UnitOfMeasurementTable
				filteredRecords={page.filteredRecords}
				hasActiveFilters={hasActiveFilters}
				isLoading={page.isLoading}
				isRefreshing={page.isRefreshing}
				isSyncing={page.isRefreshing || page.isMutating}
				lastSyncedAt={page.lastSyncedAt}
				permissions={page.permissions}
				quantityModeFilter={page.quantityModeFilter}
				query={page.query}
				records={page.records}
				statusFilter={page.statusFilter}
				table={page.table}
				onEditRecord={openEditDrawer}
				onQuantityModeFilterChange={page.setQuantityModeFilter}
				onQueryChange={page.setQuery}
				onRefresh={page.refreshRecords}
				onStatusFilterChange={page.setStatusFilter}
				onToggleStatus={page.setPendingStatusRecord}
				onViewRecord={openViewDrawer}
			/>
			<UnitOfMeasurementDrawer
				key={`${activeDrawer?.mode ?? "closed"}-${activeDrawer?.record?.id ?? "new"}-${drawerVersion}`}
				initialValues={activeDrawer?.initialValues}
				isOpen={Boolean(activeDrawer)}
				isSaving={page.isMutating}
				mode={activeDrawer?.mode ?? "add"}
				onClose={closeDrawer}
				onSave={page.saveRecord}
				record={activeDrawer?.record}
			/>
			<ModuleImportHistory moduleKey="unit-of-measurement" />
			{page.permissions.canImport ? (
				<UnitOfMeasurementImportDialog
					existingRecords={page.records}
					isOpen={isImportOpen}
					onClose={() => setIsImportOpen(false)}
					onImportRecords={page.importRecords}
				/>
			) : null}
			<AppDialog
				isOpen={Boolean(page.pendingStatusRecord)}
				isPending={page.isMutating}
				title={
					page.pendingStatusRecord?.status === UnitOfMeasurementActiveStatus
						? "Deactivate unit?"
						: "Activate unit?"
				}
				description={
					page.pendingStatusRecord?.status === UnitOfMeasurementActiveStatus
						? `${page.pendingStatusRecord?.name ?? "This unit"} will remain in history and references, but will no longer be active for normal selection.`
						: `${page.pendingStatusRecord?.name ?? "This unit"} will be available for normal selection again.`
				}
				confirmLabel={
					page.pendingStatusRecord?.status === UnitOfMeasurementActiveStatus
						? "Deactivate"
						: "Activate"
				}
				tone={
					page.pendingStatusRecord?.status === UnitOfMeasurementActiveStatus
						? "deactivate"
						: "activate"
				}
				onCancel={() => page.setPendingStatusRecord(null)}
				onConfirm={page.confirmStatusChange}
			/>
		</section>
	);
}