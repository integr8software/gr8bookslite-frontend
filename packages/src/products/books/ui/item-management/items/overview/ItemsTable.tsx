"use client";

import { Search } from "lucide-react";
import { ItemsTablePaginationStorageKey } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import type { ItemsTableProps } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { ModuleTable } from "@gr8books/frontend/shared/ui/modules/record-list-tables/ModuleTable";
import { ItemsTableRow } from "@gr8books/frontend/products/books/ui/item-management/items/overview/ItemsTableRow";

export function ItemsTable({ isBasicView, isLoading, lastSyncedAt, setPendingStatusItem, table, tableTitle, toolbar }: ItemsTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-darknavy/10 bg-white shadow-sm">
      <ModuleTable
        variant="embedded"
        density="compact"
        emptyDescription="Add an item master record to start classifying stock and bundles."
        emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
        emptyTitle="No items found"
        isLoading={isLoading}
        minWidthClassName="min-w-[90rem]"
        paginationStorageKey={ItemsTablePaginationStorageKey}
        lastSyncedAt={lastSyncedAt}
        table={table}
        tableTitle={tableTitle}
        toolbar={toolbar}
        renderRow={(row) => <ItemsTableRow key={row.id} isBasicView={isBasicView} row={row} onStatusChange={setPendingStatusItem} />}
      />
    </div>
  );
}
