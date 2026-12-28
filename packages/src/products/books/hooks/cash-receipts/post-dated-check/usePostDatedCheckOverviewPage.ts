"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type TableOptions,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  PostDatedCheckMonitorColumns,
  PostDatedCheckMonitorDefaultColumnOrder,
  PostDatedCheckMonitorDefaultColumnVisibility,
  PostDatedCheckMonitorDefaultSorting,
  PostDatedCheckMonitorPreferencesModuleKey,
  PostDatedCheckMonitorPreferencesStorageKey,
  PostDatedCheckRegistryColumns,
  PostDatedCheckRegistryDefaultColumnOrder,
  PostDatedCheckRegistryDefaultColumnVisibility,
  PostDatedCheckRegistryDefaultSorting,
  PostDatedCheckRegistryPreferencesModuleKey,
  PostDatedCheckRegistryPreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import {
  createPostDatedCheckMonitorRows,
  matchesPostDatedCheckMonitorFilter,
  summarizePostDatedCheckMonitorRows,
} from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckMonitoringData";
import { usePostDatedCheckToday } from "@gr8books/frontend/products/books/hooks/cash-receipts/post-dated-check/usePostDatedCheckToday";
import {
  cancelPostDatedCheck,
  listPostDatedCheckMonitoring,
  listPostDatedChecks,
  submitPostDatedCheck,
} from "@gr8books/frontend/products/books/services/cash-receipts/post-dated-check/PostDatedCheckService";
import { PostDatedCheckQueryKeys } from "@gr8books/frontend/products/books/services/cash-receipts/post-dated-check/PostDatedCheckQueryKeys";
import type {
  PostDatedCheckMonitorFilter,
  PostDatedCheckRecord,
  PostDatedCheckStatus,
  PostDatedCheckType,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { EmptyAmountRange, type AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

type RowAction = "submit" | "cancel";
const EmptyDateRange: DateRangeValue = { from: "", to: "" };

export function usePostDatedCheckOverviewPage() {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const queryClient = useQueryClient();
  const today = usePostDatedCheckToday();
  const [tab, setTab] = useState<"registry" | "monitoring">("registry");
  const [search, setSearch] = useState("");
  const [type, setType] = useState<PostDatedCheckType | "all">("all");
  const [status, setStatus] = useState<PostDatedCheckStatus | "all">("all");
  const [dateRange, setDateRange] = useState<DateRangeValue>(EmptyDateRange);
  const [amountRange, setAmountRange] = useState<AmountRangeValue>(EmptyAmountRange);
  const [checkSearch, setCheckSearch] = useState("");
  const [checkStatus, setCheckStatus] = useState<PostDatedCheckMonitorFilter>("On Hand");
  const [checkDateRange, setCheckDateRange] = useState<DateRangeValue>(EmptyDateRange);
  const [pendingAction, setPendingAction] = useState<{ action: RowAction; record: PostDatedCheckRecord } | null>(null);

  const recordsQuery = useQuery({
    queryKey: PostDatedCheckQueryKeys.list(activeCompanyId, activeBranchId),
    queryFn: () => listPostDatedChecks(Number(activeBranchId)),
    enabled: Boolean(activeBranchId) && tab === "registry",
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    // Reopening a tab must refetch it, so its data is never treated as fresh.
    staleTime: 0,
  });
  const monitoringQuery = useQuery({
    queryKey: PostDatedCheckQueryKeys.monitoring(activeCompanyId, activeBranchId),
    queryFn: () => listPostDatedCheckMonitoring(Number(activeBranchId)),
    enabled: Boolean(activeBranchId) && tab === "monitoring",
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    staleTime: 0,
  });
  const activeQuery = tab === "monitoring" ? monitoringQuery : recordsQuery;
  const actionMutation = useMutation({
    mutationFn: ({ action, id }: { action: RowAction; id: string }) =>
      action === "submit" ? submitPostDatedCheck(id) : cancelPostDatedCheck(id),
    onSettled: () => queryClient.invalidateQueries({ queryKey: PostDatedCheckQueryKeys.all }),
  });

  const registries = useMemo(() => recordsQuery.data?.registries ?? [], [recordsQuery.data?.registries]);
  const records = useMemo(
    () =>
      registries.filter(
        (record) =>
          (type === "all" || record.type === type) &&
          (status === "all" || record.status === status) &&
          isWithinRange(record.registryDate, dateRange) &&
          isAmountInRange(record.totalAmount, amountRange) &&
          includesSearch(
            [
              record.registryNo,
              record.partyCode,
              record.partyName,
              record.remarks,
              ...record.details.flatMap((line) => [line.pdcBank, line.pdcNo, line.referenceNo]),
            ],
            search,
          ),
      ),
    [amountRange, dateRange, registries, search, status, type],
  );
  const statistics = useMemo(() => {
    const count = (value: PostDatedCheckStatus) => registries.filter((record) => record.status === value).length;
    return {
      total: registries.length,
      draft: count("Draft"),
      forApproval: count("For Approval"),
      posted: count("Posted"),
      disapproved: count("Disapproved"),
      cancelled: count("Cancelled"),
    };
  }, [registries]);
  const monitorRows = useMemo(
    () => createPostDatedCheckMonitorRows(monitoringQuery.data?.checks ?? [], today),
    [monitoringQuery.data?.checks, today],
  );
  const monitorSummary = useMemo(() => summarizePostDatedCheckMonitorRows(monitorRows), [monitorRows]);
  const checks = useMemo(
    () =>
      monitorRows.filter(
        (row) =>
          matchesPostDatedCheckMonitorFilter(row, checkStatus) &&
          isWithinRange(row.pdcDate, checkDateRange) &&
          includesSearch(
            [row.pdcNo, row.pdcBank, row.referenceNo, row.partyCode, row.partyName, row.lodgmentNo, row.releaseNo],
            checkSearch,
          ),
      ),
    [checkDateRange, checkSearch, checkStatus, monitorRows],
  );
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: PostDatedCheckRegistryDefaultColumnOrder,
    defaultColumnVisibility: PostDatedCheckRegistryDefaultColumnVisibility,
    defaultSorting: PostDatedCheckRegistryDefaultSorting,
    moduleKey: PostDatedCheckRegistryPreferencesModuleKey,
    storageKey: PostDatedCheckRegistryPreferencesStorageKey,
  });
  const registryTable = usePostDatedCheckTable(records, PostDatedCheckRegistryColumns, {
    initialState: {
      columnOrder: PostDatedCheckRegistryDefaultColumnOrder,
      columnVisibility: PostDatedCheckRegistryDefaultColumnVisibility,
      sorting: PostDatedCheckRegistryDefaultSorting,
    },
    state: { columnOrder, columnVisibility, sorting },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onSortingChange: setSorting,
  });
  const checkPreferences = useTablePreferences({
    defaultColumnOrder: PostDatedCheckMonitorDefaultColumnOrder,
    defaultColumnVisibility: PostDatedCheckMonitorDefaultColumnVisibility,
    defaultSorting: PostDatedCheckMonitorDefaultSorting,
    moduleKey: PostDatedCheckMonitorPreferencesModuleKey,
    storageKey: PostDatedCheckMonitorPreferencesStorageKey,
  });
  const checksTable = usePostDatedCheckTable(checks, PostDatedCheckMonitorColumns, {
    initialState: {
      columnOrder: PostDatedCheckMonitorDefaultColumnOrder,
      columnVisibility: PostDatedCheckMonitorDefaultColumnVisibility,
      sorting: PostDatedCheckMonitorDefaultSorting,
    },
    state: {
      columnOrder: checkPreferences.columnOrder,
      columnVisibility: checkPreferences.columnVisibility,
      sorting: checkPreferences.sorting,
    },
    onColumnOrderChange: checkPreferences.setColumnOrder,
    onColumnVisibilityChange: checkPreferences.setColumnVisibility,
    onSortingChange: checkPreferences.setSorting,
  });

  function resetRegistry() {
    setSearch("");
    setType("all");
    setStatus("all");
    setDateRange(EmptyDateRange);
    setAmountRange(EmptyAmountRange);
    registryTable.resetSorting();
    void recordsQuery.refetch();
  }

  function resetChecks() {
    setCheckSearch("");
    setCheckStatus("On Hand");
    setCheckDateRange(EmptyDateRange);
    checksTable.resetSorting();
    void monitoringQuery.refetch();
  }

  function confirmAction() {
    if (!pendingAction) return;
    const { action, record } = pendingAction;
    actionMutation.mutate(
      { action, id: record.id },
      {
        onSuccess: (updated) =>
          toast.success(
            action === "cancel"
              ? `${record.registryNo} cancelled.`
              : updated.status === "For Approval"
                ? `${updated.registryNo} submitted for approval.`
                : `${updated.registryNo} posted.`,
          ),
        onError: (error) => toast.error(getApiErrorMessage(error, `Could not ${action} the registry.`)),
        onSettled: () => setPendingAction(null),
      },
    );
  }

  return {
    amountRange,
    checkDateRange,
    checkSearch,
    checksTable,
    checkStatus,
    closeAction: () => setPendingAction(null),
    confirmAction,
    dateRange,
    errorMessage: activeQuery.isError ? getApiErrorMessage(activeQuery.error, "Could not load Post Dated Check.") : "",
    hasBranch: Boolean(activeBranchId),
    hasData: Boolean(activeQuery.data),
    isActionPending: actionMutation.isPending,
    isLoading: activeQuery.isLoading,
    isSyncing: activeQuery.isFetching,
    lastSyncedAt: activeQuery.dataUpdatedAt || null,
    monitorSummary,
    pendingAction,
    permissions: (activeQuery.data ?? recordsQuery.data ?? monitoringQuery.data)?.permissions,
    registryTable,
    requestAction: (action: RowAction, record: PostDatedCheckRecord) => setPendingAction({ action, record }),
    resetChecks,
    resetRegistry,
    retry: () => void activeQuery.refetch(),
    search,
    setAmountRange,
    setCheckDateRange,
    setCheckSearch,
    setCheckStatus,
    setDateRange,
    setSearch,
    setStatus,
    setTab,
    setType,
    statistics,
    status,
    tab,
    type,
  };
}

function usePostDatedCheckTable<TRow extends { id: string }>(
  data: TRow[],
  columns: ColumnDef<TRow>[],
  options?: Partial<TableOptions<TRow>>,
) {
  return useReactTable({
    ...options,
    data,
    columns,
    initialState: { ...options?.initialState, pagination: { pageIndex: 0, pageSize: 10 } },
    getRowId: (row) => row.id,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });
}

function isWithinRange(value: string, range: DateRangeValue) {
  return (!range.from || value >= range.from) && (!range.to || value <= range.to);
}

function isAmountInRange(value: number, range: AmountRangeValue) {
  return (
    (!range.from.trim() || value >= parseMoneyNumberInput(range.from)) && (!range.to.trim() || value <= parseMoneyNumberInput(range.to))
  );
}

function includesSearch(fields: Array<string | null | undefined>, search: string) {
  return fields.filter(Boolean).join(" ").toLowerCase().includes(search.trim().toLowerCase());
}
