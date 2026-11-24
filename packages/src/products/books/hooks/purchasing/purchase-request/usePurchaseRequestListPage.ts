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
import type { PurchaseRequestRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import { usePurchaseRequestStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-request/usePurchaseRequest";
import { getPurchaseRequestTotal } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

export function usePurchaseRequestListPage() {
  const { isLoading, isRefreshing, lastSyncedAt, refreshRecords, requests } = usePurchaseRequestStore();
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
  });
  const [query, setQuery] = useState("");
  const [dateRange, setDateRangeState] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRangeState] = useState<AmountRangeValue>({ from: "", to: "" });
  const [statusFilter, setStatusFilterState] = useState("all");
  const [requestorFilter, setRequestorFilterState] = useState("all");
  const [sorting, setSorting] = useState<SortingState>([{ id: "prDate", desc: true }]);

  const requestorFilterOptions = useMemo(() => {
    const names = [...new Set(requests.map((request) => request.requestorName.trim()).filter(Boolean))].sort((first, second) =>
      first.localeCompare(second),
    );
    return [{ label: "All", value: "all" }, ...names.map((name) => ({ label: name, value: name }))];
  }, [requests]);

  const filteredRequests = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return requests.filter(
      (request) =>
        [
          request.transNo,
          request.vceCode,
          request.vceName,
          request.purchaseType,
          request.status,
          request.projectCode,
          request.projectName,
          request.requestorName,
          request.remarks,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery) &&
        (statusFilter === "all" || request.status === statusFilter) &&
        (requestorFilter === "all" || request.requestorName.trim() === requestorFilter) &&
        isDateInRange(request.prDate, dateRange) &&
        isAmountInRange(getPurchaseRequestTotal(request), amountRange),
    );
  }, [amountRange, dateRange, query, requestorFilter, requests, statusFilter]);
  const columns = useMemo<ColumnDef<PurchaseRequestRecord>[]>(
    () => [
      createColumn("transNo", "PR No.", "w-[9%]"),
      createColumn("prDate", "Date", "w-[8%]"),
      createColumn("requestorName", "Requestor", "w-[10%]"),
      createColumn("forDepartment", "Department / RC", "w-[11%]"),
      createColumn("vceName", "Supplier", "w-[8%]"),
      createColumn("purchaseType", "Purchase Type", "w-[11%]"),
      {
        id: "requiredDate",
        header: "Required Date",
        accessorFn: () => "",
        enableSorting: false,
        meta: { className: "w-[11%]" },
      },
      {
        id: "grossAmount",
        header: "Amount",
        accessorFn: (request) => request.items.reduce((total, item) => total + item.quantity * item.cost, 0),
        sortingFn: "basic",
        meta: { className: "w-[9%]" },
      },
      createColumn("status", "Status", "w-[13%]"),
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        meta: { className: "w-[10%] text-center" },
      },
    ],
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredRequests,
    columns,
    state: {
      pagination,
      sorting,
    },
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

  function setRequestorFilter(value: string) {
    setRequestorFilterState(value);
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
    filteredRequests,
    requests,
    handleQueryChange,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    query,
    refreshRecords,
    requestorFilter,
    requestorFilterOptions,
    setAmountRange,
    setDateRange,
    setRequestorFilter,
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

function createColumn(key: keyof PurchaseRequestRecord, header: string, className: string): ColumnDef<PurchaseRequestRecord> {
  return {
    accessorKey: key,
    header,
    sortingFn: key === "prDate" ? "datetime" : "alphanumeric",
    meta: { className },
  };
}
