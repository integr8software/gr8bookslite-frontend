"use client";

import { Search } from "lucide-react";
import type {
  DeliveryVehicleModuleConfig,
  DeliveryVehicleModulePageState,
  DeliveryVehicleModuleRecord,
} from "@gr8books/frontend/products/books/types/delivery-vehicle-management/DeliveryVehicleModuleTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { DeliveryVehicleModuleTableFilters } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/DeliveryVehicleModuleTableFilters";
import { DeliveryVehicleModuleTableRow } from "@gr8books/frontend/products/books/ui/delivery-vehicle-management/DeliveryVehicleModuleTableRow";

type DeliveryVehicleModuleTableProps = {
  config: DeliveryVehicleModuleConfig;
  hasActiveFilters: boolean;
  page: DeliveryVehicleModulePageState;
  paginationKey: string;
  onAdvanceRecord: (record: DeliveryVehicleModuleRecord) => void;
  onEditRecord: (record: DeliveryVehicleModuleRecord) => void;
  onToggleStatus: (record: DeliveryVehicleModuleRecord) => void;
  onViewRecord: (record: DeliveryVehicleModuleRecord) => void;
};

export function DeliveryVehicleModuleTable({
  config,
  hasActiveFilters,
  page,
  paginationKey,
  onAdvanceRecord,
  onEditRecord,
  onToggleStatus,
  onViewRecord,
}: DeliveryVehicleModuleTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        variant="embedded"
        paginationStorageKey={paginationKey}
        table={page.table}
        tableTitle={config.title}
        minWidthClassName="min-w-[82rem] table-fixed"
        emptyTitle={`No ${config.noun} records found`}
        emptyDescription={hasActiveFilters ? "Try clearing one or more filters." : `Add the first ${config.noun} to this workspace.`}
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        isSyncing={page.isRefreshing}
        lastSyncedAt={page.lastSyncedAt}
        toolbar={
          <DeliveryVehicleModuleTableFilters
            config={config}
            exportAllRows={page.records}
            exportFilteredRows={page.filteredRecords}
            hasActiveFilters={hasActiveFilters}
            isRefreshing={page.isRefreshing}
            query={page.query}
            statusFilter={page.statusFilter}
            table={page.table}
            vehicleTypeFilter={page.vehicleTypeFilter}
            vehicleTypeFilterOptions={page.vehicleTypeFilterOptions}
            workTypeFilter={page.workTypeFilter}
            workTypeFilterOptions={page.workTypeFilterOptions}
            onQueryChange={page.setQuery}
            onRefresh={page.refreshRecords}
            onStatusFilterChange={page.setStatusFilter}
            onVehicleTypeFilterChange={page.setVehicleTypeFilter}
            onWorkTypeFilterChange={page.setWorkTypeFilter}
          />
        }
        renderRow={(row) => (
          <DeliveryVehicleModuleTableRow
            key={row.id}
            allowWorkflowAction={config.key === "vehicle-repair-maintenance"}
            allowStatusAction={config.key === "vehicle-types" || config.key === "delivery-vehicles"}
            row={row}
            fields={config.fields}
            onAdvanceRecord={onAdvanceRecord}
            onEditRecord={onEditRecord}
            onToggleStatus={onToggleStatus}
            onViewRecord={onViewRecord}
          />
        )}
      />
    </div>
  );
}
