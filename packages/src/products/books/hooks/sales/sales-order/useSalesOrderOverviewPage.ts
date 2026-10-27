"use client";

import { useDeferredValue, useMemo, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import { SalesOrderStatusFilterOptions } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { useSalesOrderStore } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrder";
import { getSalesQuotationTotal } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

export function useSalesOrderOverviewPage() {
	const { orders, isLoading } = useSalesOrderStore();
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 });
  const [sorting, setSorting] = useState<SortingState>([{ id: "prDate", desc: true }]);
  const [query, setQueryState] = useState("");
  const [dateRange, setDateRangeState] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRangeState] = useState<AmountRangeValue>({ from: "", to: "" });
  const [statusFilter, setStatusFilterState] = useState<(typeof SalesOrderStatusFilterOptions)[number]["value"]>("all");
  const deferredQuery = useDeferredValue(query);
  const filteredOrders = useMemo(
    () =>
      orders.filter((order) => {
        const matchesQuery = [order.transNo, order.referenceNo, order.partyName, order.status]
          .join(" ")
          .toLowerCase()
          .includes(deferredQuery.toLowerCase());
        const amount = getSalesQuotationTotal(order);
        const fromAmount = amountRange.from.trim() ? parseMoneyNumberInput(amountRange.from) : 0;
        const toAmount = amountRange.to.trim() ? parseMoneyNumberInput(amountRange.to) : Number.MAX_SAFE_INTEGER;
        const orderDate = new Date(order.prDate).setHours(0, 0, 0, 0);
        const fromDate = dateRange.from ? new Date(dateRange.from).setHours(0, 0, 0, 0) : null;
        const toDate = dateRange.to ? new Date(dateRange.to).setHours(0, 0, 0, 0) : null;
        return (
          matchesQuery &&
          (statusFilter === "all" || order.status === statusFilter) &&
          amount >= fromAmount &&
          amount <= toAmount &&
          !(fromDate !== null && orderDate < fromDate) &&
          !(toDate !== null && orderDate > toDate)
        );
      }),
    [amountRange, dateRange, deferredQuery, orders, statusFilter],
  );
  const columns = useMemo<ColumnDef<SalesOrderRecord>[]>(
    () => [
      { id: "transNo", accessorKey: "transNo", header: "SO No.", meta: { className: "w-[12rem]" } },
      { id: "prDate", accessorKey: "prDate", header: "Order Date", sortingFn: "datetime", meta: { className: "w-[11rem]" } },
      { id: "partyName", accessorKey: "partyName", header: "Customer", meta: { className: "w-[18rem]" } },
      { id: "referenceNo", accessorKey: "referenceNo", header: "Reference No.", meta: { className: "w-[12rem]" } },
      { id: "amount", accessorFn: getSalesQuotationTotal, header: "Amount", meta: { className: "w-[11rem]" } },
      { id: "status", accessorKey: "status", header: "Status", meta: { className: "w-[10rem]" } },
      { id: "actions", header: "Actions", enableSorting: false, meta: { className: "w-[10rem] text-center" } },
    ],
    [],
  );
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
  const table = useReactTable({
    data: filteredOrders,
    columns,
    state: { pagination, sorting },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
  function resetFilters() {
    setQueryState("");
    setDateRangeState({ from: "", to: "" });
    setAmountRangeState({ from: "", to: "" });
    setStatusFilterState("all");
    table.setPageIndex(0);
  }

	return {
		amountRange,
		dateRange,
		isLoading,
    orders,
    query,
    resetFilters,
    setAmountRange: (value: AmountRangeValue) => {
      setAmountRangeState(value);
      table.setPageIndex(0);
    },
    setDateRange: (value: DateRangeValue) => {
      setDateRangeState(value);
      table.setPageIndex(0);
    },
    setQuery: (value: string) => {
      setQueryState(value);
      table.setPageIndex(0);
    },
    setStatusFilter: (value: typeof statusFilter) => {
      setStatusFilterState(value);
      table.setPageIndex(0);
    },
    statusFilter,
    table,
  };
}
