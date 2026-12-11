"use client";

import { Search } from "lucide-react";
import { ServicesTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-setup/services/ServicesConstants";
import { getServicesTableMinWidthClassName } from "@gr8books/frontend/products/books/data/financial-setup/services/ServicesData";
import { useServicesTable } from "@gr8books/frontend/products/books/hooks/financial-setup/services/useServicesTable";
import type { ServicesTableProps } from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ServicesTableFilters } from "@gr8books/frontend/products/books/ui/financial-setup/services/ServicesTableFilters";
import { ServicesTableRow } from "@gr8books/frontend/products/books/ui/financial-setup/services/ServicesTableRow";

export function ServicesTable({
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
}: ServicesTableProps) {
  const table = useServicesTable(filteredServices);
  const tableMinWidthClassName = getServicesTableMinWidthClassName(table.getVisibleLeafColumns().length);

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
        paginationStorageKey={ServicesTablePaginationStorageKey}
        table={table}
        tableTitle="Services"
        toolbar={
          <ServicesTableFilters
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
          <ServicesTableRow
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
