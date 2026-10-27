"use client";

import { Search } from "lucide-react";
import { ItemVariationsPaginationStorageKey } from "@gr8books/frontend/products/books/constants/item-management/item-variations/ItemVariationsConstants";
import type { ItemVariationsTableProps } from "@gr8books/frontend/products/books/types/item-management/item-variations/ItemVariationsTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ItemVariationsTableRow } from "@gr8books/frontend/products/books/ui/item-management/item-variations/ItemVariationsTableRow";

export function ItemVariationsTable({
  emptyDescription,
  emptyTitle,
  isLoading,
  isRefreshing,
  lastSyncedAt,
  table,
  toolbar,
  onEdit,
  onToggleStatus,
  onView,
}: ItemVariationsTableProps) {
  return (
    <ModuleTable
      density="compact"
      emptyDescription={
        emptyDescription ?? "Add an item variation to start maintaining reusable item values."
      }
      emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
      emptyTitle={emptyTitle ?? "No item variations found"}
      isLoading={isLoading}
      isSyncing={isRefreshing}
      lastSyncedAt={lastSyncedAt}
      minWidthClassName="min-w-0"
      paginationStorageKey={ItemVariationsPaginationStorageKey}
      table={table}
      tableTitle="Item Variations"
      toolbar={toolbar}
      renderRow={(row) => (
        <ItemVariationsTableRow
          key={row.id}
          row={row}
          onEdit={onEdit}
          onToggleStatus={onToggleStatus}
          onView={onView}
        />
      )}
    />
  );
}
