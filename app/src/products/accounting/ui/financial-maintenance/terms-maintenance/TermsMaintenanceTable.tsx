"use client";

import { Search } from "lucide-react";
import { TermsMaintenanceTablePaginationStorageKey } from "@/app/src/products/accounting/constants/financial-maintenance/terms-maintenance/TermsMaintenanceConstants";
import { getTermsMaintenanceTableMinWidthClassName } from "@/app/src/products/accounting/data/financial-maintenance/terms-maintenance/TermsMaintenanceData";
import { useTermsMaintenanceTable } from "@/app/src/products/accounting/hooks/financial-maintenance/terms-maintenance/useTermsMaintenanceTable";
import type { TermsMaintenanceTableProps } from "@/app/src/products/accounting/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";
import { ModuleTable } from "@/app/src/shared/ui/modules/record-list-tables/ModuleTable";
import { TermsMaintenanceTableFilters } from "@/app/src/products/accounting/ui/financial-maintenance/terms-maintenance/TermsMaintenanceTableFilters";
import { TermsMaintenanceTableRow } from "@/app/src/products/accounting/ui/financial-maintenance/terms-maintenance/TermsMaintenanceTableRow";

export function TermsMaintenanceTable({
  datemodeFilter,
  typeFilter,
  filteredTerms,
  hasActiveFilters,
  isLoading,
  isRefreshing,
  lastSyncedAt,
  query,
  statusFilter,
  terms,
  permissions,
  onDatemodeFilterChange,
  onTypeFilterChange,
  onEditTerm,
  onQueryChange,
  onRefresh,
  onStatusFilterChange,
  onToggleStatus,
  onViewTerm,
}: TermsMaintenanceTableProps) {
  const table = useTermsMaintenanceTable(filteredTerms);
  const tableMinWidthClassName = getTermsMaintenanceTableMinWidthClassName(table.getVisibleLeafColumns().length);

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        density="compact"
        variant="embedded"
        emptyDescription="Add a term definition to start managing reporting and payment cycles."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Term Records Found"
        isLoading={isLoading}
        isSyncing={isRefreshing}
        lastSyncedAt={lastSyncedAt}
        minWidthClassName={`${tableMinWidthClassName} table-fixed`}
        paginationStorageKey={TermsMaintenanceTablePaginationStorageKey}
        table={table}
        tableTitle="Term Definitions"
        toolbar={
          <TermsMaintenanceTableFilters
            datemodeFilter={datemodeFilter}
            typeFilter={typeFilter}
            exportAllRows={terms}
            exportFilteredRows={filteredTerms}
            hasActiveFilters={hasActiveFilters}
            isRefreshing={isRefreshing}
            permissions={permissions}
            query={query}
            statusFilter={statusFilter}
            table={table}
            onDatemodeFilterChange={onDatemodeFilterChange}
            onTypeFilterChange={onTypeFilterChange}
            onQueryChange={onQueryChange}
            onRefresh={onRefresh}
            onStatusFilterChange={onStatusFilterChange}
          />
        }
        renderRow={(row) => (
          <TermsMaintenanceTableRow
            key={row.id}
            row={row}
            permissions={permissions}
            onEditTerm={onEditTerm}
            onToggleStatus={onToggleStatus}
            onViewTerm={onViewTerm}
          />
        )}
      />
    </div>
  );
}
