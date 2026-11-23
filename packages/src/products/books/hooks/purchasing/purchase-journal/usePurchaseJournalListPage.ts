"use client";

import { useMemo, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import { usePurchaseJournalStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-journal/usePurchaseJournal";
import { getPurchaseJournalAmount } from "@gr8books/frontend/products/books/data/purchasing/purchase-journal/PurchaseJournalData";
import type { PurchaseJournalRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-journal/PurchaseJournalTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

export function usePurchaseJournalListPage() {
  const { isLoading, isRefreshing, lastSyncedAt, refreshRecords, records } = usePurchaseJournalStore();
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 });
  const [query, setQuery] = useState("");
  const [dateRange, setDateRangeState] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRangeState] = useState<AmountRangeValue>({ from: "", to: "" });
  const [statusFilter, setStatusFilterState] = useState("all");
  const [sorting, setSorting] = useState<SortingState>([{ id: "journalDate", desc: true }]);

  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return records.filter(
      (record) =>
        [record.transNo, record.vceCode, record.vceName, record.invoiceNo, record.referenceNo, record.status, record.remarks]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery) &&
        (statusFilter === "all" || record.status === statusFilter) &&
        isDateInRange(record.journalDate, dateRange) &&
        isAmountInRange(getPurchaseJournalAmount(record), amountRange),
    );
  }, [amountRange, dateRange, query, records, statusFilter]);

  const columns = useMemo<ColumnDef<PurchaseJournalRecord>[]>(
    () => [
      createColumn("transNo", "PJ No.", "w-[10%]"),
      createColumn("journalDate", "Date", "w-[9%]"),
      createColumn("vceName", "Supplier", "w-[18%]"),
      createColumn("invoiceNo", "Invoice No.", "w-[10%]"),
      createColumn("referenceNo", "Reference", "w-[10%]"),
      createColumn("dueDate", "Due Date", "w-[9%]"),
      {
        id: "amount",
        header: "Amount",
        accessorFn: (record) => getPurchaseJournalAmount(record),
        sortingFn: "basic",
        meta: { className: "w-[11%]" },
      },
      createColumn("status", "Status", "w-[11%]"),
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        meta: { className: "w-[12%] text-center" },
      },
    ],
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredRecords,
    columns,
    state: { pagination, sorting },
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

  function setStatusFilter(value: string) {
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

  return {
    amountRange,
    dateRange,
    filteredRecords,
    handleQueryChange,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    query,
    records,
    refreshRecords,
    setAmountRange,
    setDateRange,
    setStatusFilter,
    statusFilter,
    table,
  };
}

function isAmountInRange(value: number, range: AmountRangeValue) {
  const fromAmount = range.from.trim() ? parseMoneyNumberInput(range.from) : 0;
  const toAmount = range.to.trim() ? parseMoneyNumberInput(range.to) : Number.MAX_SAFE_INTEGER;
  return value >= fromAmount && value <= toAmount;
}

function isDateInRange(value: string, range: DateRangeValue) {
  if (!range.from && !range.to) return true;
  if (!value) return false;

  const dateTime = new Date(value).setHours(0, 0, 0, 0);
  const fromTime = range.from ? new Date(range.from).setHours(0, 0, 0, 0) : null;
  const toTime = range.to ? new Date(range.to).setHours(0, 0, 0, 0) : null;
  return (fromTime === null || dateTime >= fromTime) && (toTime === null || dateTime <= toTime);
}

function createColumn(key: keyof PurchaseJournalRecord, header: string, className: string): ColumnDef<PurchaseJournalRecord> {
  return {
    accessorKey: key,
    header,
    sortingFn: key === "journalDate" || key === "dueDate" ? "datetime" : "alphanumeric",
    meta: { className },
  };
}
