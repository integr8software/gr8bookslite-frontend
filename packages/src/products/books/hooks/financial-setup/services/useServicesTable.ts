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
  ServicesColumnValueKeys,
  ServicesDefaultColumnOrder,
  ServicesDefaultColumnVisibility,
  ServicesDefaultSorting,
  ServicesTableColumns,
  ServicesTablePreferencesModuleKey,
  ServicesTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/financial-setup/services/ServicesConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import type {
  Services,
  ServicesTableColumnKey,
} from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";

export function useServicesTable(services: Services[]) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: ServicesDefaultColumnOrder,
    defaultColumnVisibility: ServicesDefaultColumnVisibility,
    defaultSorting: ServicesDefaultSorting,
    moduleKey: ServicesTablePreferencesModuleKey,
    storageKey: ServicesTablePreferencesStorageKey,
  });
  const columns = useMemo<ColumnDef<Services>[]>(
    () =>
      ServicesTableColumns.map((column) => {
        const meta = { className: column.className, label: column.label };

        if (!("key" in column)) {
          return {
            id: "actions",
            header: column.label,
            enableSorting: false,
            meta,
          };
        }

        return createServicesColumn(column.key, column.label, meta);
      }),
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  return useReactTable({
    data: services,
    columns,
    initialState: {
      columnOrder: ServicesDefaultColumnOrder,
      columnVisibility: ServicesDefaultColumnVisibility,
      sorting: ServicesDefaultSorting,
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

function createServicesColumn(
  key: ServicesTableColumnKey,
  header: string,
  meta: {
    className: string;
    label: string;
  },
): ColumnDef<Services> {
  return {
    id: key,
    accessorFn: (service) => service[ServicesColumnValueKeys[key] ?? key],
    header,
    sortingFn: "alphanumeric",
    meta,
  };
}
