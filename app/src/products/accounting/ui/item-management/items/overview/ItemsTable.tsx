"use client";

import { Search } from "lucide-react";
import {
  getItemsTableMinWidthClassName,
  ItemsTablePaginationStorageKey,
} from "@/app/src/products/accounting/constants/item-management/items/ItemManagementConstants";
import type { ItemsTableProps } from "@/app/src/products/accounting/types/item-management/items/ItemManagementTypes";
import { ModuleTable } from "@/app/src/shared/ui/modules/record-list-tables/ModuleTable";
import { ItemsTableRow } from "@/app/src/products/accounting/ui/item-management/items/overview/ItemsTableRow";

export function ItemsTable({ isLoading, lastSyncedAt, setPendingStatusItem, table, tableTitle, toolbar }: ItemsTableProps) {
  const tableMinWidthClassName = getItemsTableMinWidthClassName(table.getVisibleLeafColumns().length);

  return (
    <ModuleTable
      emptyDescription="Add an item master record to start classifying stock and bundles."
      emptyIcon={<Search className="h-5 w-5" aria-hidden="true" />}
      emptyTitle="No items found"
      isLoading={isLoading}
      minWidthClassName={`${tableMinWidthClassName} table-fixed`}
      paginationStorageKey={ItemsTablePaginationStorageKey}
      lastSyncedAt={lastSyncedAt}
      table={table}
      tableTitle={tableTitle}
      toolbar={toolbar}
      renderRow={({ id, original }) => <ItemsTableRow key={id} item={original} onStatusChange={setPendingStatusItem} />}
    />
  );
}
