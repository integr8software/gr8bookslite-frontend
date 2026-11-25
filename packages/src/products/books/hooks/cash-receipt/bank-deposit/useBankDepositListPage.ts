"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  BankDepositDefaultSorting,
  BankDepositTableColumns,
} from "@gr8books/frontend/products/books/constants/cash-receipt/bank-deposit/BankDepositConstants";
import {
  filterBankDeposits,
  getBankDepositStatistics,
} from "@gr8books/frontend/products/books/data/cash-receipt/bank-deposit/BankDepositListData";
import { fetchBankDeposits } from "@gr8books/frontend/products/books/services/cash-receipt/bank-deposit/BankDepositApi";
import type {
  BankDeposit,
  BankDepositStatusFilter,
} from "@gr8books/frontend/products/books/types/cash-receipt/bank-deposit/BankDepositTypes";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

const EmptyDeposits: BankDeposit[] = [];

export function useBankDepositListPage() {
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const [query, setQuery] = useState("");
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [statusFilter, setStatusFilter] = useState<BankDepositStatusFilter>("all");
  const listQuery = useQuery({
    queryKey: ["bank-deposit", "list", activeCompanyId, activeBranchId],
    queryFn: () => fetchBankDeposits(activeBranchId!),
    enabled: activeCompanyId !== null && activeBranchId !== null,
    staleTime: 0,
  });
  const records = listQuery.isError ? EmptyDeposits : (listQuery.data ?? EmptyDeposits);
  const filteredRecords = useMemo(
    () => filterBankDeposits(records, { query, status: statusFilter, dateRange }),
    [records, query, statusFilter, dateRange],
  );
  const statistics = useMemo(() => getBankDepositStatistics(records), [records]);
  const table = useReactTable({
    data: filteredRecords,
    columns: BankDepositTableColumns,
    getRowId: (record) => record.id,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { sorting: BankDepositDefaultSorting, pagination: { pageIndex: 0, pageSize: 10 } },
  });

  function clearFilters() {
    setQuery("");
    setDateRange({ from: "", to: "" });
    setStatusFilter("all");
    table.setPageIndex(0);
  }

  return {
    activeBranchId,
    canCreate: activeCompanyId !== null && activeBranchId !== null,
    query,
    setQuery,
    dateRange,
    setDateRange,
    statusFilter,
    setStatusFilter,
    clearFilters,
    hasFilters: Boolean(query.trim() || dateRange.from || dateRange.to || statusFilter !== "all"),
    isLoading: listQuery.isLoading,
    isRefreshing: listQuery.isFetching,
    error:
      activeCompanyId === null || activeBranchId === null
        ? "Select an active company and branch to view bank deposits."
        : listQuery.error
          ? listQuery.error instanceof Error
            ? listQuery.error.message
            : "Could not load bank deposits."
          : "",
    refresh: () => {
      if (activeCompanyId !== null && activeBranchId !== null) void listQuery.refetch();
    },
    records,
    statistics,
    table,
  };
}
