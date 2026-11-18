"use client";

import { useMemo } from "react";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import {
  CashAdvanceTypeDefaultColumnOrder,
  CashAdvanceTypeDefaultColumnSizing,
  CashAdvanceTypeDefaultColumnVisibility,
  CashAdvanceTypeDefaultSorting,
  CashAdvanceTypeTableColumns,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/cash-advance-type/CashAdvanceTypeConstants";
import type { CashAdvanceType } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-type/CashAdvanceTypeApi";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export function useCashAdvanceTypesTable(types: CashAdvanceType[], query: string, status: string, amountRange: AmountRangeValue) {
  const preferences = useTablePreferences({
    defaultColumnOrder: CashAdvanceTypeDefaultColumnOrder,
    defaultColumnSizing: CashAdvanceTypeDefaultColumnSizing,
    defaultColumnVisibility: CashAdvanceTypeDefaultColumnVisibility,
    defaultSorting: CashAdvanceTypeDefaultSorting,
    // Start the requested five-column layout without restoring older visibility settings.
    moduleKey: "system-administration:cash-advance-types:v4",
    storageKey: "gr8booksneo:cash-advance-types:table-preferences:v3",
  });
  const filteredTypes = useMemo(() => {
    const minimum = amountRange.from ? parseMoneyNumberInput(amountRange.from) : null;
    const maximum = amountRange.to ? parseMoneyNumberInput(amountRange.to) : null;
    return types.filter(
      (row) =>
        `${row.code} ${row.name} ${row.advanceAccountCode ?? ""} ${row.advanceAccountTitle ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()) &&
        (!status || row.status === status) &&
        (minimum === null || (row.limit !== null && row.limit >= minimum)) &&
        (maximum === null || (row.limit !== null && row.limit <= maximum)),
    );
  }, [types, query, status, amountRange]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  return useReactTable({
    data: filteredTypes,
    columns: CashAdvanceTypeTableColumns,
    defaultColumn: { minSize: 80, maxSize: 1200 },
    enableColumnResizing: true,
    columnResizeMode: "onChange",
    // The column menu's "Default" resets to initialState, so it must hold the module defaults.
    initialState: {
      columnOrder: CashAdvanceTypeDefaultColumnOrder,
      columnSizing: CashAdvanceTypeDefaultColumnSizing,
      columnVisibility: CashAdvanceTypeDefaultColumnVisibility,
      sorting: CashAdvanceTypeDefaultSorting,
    },
    state: {
      columnOrder: preferences.columnOrder,
      columnSizing: preferences.columnSizing,
      columnVisibility: preferences.columnVisibility,
      sorting: preferences.sorting,
    },
    onColumnOrderChange: preferences.setColumnOrder,
    onColumnSizingChange: preferences.setColumnSizing,
    onColumnVisibilityChange: preferences.setColumnVisibility,
    onSortingChange: preferences.setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
}
