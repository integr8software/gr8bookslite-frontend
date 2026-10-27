"use client";

import { Search } from "lucide-react";
import { DisbursementTypeTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-maintenance/disbursement-type/DisbursementTypeConstants";
import { getDisbursementTypeTableMinWidthClassName } from "@gr8books/frontend/products/books/data/financial-maintenance/disbursement-type/DisbursementTypeMaintenanceData";
import { useDisbursementTypeTable } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementTypeTable";
import type { DisbursementTypeTableProps } from "@gr8books/frontend/products/books/types/financial-maintenance/disbursement-type/DisbursementTypeTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { DisbursementTypeTableFilters } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeTableFilters";
import { DisbursementTypeTableRow } from "@gr8books/frontend/products/books/ui/financial-maintenance/disbursement-type/DisbursementTypeTableRow";

export function DisbursementTypeTable({
  disbursementTypes,
  filteredDisbursementTypes,
  hasActiveFilters: hasActiveFiltersProp,
  isLoading,
  isRefreshing,
  lastSyncedAt,
  permissions,
  searchTerm: searchTermProp,
  query,
  statusFilter,
  title = "Disbursement Types",
  exportFileName = "disbursement-type",
  onEdit,
  onEditDisbursementType,
  onQueryChange,
  onRefresh,
  onSearchTermChange,
  onStatusFilterChange,
  onToggleStatus,
  onView,
  onViewDisbursementType,
}: DisbursementTypeTableProps) {
  const table = useDisbursementTypeTable(filteredDisbursementTypes);
  const tableMinWidthClassName = getDisbursementTypeTableMinWidthClassName(table.getVisibleLeafColumns().length);
  const searchTerm = searchTermProp ?? query ?? "";
  const handleSearchTermChange = onSearchTermChange ?? onQueryChange ?? (() => {});
  const handleEdit = onEdit ?? onEditDisbursementType ?? (() => {});
  const handleView = onView ?? onViewDisbursementType ?? (() => {});
  const hasActiveFilters = hasActiveFiltersProp ?? (searchTerm.trim().length > 0 || statusFilter !== "Active");

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        density="compact"
        variant="embedded"
        emptyDescription="Add a disbursement type to generate linked Chart of Accounts records."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Disbursement Type Records Found"
        isLoading={isLoading}
        isSyncing={isRefreshing}
        lastSyncedAt={lastSyncedAt}
        minWidthClassName={`${tableMinWidthClassName} table-fixed`}
        paginationStorageKey={DisbursementTypeTablePaginationStorageKey}
        table={table}
        tableTitle={title}
        toolbar={
          <DisbursementTypeTableFilters
            exportAllRows={disbursementTypes}
            exportFilteredRows={filteredDisbursementTypes}
            hasActiveFilters={hasActiveFilters}
            isRefreshing={isRefreshing}
            permissions={permissions}
            searchTerm={searchTerm}
            statusFilter={statusFilter}
            table={table}
            title={title}
            exportFileName={exportFileName}
            onRefresh={onRefresh}
            onSearchTermChange={handleSearchTermChange}
            onStatusFilterChange={onStatusFilterChange}
          />
        }
        renderRow={(row) => (
          <DisbursementTypeTableRow
            key={row.id}
            row={row}
            permissions={permissions}
            onEdit={handleEdit}
            onToggleStatus={onToggleStatus}
            onView={handleView}
          />
        )}
      />
    </div>
  );
}
