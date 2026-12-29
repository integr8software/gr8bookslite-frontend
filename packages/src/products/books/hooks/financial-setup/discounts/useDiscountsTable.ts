"use client";

import { useMemo, useState } from "react";
import {
  type ColumnDef,
  type PaginationState,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  DiscountsDefaultColumnOrder,
  DiscountsDefaultColumnVisibility,
  DiscountsDefaultSorting,
  DiscountsTableColumns,
  DiscountsTablePreferencesModuleKey,
  DiscountsTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/financial-setup/discounts/DiscountsConstants";
import { createDiscountsTableRecord } from "@gr8books/frontend/products/books/data/financial-setup/discounts/DiscountsData";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import type {
  Discount,
  DiscountsTableColumnKey,
  DiscountsTableRecord,
} from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";

export function useDiscountsTable(discounts: Discount[]) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: DiscountsDefaultColumnOrder,
    defaultColumnVisibility: DiscountsDefaultColumnVisibility,
    defaultSorting: DiscountsDefaultSorting,
    moduleKey: DiscountsTablePreferencesModuleKey,
    storageKey: DiscountsTablePreferencesStorageKey,
  });
  const tableData = useMemo<DiscountsTableRecord[]>(() => discounts.map(createDiscountsTableRecord), [discounts]);
  const columns = useMemo<ColumnDef<DiscountsTableRecord>[]>(
    () =>
      DiscountsTableColumns.map((column) => {
        if (!("key" in column)) {
          return {
            id: "actions",
            header: column.label,
            size: column.size,
            minSize: column.size,
            enableSorting: false,
            enableHiding: false,
            meta: { className: column.className, label: column.label, preserveWidth: true },
          };
        }

        return { ...createDiscountsColumn(column.key, column.label, column.className), size: column.size };
      }),
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  return useReactTable({
    data: tableData,
    columns,
    initialState: {
      columnOrder: DiscountsDefaultColumnOrder,
      columnVisibility: DiscountsDefaultColumnVisibility,
      sorting: DiscountsDefaultSorting,
    },
    state: {
      columnOrder,
      columnVisibility,
      pagination,
      sorting,
    },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
}

function createDiscountsColumn(
  key: DiscountsTableColumnKey,
  header: string,
  className: string,
): ColumnDef<DiscountsTableRecord> {
  return {
    accessorKey: key,
    header,
    sortingFn: "alphanumeric",
    meta: { className, label: header },
  };
}
