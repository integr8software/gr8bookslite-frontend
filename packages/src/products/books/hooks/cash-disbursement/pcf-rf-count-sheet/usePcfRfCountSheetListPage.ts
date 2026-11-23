"use client";

import { useCallback, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type PaginationState,
} from "@tanstack/react-table";
import { CountSheetDefaultColumnOrder, CountSheetDefaultColumnVisibility, CountSheetDefaultSorting, CountSheetTablePreferencesModuleKey, CountSheetTablePreferencesStorageKey, CountSheetReportColumns } from "@gr8books/frontend/products/books/constants/cash-disbursement/count-sheet/CountSheetConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { isAmountInRange, isDateInRange } from "@gr8books/frontend/shared/utils/range.util";
import { fetchCountSheetList } from "@gr8books/frontend/products/books/services/cash-disbursement/count-sheet/CountSheetApi";
import type { CountSheetRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/count-sheet/CountSheetTypes";

export function useCountSheetReport() {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const queryKey = useMemo(() => ["count-sheet", "reports", activeCompanyId, activeBranchId] as const, [activeCompanyId, activeBranchId]);
  const recordsQuery = useQuery({
    queryKey,
    enabled: activeCompanyId !== null,
    queryFn: async (): Promise<CountSheetRecord[]> => {
      const all: CountSheetRecord[] = [];
      let page = 1;
      let totalPages = 1;
      do {
        const result = await fetchCountSheetList({ page, limit: 100 });
        all.push(...result.records);
        totalPages = result.pagination.totalPages;
        page += 1;
      } while (page <= totalPages);
      return all;
    },
    retry: false,
  });
  const records = useMemo(() => recordsQuery.data ?? [], [recordsQuery.data]);
  const isLoading = recordsQuery.isLoading;
  const isRefreshing = recordsQuery.isFetching && !isLoading;
  const error = recordsQuery.error instanceof Error ? recordsQuery.error.message : recordsQuery.error ? "Could not load the count sheet report." : null;
  const lastSyncedAt = recordsQuery.dataUpdatedAt ? new Date(recordsQuery.dataUpdatedAt) : undefined;
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRange] = useState<AmountRangeValue>({ from: "", to: "" });
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: CountSheetDefaultColumnOrder,
    defaultColumnVisibility: CountSheetDefaultColumnVisibility,
    defaultSorting: CountSheetDefaultSorting,
    moduleKey: CountSheetTablePreferencesModuleKey,
    storageKey: CountSheetTablePreferencesStorageKey,
  });
  const [selectedRecord, setSelectedRecord] = useState<CountSheetRecord | null>(null);

  const statusOptions = useMemo(() => [
    { label: "All statuses", value: "all" },
    ...Array.from(new Set(records.map((record) => record.status))).sort().map((status) => ({ label: status, value: status })),
  ], [records]);

  const filteredRecords = useMemo(() => {
    const search = query.trim().toLowerCase();
    return records.filter((record) =>
      (statusFilter === "all" || record.status === statusFilter) &&
      isDateInRange(record.countDate, dateRange) &&
      isAmountInRange(record.actualPettyCashOnHand, amountRange) &&
      [record.sheetNo, record.fundType, record.pettyCashFundName, record.custodianName, record.fundCode, record.remarks]
        .some((value) => value?.toLowerCase().includes(search)),
    );
  }, [amountRange, dateRange, query, records, statusFilter]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredRecords,
    columns: CountSheetReportColumns,
    state: { columnOrder, columnVisibility, pagination, sorting },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const setSearch = useCallback((value: string) => {
    setQuery(value);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, []);

  const setStatus = useCallback((value: string) => {
    setStatusFilter(value);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, []);

  const setCountDateRange = useCallback((value: DateRangeValue) => {
    setDateRange(value);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, []);

  const setActualAmountRange = useCallback((value: AmountRangeValue) => {
    setAmountRange(value);
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, []);

  const refreshRecords = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey });
  }, [queryClient, queryKey]);

  const resetFilters = useCallback(() => {
    setQuery("");
    setStatusFilter("all");
    setDateRange({ from: "", to: "" });
    setAmountRange({ from: "", to: "" });
    setPagination((current) => ({ ...current, pageIndex: 0 }));
  }, []);

  return {
    error,
    amountRange,
    dateRange,
    filteredRecords,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    query,
    records,
    resetFilters,
    refreshRecords,
    selectedRecord,
    setSearch,
    setActualAmountRange,
    setCountDateRange,
    setSelectedRecord,
    setStatus,
    statusFilter,
    statusOptions,
    table,
  };
}
