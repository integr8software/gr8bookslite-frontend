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
import {
  PcfRfCountSheetDefaultColumnOrder,
  PcfRfCountSheetDefaultColumnVisibility,
  PcfRfCountSheetDefaultSorting,
  PcfRfCountSheetInitialTableState,
  PcfRfCountSheetStatusLabels,
  PcfRfCountSheetTableColumns,
  PcfRfCountSheetTablePreferencesModuleKey,
  PcfRfCountSheetTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { isAmountInRange, isDateInRange } from "@gr8books/frontend/shared/utils/range.util";
import { fetchPcfRfCountSheetList } from "@gr8books/frontend/products/books/services/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import type { PcfRfCountSheetRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetTypes";

export function usePcfRfCountSheetListPage() {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const queryKey = useMemo(() => PcfRfCountSheetQueryKeys.list(activeCompanyId, activeBranchId), [activeCompanyId, activeBranchId]);
  const recordsQuery = useQuery({
    queryKey,
    enabled: activeCompanyId !== null,
    queryFn: async (): Promise<PcfRfCountSheetRecord[]> => {
      const all: PcfRfCountSheetRecord[] = [];
      let page = 1;
      let totalPages = 1;
      do {
        // The list shows the active branch's count sheets only.
        const result = await fetchPcfRfCountSheetList({ page, limit: 100, ...(activeBranchId ? { branchUnitId: activeBranchId } : {}) });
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
  const error = recordsQuery.error instanceof Error ? recordsQuery.error.message : recordsQuery.error ? "Could not load PCF/RF Count Sheets." : null;
  const lastSyncedAt = recordsQuery.dataUpdatedAt ? new Date(recordsQuery.dataUpdatedAt) : undefined;
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [settlementFilter, setSettlementFilter] = useState("all");
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRange] = useState<AmountRangeValue>({ from: "", to: "" });
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  // Order, visibility and sorting are saved per user with the table preferences. Columns have fixed widths (not resizable).
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: PcfRfCountSheetDefaultColumnOrder,
    defaultColumnVisibility: PcfRfCountSheetDefaultColumnVisibility,
    defaultSorting: PcfRfCountSheetDefaultSorting,
    moduleKey: PcfRfCountSheetTablePreferencesModuleKey,
    storageKey: PcfRfCountSheetTablePreferencesStorageKey,
  });
  const [selectedRecord, setSelectedRecord] = useState<PcfRfCountSheetRecord | null>(null);

  const statusOptions = useMemo(() => [
    { label: "All statuses", value: "all" },
    ...Array.from(new Set(records.map((record) => record.status)))
      .map((status) => ({ label: PcfRfCountSheetStatusLabels[status], value: status }))
      .sort((first, second) => first.label.localeCompare(second.label)),
  ], [records]);

  const filteredRecords = useMemo(() => {
    const search = query.trim().toLowerCase();
    return records.filter((record) =>
      (statusFilter === "all" || record.status === statusFilter) &&
      (settlementFilter === "all" || record.settlementStatus === settlementFilter) &&
      isDateInRange(record.countDate, dateRange) &&
      isAmountInRange(record.actualPettyCashOnHand, amountRange) &&
      [record.sheetNo, record.fundType, record.custodianNameSnapshot, record.custodianCodeSnapshot, record.responsibilityCenterName, record.responsibilityCenterCode, record.remarks]
        .some((value) => value?.toLowerCase().includes(search)),
    );
  }, [amountRange, dateRange, query, records, statusFilter, settlementFilter]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredRecords,
    columns: PcfRfCountSheetTableColumns,
    enableColumnResizing: false,
    // The column picker's Default button resets to this; without it, Default turns every column on.
    initialState: PcfRfCountSheetInitialTableState,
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
    setSettlementFilter("all");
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
    settlementFilter,
    setSettlementFilter: (value: string) => { setSettlementFilter(value); setPagination((current) => ({ ...current, pageIndex: 0 })); },
    table,
  };
}
