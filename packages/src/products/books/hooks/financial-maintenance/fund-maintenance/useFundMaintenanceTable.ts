"use client";

import { useMemo } from "react";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import {
  FundMaintenanceDefaultColumnOrder,
  FundMaintenanceDefaultColumnVisibility,
  FundMaintenanceDefaultSorting,
  FundMaintenanceTableColumns,
} from "@gr8books/frontend/products/books/constants/financial-maintenance/fund-maintenance/FundMaintenanceConstants";
import type { Fund } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";

export function useFundMaintenanceTable(funds: Fund[], filters: { query: string; classification: string; status: string }) {
  const preferences = useTablePreferences({
    // No defaultColumnSizing: an inline {} is a new object each render, re-runs the preferences load effect forever and freezes the page.
    defaultColumnOrder: FundMaintenanceDefaultColumnOrder,
    defaultColumnVisibility: FundMaintenanceDefaultColumnVisibility,
    defaultSorting: FundMaintenanceDefaultSorting,
    moduleKey: "financial-maintenance:fund-maintenance:v1",
    storageKey: "gr8booksneo:fund-maintenance:table-preferences:v1",
  });
  const filteredFunds = useMemo(() => {
    const query = filters.query.trim().toLowerCase();
    return funds.filter(
      (fund) =>
        `${fund.fundCode} ${fund.fundName} ${fund.custodian.name} ${fund.custodian.code}`.toLowerCase().includes(query) &&
        (!filters.classification || fund.classification === filters.classification) &&
        (!filters.status || fund.status === filters.status),
    );
  }, [funds, filters.query, filters.classification, filters.status]);

  // Fixed column widths: saved column sizing with resizing froze the PCF/RF Count Sheet list (open ICM issue), so this list does not resize.
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  return useReactTable({
    data: filteredFunds,
    columns: FundMaintenanceTableColumns,
    defaultColumn: { minSize: 80, maxSize: 1200 },
    enableColumnResizing: false,
    initialState: {
      columnOrder: FundMaintenanceDefaultColumnOrder,
      columnVisibility: FundMaintenanceDefaultColumnVisibility,
      sorting: FundMaintenanceDefaultSorting,
    },
    state: {
      columnOrder: preferences.columnOrder,
      columnVisibility: preferences.columnVisibility,
      sorting: preferences.sorting,
    },
    onColumnOrderChange: preferences.setColumnOrder,
    onColumnVisibilityChange: preferences.setColumnVisibility,
    onSortingChange: preferences.setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
}
