"use client";

import { Search } from "lucide-react";
import { VehicleTypesTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import { getVehicleTypesTableMinWidthClassName } from "@gr8books/frontend/products/books/data/delivery-vehicle-management/vehicle-types/VehicleTypesData";
import { useVehicleTypesTable } from "@gr8books/frontend/products/books/hooks/delivery-vehicle-management/vehicle-types/useVehicleTypesTable";
import type {
  VehicleTypeRecord,
  VehicleTypeRowActions,
  VehicleTypeTableFiltersProps,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { VehicleTypesTableFilters } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/vehicle-types/VehicleTypesTableFilters";
import { VehicleTypesTableRow } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/vehicle-types/VehicleTypesTableRow";

type VehicleTypesTableProps = VehicleTypeRowActions &
  Omit<VehicleTypeTableFiltersProps, "table" | "exportAllRows" | "exportFilteredRows"> & {
    filteredVehicleTypes: VehicleTypeRecord[];
    isLoading: boolean;
    lastSyncedAt: number;
    vehicleTypes: VehicleTypeRecord[];
  };

export function VehicleTypesTable({
  filteredVehicleTypes,
  isLoading,
  lastSyncedAt,
  vehicleTypes,
  permissions,
  onEdit,
  onToggleStatus,
  onView,
  ...filters
}: VehicleTypesTableProps) {
  const table = useVehicleTypesTable(filteredVehicleTypes);
  const minWidthClassName = getVehicleTypesTableMinWidthClassName(table.getVisibleLeafColumns().length);

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        density="compact"
        variant="embedded"
        emptyDescription="Add a vehicle type so it can be selected on delivery receipts."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Vehicle Types Found"
        isLoading={isLoading}
        isSyncing={filters.isRefreshing}
        lastSyncedAt={lastSyncedAt}
        minWidthClassName={`${minWidthClassName} table-fixed`}
        paginationStorageKey={VehicleTypesTablePaginationStorageKey}
        table={table}
        tableTitle="Vehicle Types"
        toolbar={
          <VehicleTypesTableFilters
            {...filters}
            exportAllRows={vehicleTypes}
            exportFilteredRows={filteredVehicleTypes}
            permissions={permissions}
            table={table}
          />
        }
        renderRow={(row) => (
          <VehicleTypesTableRow key={row.id} row={row} permissions={permissions} onEdit={onEdit} onToggleStatus={onToggleStatus} onView={onView} />
        )}
      />
    </div>
  );
}
