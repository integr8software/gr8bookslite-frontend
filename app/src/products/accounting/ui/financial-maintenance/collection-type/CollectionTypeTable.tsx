"use client";

import { Search } from "lucide-react";
import { CollectionTypeTablePaginationStorageKey } from "@/app/src/products/accounting/constants/financial-maintenance/collection-type/CollectionTypeConstants";
import { getCollectionTypeTableMinWidthClassName } from "@/app/src/products/accounting/data/financial-maintenance/collection-type/CollectionTypeData";
import { useCollectionTypeTable } from "@/app/src/products/accounting/hooks/financial-maintenance/collection-type/useCollectionTypeTable";
import type { CollectionTypeTableProps } from "@/app/src/products/accounting/types/financial-maintenance/collection-type/CollectionTypeTypes";
import { ModuleTable } from "@/app/src/shared/ui/modules/record-list-tables/ModuleTable";
import { CollectionTypeTableFilters } from "@/app/src/products/accounting/ui/financial-maintenance/collection-type/CollectionTypeTableFilters";
import { CollectionTypeTableRow } from "@/app/src/products/accounting/ui/financial-maintenance/collection-type/CollectionTypeTableRow";

export function CollectionTypeTable({
  collectionTypes,
  filteredCollectionTypes,
  hasActiveFilters: hasActiveFiltersProp,
  isLoading,
  isRefreshing,
  lastSyncedAt,
  permissions,
  searchTerm: searchTermProp,
  query,
  statusFilter,
  title = "Collection Types",
  exportFileName = "collection-type",
  onEdit,
  onEditCollectionType,
  onQueryChange,
  onRefresh,
  onSearchTermChange,
  onStatusFilterChange,
  onToggleStatus,
  onView,
  onViewCollectionType,
}: CollectionTypeTableProps) {
  const table = useCollectionTypeTable(filteredCollectionTypes);
  const tableMinWidthClassName = getCollectionTypeTableMinWidthClassName(table.getVisibleLeafColumns().length);
  const searchTerm = searchTermProp ?? query ?? "";
  const handleSearchTermChange = onSearchTermChange ?? onQueryChange ?? (() => {});
  const handleEdit = onEdit ?? onEditCollectionType ?? (() => {});
  const handleView = onView ?? onViewCollectionType ?? (() => {});
  const hasActiveFilters = hasActiveFiltersProp ?? (searchTerm.trim().length > 0 || statusFilter !== "Active");

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        density="compact"
        variant="embedded"
        emptyDescription="Add a collection type to generate linked Chart of Accounts records."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Collection Type Records Found"
        isLoading={isLoading}
        isSyncing={isRefreshing}
        lastSyncedAt={lastSyncedAt}
        minWidthClassName={`${tableMinWidthClassName} table-fixed`}
        paginationStorageKey={CollectionTypeTablePaginationStorageKey}
        table={table}
        tableTitle={title}
        toolbar={
          <CollectionTypeTableFilters
            exportAllRows={collectionTypes}
            exportFilteredRows={filteredCollectionTypes}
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
          <CollectionTypeTableRow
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
