"use client";

import { useMemo, useState } from "react";
import {
  type ColumnDef,
  type PaginationState,
  type SortingFn,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  TermsMaintenanceDefaultColumnOrder,
  TermsMaintenanceDefaultColumnVisibility,
  TermsMaintenanceDefaultSorting,
  TermsMaintenanceTableColumns,
  TermsMaintenanceTablePreferencesModuleKey,
  TermsMaintenanceTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/terms-maintenance/TermsMaintenanceConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import type {
  TermsMaintenance,
  TermsMaintenanceTableColumnKey,
} from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";

export function useTermsMaintenanceTable(terms: TermsMaintenance[]) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: TermsMaintenanceDefaultColumnOrder,
    defaultColumnVisibility: TermsMaintenanceDefaultColumnVisibility,
    defaultSorting: TermsMaintenanceDefaultSorting,
    moduleKey: TermsMaintenanceTablePreferencesModuleKey,
    storageKey: TermsMaintenanceTablePreferencesStorageKey,
  });
  const columns = useMemo<ColumnDef<TermsMaintenance>[]>(
    () =>
      TermsMaintenanceTableColumns.map((column) => {
        if (!("key" in column)) {
          return {
            id: "actions",
            header: column.label,
            enableSorting: false,
            meta: { className: column.className, label: column.label },
          };
        }

        return createTermsMaintenanceColumn(column.key, column.label, column.className);
      }),
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  return useReactTable({
    data: terms,
    columns,
    initialState: {
      columnOrder: TermsMaintenanceDefaultColumnOrder,
      columnVisibility: TermsMaintenanceDefaultColumnVisibility,
      sorting: TermsMaintenanceDefaultSorting,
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

const naturalSortFn: SortingFn<TermsMaintenance> = (rowA, rowB, columnId) => {
  const a = String(rowA.getValue(columnId) ?? "");
  const b = String(rowB.getValue(columnId) ?? "");
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
};

const periodSortFn: SortingFn<TermsMaintenance> = (rowA, rowB) => {
  const numA = Number(rowA.original.period) || 0;
  const numB = Number(rowB.original.period) || 0;
  return numA - numB;
};

function createTermsMaintenanceColumn(key: TermsMaintenanceTableColumnKey, header: string, className: string): ColumnDef<TermsMaintenance> {
  return {
    accessorKey: key,
    header,
    sortingFn: key === "period" ? periodSortFn : naturalSortFn,
    meta: { className, label: header },
  };
}
