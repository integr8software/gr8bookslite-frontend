"use client";

import { useMemo, useState } from "react";
import { normalizeLowercaseText } from "@gr8books/frontend/shared/utils/string.util";
import {
  type ColumnDef,
  type PaginationState,
  type SortingState,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  ItemActiveStatus,
  ItemDefaultStatus,
  ItemInactiveStatus,
  ItemsDefaultColumnVisibility,
  ItemsTableColumns,
} from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import type {
  ItemRecord,
  ItemStatus,
  ItemTableColumnKey,
} from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";

const AllItemCategoriesFilter = "All";
const AllItemStatusesFilter = "All";
const DefaultItemStatusFilter = ItemDefaultStatus;

export function useItemsListPage() {
  const { isLoading, isMutating, items, lastSyncedAt, updateItem } = useItemManagementStore();
  const [categoryFilter, setCategoryFilterState] = useState(AllItemCategoriesFilter);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilterState] = useState<ItemStatus | typeof AllItemStatusesFilter>(
    DefaultItemStatusFilter,
  );
  const [pendingStatusItem, setPendingStatusItem] = useState<ItemRecord | null>(null);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [sorting, setSorting] = useState<SortingState>([]);
  const newestFirstItems = useMemo(
    () => [...items].sort((first, second) => second.id.localeCompare(first.id, undefined, { numeric: true })),
    [items],
  );
  const filteredItems = useMemo(() => {
    const normalizedQuery = normalizeLowercaseText(query);

    return newestFirstItems.filter(
      (item) =>
        (categoryFilter === AllItemCategoriesFilter || item.category === categoryFilter) &&
        (statusFilter === AllItemStatusesFilter || item.status === statusFilter) &&
        (!normalizedQuery ||
          [
            item.code,
            item.skuCode,
            item.name,
            item.category,
            item.model,
            item.brand,
            item.barcode,
            item.status,
          ]
            .join(" ")
            .toLowerCase()
            .includes(normalizedQuery)),
    );
  }, [categoryFilter, newestFirstItems, query, statusFilter]);
  const categoryFilterOptions = useMemo(
    () =>
      Array.from(
        new Set(
          items.map((item) => item.category).filter((category) => category.trim().length > 0),
        ),
      ).sort((first, second) => first.localeCompare(second)),
    [items],
  );
  const columns = useMemo<ColumnDef<ItemRecord>[]>(
    () =>
      ItemsTableColumns.map((column) => {
        if (!("key" in column)) {
          return {
            id: "actions",
            header: column.label,
            enableSorting: false,
            meta: { className: column.className },
          };
        }

        return createItemColumn(column.key, column.label, column.className);
      }),
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredItems,
    columns,
    initialState: { columnVisibility: ItemsDefaultColumnVisibility },
    state: {
      pagination,
      sorting,
    },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  function handleQueryChange(value: string) {
    setQuery(value);
    table.setPageIndex(0);
  }

  function resetFilters() {
    setCategoryFilterState(AllItemCategoriesFilter);
    setQuery("");
    setStatusFilterState(DefaultItemStatusFilter);
    table.setPageIndex(0);
  }

  function setCategoryFilter(value: string) {
    setCategoryFilterState(value);
    table.setPageIndex(0);
  }

  function setStatusFilter(value: string) {
    setStatusFilterState(value as ItemStatus | typeof AllItemStatusesFilter);
    table.setPageIndex(0);
  }

  async function handleConfirmStatusChange() {
    if (!pendingStatusItem) {
      return;
    }

    try { await updateItem({
      ...pendingStatusItem,
      status: pendingStatusItem.status === ItemActiveStatus ? ItemInactiveStatus : ItemActiveStatus,
    }); } catch { return; }
    setPendingStatusItem(null);
  }

  return {
    categoryFilter,
    categoryFilterOptions,
    filteredItems,
    handleConfirmStatusChange,
    handleQueryChange,
    items,
    isLoading,
    isMutating,
    lastSyncedAt,
    pendingStatusItem,
    query,
    resetFilters,
    setCategoryFilter,
    setPendingStatusItem,
    setStatusFilter,
    statusFilter,
    table,
  };
}

function createItemColumn(
  key: ItemTableColumnKey,
  header: string,
  className: string,
): ColumnDef<ItemRecord> {
  if (["costPrice", "wholesalePrice", "wholesaleQuantity", "promoPrice", "discount"].includes(key)) {
    return {
      id: key,
      header,
      accessorFn: (item) => item[key] ?? 0,
      sortingFn: "alphanumeric",
      meta: { className },
    };
  }

  return {
    accessorKey: key,
    header,
    sortingFn: "alphanumeric",
    meta: { className },
  };
}
