"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getCoreRowModel, getPaginationRowModel, useReactTable, type ColumnDef, type PaginationState } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { deleteMasterAnnouncementApi, fetchMasterAnnouncements } from "@gr8books/frontend/platform/services/master/announcements/MasterAnnouncementApi";
import type {
  MasterAnnouncementRecord,
  MasterAnnouncementState,
} from "@gr8books/frontend/platform/types/master/announcements/MasterAnnouncementTypes";

const InitialPagination: PaginationState = { pageIndex: 0, pageSize: 10 };

export type MasterAnnouncementStateFilter = "ALL" | MasterAnnouncementState;

const MasterAnnouncementColumns: ColumnDef<MasterAnnouncementRecord>[] = [
  { accessorKey: "title", header: "Title", enableSorting: false, meta: { className: "min-w-[16rem]" } },
  { accessorKey: "severity", header: "Severity", enableSorting: false, meta: { className: "w-[8rem] text-center" } },
  { id: "audience", header: "Audience", enableSorting: false, meta: { className: "min-w-[13rem] whitespace-nowrap" } },
  { accessorKey: "state", header: "State", enableSorting: false, meta: { className: "w-[8rem] text-center" } },
  { id: "publishAt", header: "Publish", enableSorting: false, meta: { className: "min-w-[10rem] whitespace-nowrap" } },
  { id: "expiresAt", header: "Expiry", enableSorting: false, meta: { className: "min-w-[10rem] whitespace-nowrap" } },
  { id: "actions", header: "Actions", enableSorting: false, meta: { className: "w-[8.5rem] text-center" } },
];

export function useMasterAnnouncementListPage() {
  const [records, setRecords] = useState<MasterAnnouncementRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState<MasterAnnouncementStateFilter>("ALL");
  const [pagination, setPagination] = useState<PaginationState>(InitialPagination);
  const [pendingDeleteRecord, setPendingDeleteRecord] = useState<MasterAnnouncementRecord | null>(null);

  const refreshRecords = useCallback(async () => {
    setIsRefreshing(true);
    try {
      setRecords(await fetchMasterAnnouncements());
      setLastSyncedAt(new Date());
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load announcements.");
    } finally {
      setIsRefreshing(false);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshRecords();
  }, [refreshRecords]);

  // One unfiltered fetch feeds the cards, so the state filter works client-side too.
  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return records.filter(
      (record) =>
        (stateFilter === "ALL" || record.state === stateFilter) &&
        (!normalizedQuery || `${record.title} ${record.body}`.toLowerCase().includes(normalizedQuery)),
    );
  }, [query, records, stateFilter]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    columns: MasterAnnouncementColumns,
    data: filteredRecords,
    state: { pagination },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
  });

  const confirmDeleteRecord = useCallback(async () => {
    if (!pendingDeleteRecord) return;

    try {
      await deleteMasterAnnouncementApi(pendingDeleteRecord.id);
      setRecords((current) => current.filter((record) => record.id !== pendingDeleteRecord.id));
      setPendingDeleteRecord(null);
      toast.success("Announcement deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete announcement.");
    }
  }, [pendingDeleteRecord]);

  const resetFilters = useCallback(() => {
    setQuery("");
    setStateFilter("ALL");
    setPagination(InitialPagination);
  }, []);

  const counts = useMemo(() => {
    const count = (state: MasterAnnouncementState) => records.filter((r) => r.state === state).length;

    return { live: count("LIVE"), scheduled: count("SCHEDULED"), draft: count("DRAFT"), expired: count("EXPIRED") };
  }, [records]);

  return {
    confirmDeleteRecord,
    counts,
    filteredRecords,
    isLoading,
    isRefreshing,
    lastSyncedAt,
    pendingDeleteRecord,
    query,
    refreshRecords,
    resetFilters,
    setPagination,
    setPendingDeleteRecord,
    setQuery,
    setStateFilter,
    stateFilter,
    table,
  };
}
