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
  PaymentTermsDefaultColumnOrder,
  PaymentTermsDefaultColumnVisibility,
  PaymentTermsDefaultSorting,
  PaymentTermsTableColumns,
  PaymentTermsTablePreferencesModuleKey,
  PaymentTermsTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/financial-setup/payment-terms/PaymentTermsConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import type {
  PaymentTerms,
  PaymentTermsTableColumnKey,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";

export function usePaymentTermsTable(terms: PaymentTerms[]) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: PaymentTermsDefaultColumnOrder,
    defaultColumnVisibility: PaymentTermsDefaultColumnVisibility,
    defaultSorting: PaymentTermsDefaultSorting,
    moduleKey: PaymentTermsTablePreferencesModuleKey,
    storageKey: PaymentTermsTablePreferencesStorageKey,
  });
  const columns = useMemo<ColumnDef<PaymentTerms>[]>(
    () =>
      PaymentTermsTableColumns.map((column) => {
        if (!("key" in column)) {
          return {
            id: "actions",
            header: column.label,
            enableSorting: false,
            meta: { className: column.className, label: column.label },
          };
        }

        return createPaymentTermsColumn(column.key, column.label, column.className);
      }),
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  return useReactTable({
    data: terms,
    columns,
    initialState: {
      columnOrder: PaymentTermsDefaultColumnOrder,
      columnVisibility: PaymentTermsDefaultColumnVisibility,
      sorting: PaymentTermsDefaultSorting,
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

const naturalSortFn: SortingFn<PaymentTerms> = (rowA, rowB, columnId) => {
  const a = String(rowA.getValue(columnId) ?? "");
  const b = String(rowB.getValue(columnId) ?? "");
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
};

const periodSortFn: SortingFn<PaymentTerms> = (rowA, rowB) => {
  const numA = Number(rowA.original.period) || 0;
  const numB = Number(rowB.original.period) || 0;
  return numA - numB;
};

function createPaymentTermsColumn(key: PaymentTermsTableColumnKey, header: string, className: string): ColumnDef<PaymentTerms> {
  return {
    accessorKey: key,
    header,
    sortingFn: key === "period" ? periodSortFn : naturalSortFn,
    meta: { className, label: header },
  };
}
