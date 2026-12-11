"use client";

import { Search } from "lucide-react";
import { DiscountsTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/financial-setup/discounts/DiscountsConstants";
import {
  createDiscountsTableRecord,
  getDiscountsTableMinWidthClassName,
} from "@gr8books/frontend/products/books/data/financial-setup/discounts/DiscountsData";
import { useDiscountsTable } from "@gr8books/frontend/products/books/hooks/financial-setup/discounts/useDiscountsTable";
import type { DiscountsTableProps } from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { DiscountsTableFilters } from "@gr8books/frontend/products/books/ui/financial-setup/discounts/DiscountsTableFilters";
import { DiscountsTableRow } from "@gr8books/frontend/products/books/ui/financial-setup/discounts/DiscountsTableRow";

export function DiscountsTable({
  discountTypeFilter,
  filteredDiscounts,
  hasActiveFilters,
  isLoading,
  isRefreshing,
  lastSyncedAt,
  permissions,
  query,
  statusFilter,
  tableTypeFilter,
  discounts,
  onDiscountTypeFilterChange,
  onEditDiscount,
  onQueryChange,
  onRefresh,
  onStatusFilterChange,
  onToggleStatus,
  onTypeFilterChange,
  onViewDiscount,
}: DiscountsTableProps) {
  const table = useDiscountsTable(filteredDiscounts);
  const exportAllRows = discounts.map(createDiscountsTableRecord);
  const exportFilteredRows = filteredDiscounts.map(createDiscountsTableRecord);
  const tableMinWidthClassName = getDiscountsTableMinWidthClassName(table.getVisibleLeafColumns().length);

  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        density="compact"
        variant="embedded"
        emptyDescription="Add a discount to start mapping purchase and sales discounts to accounts."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No Discount Records Found"
        isLoading={isLoading}
        isSyncing={isRefreshing}
        minWidthClassName={`${tableMinWidthClassName} table-fixed`}
        paginationStorageKey={DiscountsTablePaginationStorageKey}
        lastSyncedAt={lastSyncedAt}
        table={table}
        tableTitle="Discount Definitions"
        toolbar={
          <DiscountsTableFilters
            discountTypeFilter={discountTypeFilter}
            exportAllRows={exportAllRows}
            exportFilteredRows={exportFilteredRows}
            hasActiveFilters={hasActiveFilters}
            isRefreshing={isRefreshing}
            permissions={permissions}
            query={query}
            statusFilter={statusFilter}
            table={table}
            typeFilter={tableTypeFilter}
            onDiscountTypeFilterChange={onDiscountTypeFilterChange}
            onQueryChange={onQueryChange}
            onRefresh={onRefresh}
            onStatusFilterChange={onStatusFilterChange}
            onTypeFilterChange={onTypeFilterChange}
          />
        }
        renderRow={(row) => (
          <DiscountsTableRow
            key={row.id}
            discount={row.original}
            permissions={permissions}
            row={row}
            onEditDiscount={onEditDiscount}
            onToggleStatus={onToggleStatus}
            onViewDiscount={onViewDiscount}
          />
        )}
      />
    </div>
  );
}
