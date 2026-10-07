"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import { PettyCashCountSheetReportColumns } from "@/app/src/constants/modules/cash-disbursement/petty-cash-count-sheet/PettyCashCountSheetConstants";
import { fetchPettyCashCountSheetList } from "@/app/src/services/modules/cash-disbursement/petty-cash-count-sheet/PettyCashCountSheetApi";
import type { PettyCashCountSheetRecord } from "@/app/src/types/modules/cash-disbursement/petty-cash-count-sheet/PettyCashCountSheetTypes";

export function usePettyCashCountSheetReport() {
  const [records, setRecords] = useState<PettyCashCountSheetRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | undefined>();
  const [refreshKey, setRefreshKey] = useState(0);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([{ id: "countDate", desc: true }]);
  const [selectedRecord, setSelectedRecord] = useState<PettyCashCountSheetRecord | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);

    async function loadAllPages() {
      try {
        const all: PettyCashCountSheetRecord[] = [];
        let page = 1;
        let totalPages = 1;
        do {
          const result = await fetchPettyCashCountSheetList({ page, limit: 100 });
          if (cancelled) return;
          all.push(...result.records);
          totalPages = result.pagination.totalPages;
          page += 1;
        } while (page <= totalPages);
        setRecords(all);
        setLastSyncedAt(new Date());
      } catch (cause) {
        if (!cancelled) setError(cause instanceof Error ? cause.message : "Could not load the count sheet report.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadAllPages();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const statusOptions = useMemo(() => [
    { label: "All statuses", value: "all" },
    ...Array.from(new Set(records.map((record) => record.status))).sort().map((status) => ({ label: status, value: status })),
  ], [records]);

  const filteredRecords = useMemo(() => {
    const search = query.trim().toLowerCase();
    return records.filter((record) =>
      (statusFilter === "all" || record.status === statusFilter) &&
      [record.sheetNo, record.pettyCashFundName, record.custodianName, record.fundCode, record.remarks]
        .some((value) => value?.toLowerCase().includes(search)),
    );
  }, [query, records, statusFilter]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredRecords,
    columns: PettyCashCountSheetReportColumns,
    state: { pagination, sorting },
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

  const resetFilters = useCallback(() => {
    setQuery("");
    setStatusFilter("all");
    setPagination((current) => ({ ...current, pageIndex: 0 }));
    setRefreshKey((current) => current + 1);
  }, []);

  return {
    error,
    filteredRecords,
    isLoading,
    lastSyncedAt,
    query,
    records,
    resetFilters,
    selectedRecord,
    setSearch,
    setSelectedRecord,
    setStatus,
    statusFilter,
    statusOptions,
    table,
  };
}
