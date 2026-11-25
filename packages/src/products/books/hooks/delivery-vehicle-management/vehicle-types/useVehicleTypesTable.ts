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
  VehicleTypesDefaultColumnOrder,
  VehicleTypesDefaultColumnVisibility,
  VehicleTypesDefaultSorting,
  VehicleTypesTableColumns,
  VehicleTypesTablePreferencesModuleKey,
  VehicleTypesTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/delivery-vehicle-management/vehicle-types/VehicleTypesConstants";
import type { VehicleTypeRecord } from "@gr8books/frontend/products/books/types/delivery-vehicle-management/vehicle-types/VehicleTypesTypes";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";

const naturalSortFn: SortingFn<VehicleTypeRecord> = (rowA, rowB, columnId) =>
  String(rowA.getValue(columnId) ?? "").localeCompare(String(rowB.getValue(columnId) ?? ""), undefined, { numeric: true, sensitivity: "base" });

export function useVehicleTypesTable(vehicleTypes: VehicleTypeRecord[]) {
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: VehicleTypesDefaultColumnOrder,
    defaultColumnVisibility: VehicleTypesDefaultColumnVisibility,
    defaultSorting: VehicleTypesDefaultSorting,
    moduleKey: VehicleTypesTablePreferencesModuleKey,
    storageKey: VehicleTypesTablePreferencesStorageKey,
  });
  const columns = useMemo<ColumnDef<VehicleTypeRecord>[]>(
    () =>
      VehicleTypesTableColumns.map((column) =>
        "key" in column
          ? { accessorKey: column.key, header: column.label, sortingFn: naturalSortFn, meta: { className: column.className, label: column.label } }
          : { id: "actions", header: column.label, enableSorting: false, meta: { className: column.className, label: column.label } },
      ),
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  return useReactTable({
    data: vehicleTypes,
    columns,
    initialState: {
      columnOrder: VehicleTypesDefaultColumnOrder,
      columnVisibility: VehicleTypesDefaultColumnVisibility,
      sorting: VehicleTypesDefaultSorting,
    },
    state: { columnOrder, columnVisibility, pagination, sorting },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
}
