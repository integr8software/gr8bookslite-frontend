"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { getCoreRowModel, getPaginationRowModel, useReactTable, type ColumnDef, type PaginationState } from "@tanstack/react-table";
import toast from "react-hot-toast";
import {
  deleteMasterDefaultRoleApi,
  fetchMasterDefaultRoles,
  propagateMasterDefaultRoleApi,
  toggleMasterDefaultRoleStatusApi,
} from "@gr8books/frontend/platform/services/master/default-roles/MasterDefaultRoleApi";
import {
  getMasterDefaultRoles,
  propagateMasterDefaultRole,
  toggleMasterDefaultRoleStatus,
} from "@gr8books/frontend/platform/services/master/default-roles/MasterDefaultRoleService";
import type { MasterDefaultRoleRecord } from "@gr8books/frontend/platform/types/master/default-roles/MasterDefaultRoleTypes";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const InitialPagination: PaginationState = {
  pageIndex: 0,
  pageSize: 10,
};

const FILTER_ALL = "ALL" as const;
const STATUS_ACTIVE = "ACTIVE" as const;
const STATUS_INACTIVE = "INACTIVE" as const;

export type MasterDefaultRoleStatusFilter = typeof FILTER_ALL | typeof STATUS_ACTIVE | typeof STATUS_INACTIVE;
export type MasterDefaultRoleApplicabilityFilter = typeof FILTER_ALL | "APPLIES_ALL" | "APPLIES_NEW" | "APPLIES_SELECTED";

const MasterDefaultRoleColumns: ColumnDef<MasterDefaultRoleRecord>[] = [
  {
    accessorKey: "name",
    header: "Role Name",
    enableSorting: false,
    meta: { className: "min-w-[14rem]" },
  },
  {
    id: "systems",
    header: "Systems",
    enableSorting: false,
    meta: { className: "min-w-[13rem]" },
  },
  {
    id: "modules",
    accessorKey: "moduleCount",
    header: "Modules",
    enableSorting: false,
    meta: { className: "w-[8.5rem] whitespace-nowrap text-center" },
  },
  {
    id: "applicability",
    accessorKey: "applicability",
    header: "Applies To",
    enableSorting: false,
    meta: { className: "min-w-[11rem] whitespace-nowrap text-center" },
  },
  {
    id: "companies",
    header: "Companies",
    enableSorting: false,
    meta: { className: "min-w-[13rem] whitespace-nowrap text-left" },
  },
  {
    accessorKey: "status",
    header: "Status",
    enableSorting: false,
    meta: { className: "w-[8.5rem] whitespace-nowrap text-center" },
  },
  {
    id: "actions",
    header: "Actions",
    enableSorting: false,
    meta: { className: "w-[8.5rem] text-center" },
  },
];

