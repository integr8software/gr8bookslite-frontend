"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
} from "@tanstack/react-table";
import {
  JournalVoucherDefaultColumnOrder,
  JournalVoucherDefaultColumnVisibility,
  JournalVoucherDefaultSorting,
  JournalVoucherStatusFilters,
  JournalVoucherTableColumns,
  JournalVoucherTablePreferencesModuleKey,
  JournalVoucherTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { getJournalVoucherTotals } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { useJournalVoucherStore } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucher";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import type {
  JournalVoucherRecord,
  JournalVoucherStatus,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

export function useJournalVoucherListPage() {
  const { isLoading, isMutating, isRefreshing, lastSyncedAt, permissions, records, refreshRecords, statistics, updateStatus } =
    useJournalVoucherStore();
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });
  const [query, setQuery] = useState("");
  const [dateRange, setDateRangeState] = useState<DateRangeValue>({
    from: "",
    to: "",
  });
  const [amountRange, setAmountRangeState] = useState<AmountRangeValue>({
    from: "",
    to: "",
  });
  const [statusFilter, setStatusFilterState] = useState<(typeof JournalVoucherStatusFilters)[number]>("all");
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: JournalVoucherDefaultColumnOrder,
    defaultColumnVisibility: JournalVoucherDefaultColumnVisibility,
    defaultSorting: JournalVoucherDefaultSorting,
    moduleKey: JournalVoucherTablePreferencesModuleKey,
    storageKey: JournalVoucherTablePreferencesStorageKey,
  });
  const migratedLegacyAmountOrder = useRef(false);
  const userChangedColumnOrder = useRef(false);
  useEffect(() => {
    if (migratedLegacyAmountOrder.current || userChangedColumnOrder.current) return;
    const amountIndex = columnOrder.indexOf("totalDebit");
    const currencyIndex = columnOrder.indexOf("currencyType");
    if (amountIndex < 0 || currencyIndex < 0 || amountIndex === currencyIndex + 1 ||
      (amountIndex > currencyIndex && amountIndex !== columnOrder.length - 1)) return;
    const nextOrder = columnOrder.filter((columnId) => columnId !== "totalDebit");
    nextOrder.splice(nextOrder.indexOf("currencyType") + 1, 0, "totalDebit");
    migratedLegacyAmountOrder.current = true;
    setColumnOrder(nextOrder);
  }, [columnOrder, setColumnOrder]);
  const deferredQuery = useDeferredValue(query);

  const filteredRecords = useMemo(() => {
    const normalizedQuery = deferredQuery.trim().toLowerCase();

    return records.filter(
      (record) =>
        [record.transactionNo, record.remarks].join(" ").toLowerCase().includes(normalizedQuery) &&
        (statusFilter === "all" || record.status === statusFilter) &&
        isDateInRange(record.documentDate, dateRange) &&
        isAmountInRange(getJournalVoucherTotals(record.lines, record).totalDebit, amountRange),
    );
  }, [amountRange, dateRange, deferredQuery, records, statusFilter]);

  const columns = useMemo<ColumnDef<JournalVoucherRecord>[]>(
    () =>
      JournalVoucherTableColumns.map((column) => {
        if (!("key" in column)) {
          return {
            id: "actions",
            header: column.label,
            enableSorting: false,
            meta: { className: column.className, label: column.label },
          };
        }

        return createColumn(column.key, column.label, column.className);
      }),
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredRecords,
    columns,
    initialState: {
      columnOrder: JournalVoucherDefaultColumnOrder,
      columnVisibility: JournalVoucherDefaultColumnVisibility,
      sorting: JournalVoucherDefaultSorting,
    },
    state: {
      columnOrder,
      columnVisibility,
      pagination,
      sorting,
    },
    onColumnOrderChange: (updater) => {
      userChangedColumnOrder.current = true;
      setColumnOrder(updater);
    },
    onColumnVisibilityChange: setColumnVisibility,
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

  function setStatusFilter(value: (typeof JournalVoucherStatusFilters)[number]) {
    setStatusFilterState(value);
    table.setPageIndex(0);
  }

  function setDateRange(value: DateRangeValue) {
    setDateRangeState(value);
    table.setPageIndex(0);
  }

  function setAmountRange(value: AmountRangeValue) {
    setAmountRangeState(value);
    table.setPageIndex(0);
  }

  function resetFilters() {
    setQuery("");
    setDateRangeState({ from: "", to: "" });
    setAmountRangeState({ from: "", to: "" });
    setStatusFilterState("all");
    table.setPageIndex(0);
  }

  function handleUpdateStatus(record: JournalVoucherRecord, status: JournalVoucherStatus) {
    updateStatus(record.id, status);
  }

  return {
    amountRange,
    dateRange,
    handleQueryChange,
    handleUpdateStatus,
    isLoading,
    isMutating,
    isRefreshing,
    lastSyncedAt,
    permissions,
    query,
    records,
    refreshRecords,
    resetFilters,
    setAmountRange,
    setDateRange,
    setStatusFilter,
    statusFilter,
    statistics,
    table,
  };
}

function createColumn(key: keyof JournalVoucherRecord, header: string, className: string): ColumnDef<JournalVoucherRecord> {
  return {
    accessorKey: key,
    header,
    sortingFn:
      key === "currencyRate" || key === "totalDebit"
        ? "basic"
        : key === "documentDate" || key === "createdAt" || key === "updatedAt"
          ? "datetime"
          : "alphanumeric",
    meta: { className, label: header },
  };
}

function isAmountInRange(value: number, range: AmountRangeValue) {
  const fromAmount = range.from.trim() ? parseMoneyNumberInput(range.from) : 0;
  const toAmount = range.to.trim() ? parseMoneyNumberInput(range.to) : Number.MAX_SAFE_INTEGER;

  return value >= fromAmount && value <= toAmount;
}

function isDateInRange(value: string, range: DateRangeValue) {
  if (!range.from && !range.to) {
    return true;
  }

  if (!value) {
    return false;
  }

  const dateTime = new Date(value).setHours(0, 0, 0, 0);
  const fromTime = range.from ? new Date(range.from).setHours(0, 0, 0, 0) : null;
  const toTime = range.to ? new Date(range.to).setHours(0, 0, 0, 0) : null;

  if (fromTime !== null && dateTime < fromTime) {
    return false;
  }

  if (toTime !== null && dateTime > toTime) {
    return false;
  }

  return true;
}
