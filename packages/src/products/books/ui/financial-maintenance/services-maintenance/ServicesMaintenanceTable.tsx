"use client";

import { Search } from "lucide-react";
import { ServicesMaintenanceTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-maintenance/services-maintenance/ServicesMaintenanceConstants";
import { getServicesMaintenanceTableMinWidthClassName } from "@gr8books/frontend/products/books/data/financial-maintenance/services-maintenance/ServicesMaintenanceData";
import { useServicesMaintenanceTable } from "@gr8books/frontend/products/books/hooks/financial-maintenance/services-maintenance/useServicesMaintenanceTable";
import type { ServicesMaintenanceTableProps } from "@gr8books/frontend/products/books/types/financial-maintenance/services-maintenance/ServicesMaintenanceTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ServicesMaintenanceTableFilters } from "@gr8books/frontend/products/books/ui/financial-maintenance/services-maintenance/ServicesMaintenanceTableFilters";
import { ServicesMaintenanceTableRow } from "@gr8books/frontend/products/books/ui/financial-maintenance/services-maintenance/ServicesMaintenanceTableRow";

export function ServicesMaintenanceTable({
  filteredServices,
  hasActiveFilters,
  isLoading,
  isRefreshing,
  lastSyncedAt,
  permissions,
  query,
  services,
  statusFilter,
  onEditService,
  onQueryChange,
  onRefresh,
  onStatusFilterChange,
  onToggleStatus,
  onViewService,
}: ServicesMaintenanceTableProps) {
  const table = useServicesMaintenanceTable(filteredServices);
  const tableMinWidthClassName = getServicesMaintenanceTableMinWidthClassName(table.getVisibleLeafColumns().length);

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        density="compact"
        variant="embedded"
        emptyDescription="Add a service to start managing Service Revenues account setup."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Service Records Found"
        isLoading={isLoading}
        isSyncing={isRefreshing}
        lastSyncedAt={lastSyncedAt}
        minWidthClassName={`${tableMinWidthClassName} table-fixed`}
        paginationStorageKey={ServicesMaintenanceTablePaginationStorageKey}
        table={table}
        tableTitle="Services"
        toolbar={
          <ServicesMaintenanceTableFilters
            exportAllRows={services}
            exportFilteredRows={filteredServices}
            hasActiveFilters={hasActiveFilters}
            isRefreshing={isRefreshing}
            permissions={permissions}
            query={query}
            statusFilter={statusFilter}
            table={table}
            onQueryChange={onQueryChange}
            onRefresh={onRefresh}
            onStatusFilterChange={onStatusFilterChange}
          />
        }
        renderRow={(row) => (
          <ServicesMaintenanceTableRow
            key={row.id}
            permissions={permissions}
            row={row}
            onEditService={onEditService}
            onToggleStatus={onToggleStatus}
            onViewService={onViewService}
          />
        )}
      />
    </div>
  );
}