export function useMasterDefaultRoleListPage() {
  const [records, setRecords] = useState<MasterDefaultRoleRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(null);

  const [query, setQuery] = useState("");
  const [systemFilter, setSystemFilter] = useState<string>(FILTER_ALL);
  const [applicabilityFilter, setApplicabilityFilter] = useState<MasterDefaultRoleApplicabilityFilter>(FILTER_ALL);
  const [statusFilter, setStatusFilter] = useState<MasterDefaultRoleStatusFilter>(FILTER_ALL);
  const [pagination, setPagination] = useState<PaginationState>(InitialPagination);

  const [syncingRecord, setSyncingRecord] = useState<MasterDefaultRoleRecord | null>(null);
  const [isSyncPending, setIsSyncPending] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState<MasterDefaultRoleRecord | null>(null);
  const [isDeletePending, setIsDeletePending] = useState(false);

  const refreshRecords = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const data = await fetchMasterDefaultRoles().catch(() => getMasterDefaultRoles());
      setRecords(data);
      setLastSyncedAt(new Date());
    } catch {
      const fallback = getMasterDefaultRoles();
      setRecords(fallback);
    } finally {
      setIsRefreshing(false);
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshRecords();
  }, [refreshRecords]);

  const filteredRecords = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return records.filter((record) => {
      const matchesStatus =
        statusFilter === FILTER_ALL ||
        (statusFilter === STATUS_ACTIVE ? record.status === STATUS_ACTIVE : record.status === STATUS_INACTIVE);

      const matchesSystem = systemFilter === FILTER_ALL || record.systemCodes.includes(systemFilter);

      const matchesApplicability =
        applicabilityFilter === FILTER_ALL ||
        (applicabilityFilter === "APPLIES_ALL" && record.applicability === FILTER_ALL) ||
        (applicabilityFilter === "APPLIES_NEW" && record.applicability === "NEW_ONLY") ||
        (applicabilityFilter === "APPLIES_SELECTED" && record.applicability === "SELECTED");

      const matchesQuery =
        !normalizedQuery ||
        [
          record.name,
          record.description,
          record.systemNames.join(" "),
          `${record.moduleCount} modules`,
          record.applicability,
          ...record.selectedCompanyNames,
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);

      return matchesStatus && matchesSystem && matchesApplicability && matchesQuery;
    });
  }, [query, records, statusFilter, systemFilter, applicabilityFilter]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    columns: MasterDefaultRoleColumns,
    data: filteredRecords,
    state: { pagination },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    onPaginationChange: setPagination,
  });

  const hasActiveFilters =
    query.trim() !== "" || systemFilter !== FILTER_ALL || applicabilityFilter !== FILTER_ALL || statusFilter !== FILTER_ALL;

  const resetFilters = useCallback(() => {
    setQuery("");
    setSystemFilter(FILTER_ALL);
    setApplicabilityFilter(FILTER_ALL);
    setStatusFilter(FILTER_ALL);
    setPagination(InitialPagination);
  }, []);

  const toggleRecordStatus = useCallback(async (record: MasterDefaultRoleRecord) => {
    const nextActive = record.status !== STATUS_ACTIVE;
    try {
      const updated = await toggleMasterDefaultRoleStatusApi(record.id, nextActive).catch(() => toggleMasterDefaultRoleStatus(record.id));

      setRecords((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      toast.success(`Default role "${updated.name}" marked as ${updated.status === "ACTIVE" ? "Active" : "Inactive"}.`);
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Failed to update default role status."));
    }
  }, []);

  const handleConfirmSync = useCallback(async () => {
    if (!syncingRecord) return;
    setIsSyncPending(true);
    try {
      const res = await propagateMasterDefaultRoleApi(syncingRecord.id).catch(() => propagateMasterDefaultRole(syncingRecord.id));
      toast.success(res.message || `Default role "${syncingRecord.name}" synced to ${res.propagatedCompanyCount} companies successfully.`);
      setSyncingRecord(null);
    } catch (err) {
      const msg = getApiErrorMessage(err, "Failed to sync default role to companies.");
      toast.error(msg);
    } finally {
      setIsSyncPending(false);
    }
  }, [syncingRecord]);

  const handleConfirmDelete = useCallback(async () => {
    if (!deletingRecord) return;
    setIsDeletePending(true);
    try {
      const res = await deleteMasterDefaultRoleApi(deletingRecord.id);
      setRecords((prev) => prev.filter((r) => r.id !== deletingRecord.id));
      toast.success(res.message || `Default role "${deletingRecord.name}" deleted.`);
      setDeletingRecord(null);
    } catch (err) {
      toast.error(getApiErrorMessage(err, "Failed to delete default role."));
    } finally {
      setIsDeletePending(false);
    }
  }, [deletingRecord]);

  const summary = useMemo(() => {
    const totalRoles = records.length;
    const activeRoles = records.filter((r) => r.status === "ACTIVE").length;
    const inactiveRoles = totalRoles - activeRoles;
    const systemsSet = new Set(records.flatMap((r) => r.systemCodes));

    return {
      totalRoles,
      activeRoles,
      inactiveRoles,
      systemsCovered: systemsSet.size,
    };
  }, [records]);

  return {
    applicabilityFilter,
    deletingRecord,
    filteredRecords,
    handleConfirmDelete,
    handleConfirmSync,
    hasActiveFilters,
    isDeletePending,
    isLoading,
    isRefreshing,
    isSyncPending,
    lastSyncedAt,
    pagination,
    query,
    records,
    refreshRecords,
    resetFilters,
    setApplicabilityFilter,
    setDeletingRecord,
    setPagination,
    setQuery,
    setStatusFilter,
    setSyncingRecord,
    setSystemFilter,
    statusFilter,
    summary,
    syncingRecord,
    systemFilter,
    table,
    toggleRecordStatus,
  };
}
