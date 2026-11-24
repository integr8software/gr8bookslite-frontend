"use client";

import { useCallback, useState } from "react";
import { useVehicleTypesListPage } from "@gr8books/frontend/products/books/hooks/delivery-vehicle-management/vehicle-types/useVehicleTypesListPage";
import { useMaintenanceAddDrawerSpotlight } from "@gr8books/frontend/products/books/hooks/useMaintenanceAddDrawerSpotlight";
import type { VehicleTypeDrawerState } from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import { AppDialog } from "@gr8books/frontend/shared/ui/dialogs/AppDialog";
import { VehicleTypesDrawer } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/vehicle-types/VehicleTypesDrawer";
import { VehicleTypesHeader } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/vehicle-types/VehicleTypesHeader";
import { VehicleTypesStatisticCards } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/vehicle-types/VehicleTypesStatisticCards";
import { VehicleTypesTable } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/vehicle-types/VehicleTypesTable";

export function VehicleTypesListPage() {
  const page = useVehicleTypesListPage();
  const [drawerState, setDrawerState] = useState<VehicleTypeDrawerState>(null);
  const closeDrawer = useCallback(() => setDrawerState(null), []);
  const openAddDrawer = useCallback(() => setDrawerState({ mode: "add" }), []);
  useMaintenanceAddDrawerSpotlight(() => {
    if (page.permissions.canCreate) openAddDrawer();
  }, closeDrawer);
  const pending = page.pendingStatusVehicleType;
  const isDeactivating = pending?.status === "Active";

  return (
    <section className="grid gap-3">
      <VehicleTypesHeader onAdd={openAddDrawer} permissions={page.permissions} />
      <VehicleTypesStatisticCards statistics={page.statistics} isLoading={page.isLoading} />
      <VehicleTypesTable
        filteredVehicleTypes={page.filteredVehicleTypes}
        hasActiveFilters={page.hasActiveFilters}
        isLoading={page.isLoading}
        isRefreshing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        permissions={page.permissions}
        query={page.query}
        statusFilter={page.statusFilter}
        vehicleTypes={page.vehicleTypes}
        onEdit={(vehicleType) => setDrawerState({ mode: "edit", vehicleType })}
        onQueryChange={page.setQuery}
        onRefresh={page.refreshVehicleTypes}
        onStatusFilterChange={page.setStatusFilter}
        onToggleStatus={page.setPendingStatusVehicleType}
        onView={(vehicleType) => setDrawerState({ mode: "view", vehicleType })}
      />
      <VehicleTypesDrawer
        isOpen={Boolean(drawerState)}
        mode={drawerState?.mode ?? "add"}
        vehicleType={drawerState?.vehicleType}
        onClose={closeDrawer}
      />
      <AppDialog
        isOpen={Boolean(pending)}
        isPending={page.isMutating}
        title={isDeactivating ? "Deactivate vehicle type?" : "Activate vehicle type?"}
        description={
          isDeactivating
            ? `${pending?.name ?? "This vehicle type"} stays on existing delivery receipts but can no longer be selected.`
            : `${pending?.name ?? "This vehicle type"} will be available for selection again.`
        }
        confirmLabel={isDeactivating ? "Deactivate" : "Activate"}
        tone={isDeactivating ? "deactivate" : "activate"}
        onCancel={() => page.setPendingStatusVehicleType(null)}
        onConfirm={page.confirmStatusChange}
      />
    </section>
  );
}
