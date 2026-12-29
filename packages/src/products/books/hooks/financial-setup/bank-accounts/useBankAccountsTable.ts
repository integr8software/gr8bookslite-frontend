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
  BankAccountsDefaultColumnOrder,
  BankAccountsDefaultColumnVisibility,
  BankAccountsDefaultSorting,
  BankAccountsTableColumns,
  BankAccountsTablePreferencesModuleKey,
  BankAccountsTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import type {
  BankAccounts,
  BankAccountsTableColumnKey,
} from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";

export function useBankAccountsTable(banks: BankAccounts[]) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: BankAccountsDefaultColumnOrder,
    defaultColumnVisibility: BankAccountsDefaultColumnVisibility,
    defaultSorting: BankAccountsDefaultSorting,
    moduleKey: BankAccountsTablePreferencesModuleKey,
    storageKey: BankAccountsTablePreferencesStorageKey,
  });

  const columns = useMemo<ColumnDef<BankAccounts>[]>(
    () =>
      BankAccountsTableColumns.map((column) => {
        const meta = {
          className: column.className,
          label: column.label,
        };

        if (!("key" in column)) {
          return {
            id: "actions",
            header: column.label,
            size: column.size,
            minSize: column.size,
            enableSorting: false,
            enableHiding: false,
            meta: { ...meta, preserveWidth: true },
          };
        }

        return { ...createBankAccountsColumn(column.key, column.label, meta), size: column.size };
      }),
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  return useReactTable({
    data: banks,
    columns,
    initialState: {
      columnOrder: BankAccountsDefaultColumnOrder,
      columnVisibility: BankAccountsDefaultColumnVisibility,
      sorting: BankAccountsDefaultSorting,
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

function createBankAccountsColumn(
  key: BankAccountsTableColumnKey,
  header: string,
  meta: {
    className: string;
    label: string;
  },
): ColumnDef<BankAccounts> {
  return {
    accessorKey: key,
    header,
    sortingFn: "alphanumeric",
    meta,
  };
}
