"use client";

import { useCallback, useDeferredValue, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createColumnHelper,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type PaginationState,
} from "@tanstack/react-table";
import { ReceiptText } from "lucide-react";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import {
  PettyCashReplenishmentAllStatusFilter,
  PettyCashReplenishmentColumnLabels,
  PettyCashReplenishmentDefaultColumnOrder,
  PettyCashReplenishmentDefaultColumnVisibility,
  PettyCashReplenishmentDefaultSorting,
  PettyCashReplenishmentTablePreferencesModuleKey,
  PettyCashReplenishmentTablePreferencesStorageKey,
  PettyCashReplenishmentOverviewColumnWidths,
  PettyCashReplenishmentRecordStatuses,
  PettyCashReplenishmentStatuses,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { PettyCashReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentQueryKeys";
import type {
  PettyCashReplenishmentRecord,
  PettyCashReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  getModuleStatusMetricIcon,
  getModuleStatusMetricIconClassName,
} from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import type { ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatPartOfTotalPercentage } from "@gr8books/frontend/shared/utils/percentage.util";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";
import { normalizeLowercaseWhitespace } from "@gr8books/frontend/shared/utils/string.util";
import {
  deletePettyCashReplenishmentApi,
  fetchPettyCashReplenishmentList,
  updatePettyCashReplenishmentStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentApi";

const columnHelper = createColumnHelper<PettyCashReplenishmentRecord>();

export function usePettyCashReplenishmentOverviewPage() {
  const queryClient = useQueryClient();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const hasApprovalSetup = useHasActiveApprovalWorkflow("PCR");

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [statusFilter, setStatusFilter] = useState<string>(PettyCashReplenishmentAllStatusFilter);
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRange] = useState<AmountRangeValue>({ from: "", to: "" });
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: PettyCashReplenishmentDefaultColumnOrder,
    defaultColumnVisibility: PettyCashReplenishmentDefaultColumnVisibility,
    defaultSorting: PettyCashReplenishmentDefaultSorting,
    moduleKey: PettyCashReplenishmentTablePreferencesModuleKey,
    storageKey: PettyCashReplenishmentTablePreferencesStorageKey,
  });

  const listQuery = useQuery({
    queryKey: PettyCashReplenishmentQueryKeys.records(activeCompanyId, activeBranchId),
    queryFn: async () => {
      try {
        const res = await fetchPettyCashReplenishmentList({
          branchUnitId: activeBranchId ?? undefined,
          limit: 500,
        });
        return res.data ?? [];
      } catch {
        return [];
      }
    },
    enabled: activeCompanyId !== null,
  });

  const records = useMemo(() => listQuery.data ?? [], [listQuery.data]);

  const refreshRecords = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: PettyCashReplenishmentQueryKeys.all });
  }, [queryClient]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, reason }: { id: string; status: PettyCashReplenishmentStatus; reason?: string }) => {
      return await updatePettyCashReplenishmentStatusApi(id, status, reason);
    },
    onSuccess: (updatedRecord, { status }) => {
      queryClient.invalidateQueries({ queryKey: PettyCashReplenishmentQueryKeys.all });
      const finalStatus = updatedRecord?.status ?? status;
      toast.success(`Petty Cash Replenishment marked as ${finalStatus}.`);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not update the Petty Cash Replenishment status."));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await deletePettyCashReplenishmentApi(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PettyCashReplenishmentQueryKeys.all });
      toast.success("Petty Cash Replenishment deleted successfully.");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not delete Petty Cash Replenishment."));
    },
  });

  const columns = useMemo(
    () => [
      columnHelper.accessor("transactionNo", {
        header: PettyCashReplenishmentColumnLabels.transactionNo,
        size: PettyCashReplenishmentOverviewColumnWidths.transactionNo,
        meta: { label: PettyCashReplenishmentColumnLabels.transactionNo },
      }),
      columnHelper.accessor("documentDate", {
        header: PettyCashReplenishmentColumnLabels.documentDate,
        size: PettyCashReplenishmentOverviewColumnWidths.documentDate,
        meta: { label: PettyCashReplenishmentColumnLabels.documentDate },
      }),
      columnHelper.accessor("partyName", {
        header: PettyCashReplenishmentColumnLabels.partyName,
        size: PettyCashReplenishmentOverviewColumnWidths.partyName,
        meta: { label: PettyCashReplenishmentColumnLabels.partyName },
      }),
      columnHelper.accessor("accountCode", {
        header: PettyCashReplenishmentColumnLabels.accountCode,
        size: PettyCashReplenishmentOverviewColumnWidths.accountCode,
        meta: { label: PettyCashReplenishmentColumnLabels.accountCode },
      }),
      columnHelper.accessor("accountTitle", {
        header: PettyCashReplenishmentColumnLabels.accountTitle,
        size: PettyCashReplenishmentOverviewColumnWidths.accountTitle,
        meta: { label: PettyCashReplenishmentColumnLabels.accountTitle },
      }),
      columnHelper.accessor((record) => record.currency ?? record.formValues?.currency ?? "PHP", {
        id: "currency",
        header: PettyCashReplenishmentColumnLabels.currency,
        size: PettyCashReplenishmentOverviewColumnWidths.currency,
        meta: { label: PettyCashReplenishmentColumnLabels.currency },
      }),
      columnHelper.accessor((record) => record.exchangeRate ?? record.formValues?.exchangeRate ?? "1.00", {
        id: "exchangeRate",
        header: PettyCashReplenishmentColumnLabels.exchangeRate,
        size: PettyCashReplenishmentOverviewColumnWidths.exchangeRate,
        meta: { label: PettyCashReplenishmentColumnLabels.exchangeRate },
      }),
      columnHelper.accessor("amount", {
        header: PettyCashReplenishmentColumnLabels.amount,
        size: PettyCashReplenishmentOverviewColumnWidths.amount,
        meta: { label: PettyCashReplenishmentColumnLabels.amount },
      }),
      columnHelper.accessor("remarks", {
        header: PettyCashReplenishmentColumnLabels.remarks,
        size: PettyCashReplenishmentOverviewColumnWidths.remarks,
        meta: { label: PettyCashReplenishmentColumnLabels.remarks },
      }),
      columnHelper.accessor("createdBy", {
        header: PettyCashReplenishmentColumnLabels.createdBy,
        size: PettyCashReplenishmentOverviewColumnWidths.createdBy,
        meta: { label: PettyCashReplenishmentColumnLabels.createdBy },
      }),
      columnHelper.accessor("createdAt", {
        header: PettyCashReplenishmentColumnLabels.createdAt,
        size: PettyCashReplenishmentOverviewColumnWidths.createdAt,
        meta: { label: PettyCashReplenishmentColumnLabels.createdAt },
      }),
      columnHelper.accessor("updatedBy", {
        header: PettyCashReplenishmentColumnLabels.updatedBy,
        size: PettyCashReplenishmentOverviewColumnWidths.updatedBy,
        meta: { label: PettyCashReplenishmentColumnLabels.updatedBy },
      }),
      columnHelper.accessor("updatedAt", {
        header: PettyCashReplenishmentColumnLabels.updatedAt,
        size: PettyCashReplenishmentOverviewColumnWidths.updatedAt,
        meta: { label: PettyCashReplenishmentColumnLabels.updatedAt },
      }),
      columnHelper.accessor("status", {
        header: PettyCashReplenishmentColumnLabels.status,
        size: PettyCashReplenishmentOverviewColumnWidths.status,
        meta: { className: "text-center", label: PettyCashReplenishmentColumnLabels.status },
      }),
      columnHelper.display({
        id: "actions",
        header: PettyCashReplenishmentColumnLabels.actions,
        size: PettyCashReplenishmentOverviewColumnWidths.actions,
        meta: { className: "text-center", label: PettyCashReplenishmentColumnLabels.actions },
      }),
    ],
    [],
  );

  const filteredRecords = useMemo(() => {
    const needle = normalizeLowercaseWhitespace(deferredQuery);
    return records.filter((record) => {
      const searchableText = normalizeLowercaseWhitespace(
        [
          record.transactionNo,
          record.partyCode,
          record.partyName,
          record.accountCode,
          record.accountTitle,
          record.remarks,
          record.createdBy,
          record.updatedBy,
        ].join(" "),
      );

      const matchesQuery = !needle || searchableText.includes(needle);
      const matchesStatus = statusFilter === PettyCashReplenishmentAllStatusFilter || record.status === statusFilter;
      const matchesDate = isDateInRange(record.documentDate, dateRange);
      const matchesAmount = isAmountInRange(record.amount, amountRange);

      return matchesQuery && matchesStatus && matchesDate && matchesAmount;
    });
  }, [amountRange, dateRange, deferredQuery, records, statusFilter]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
  const table = useReactTable({
    data: filteredRecords,
    columns,
    initialState: {
      columnOrder: PettyCashReplenishmentDefaultColumnOrder,
      columnVisibility: PettyCashReplenishmentDefaultColumnVisibility,
      sorting: PettyCashReplenishmentDefaultSorting,
    },
    state: { columnOrder, columnVisibility, pagination, sorting },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const statisticCards = useMemo<ModuleStatisticCardItem[]>(() => {
    const total = records.length;
    return [
      {
        label: "Total Entries",
        value: total,
        icon: ReceiptText,
        tone: "violet",
        summary: "All time",
        isActive: statusFilter === PettyCashReplenishmentAllStatusFilter,
        onClick: () => setStatusFilter(PettyCashReplenishmentAllStatusFilter),
      },
      ...PettyCashReplenishmentRecordStatuses.map((status) => {
        const count = records.filter((item) => item.status === status).length;
        const tone =
          status === PettyCashReplenishmentStatuses.Approved
            ? ("emerald" as const)
            : status === PettyCashReplenishmentStatuses.ForApproval
              ? ("amber" as const)
              : status === PettyCashReplenishmentStatuses.Draft
                ? ("blue" as const)
                : status === PettyCashReplenishmentStatuses.Disapproved
                  ? ("red" as const)
                  : ("slate" as const);

        return {
          label: status,
          value: count,
          icon: getModuleStatusMetricIcon(status),
          iconClassName: getModuleStatusMetricIconClassName(status),
          tone,
          summary: formatPartOfTotalPercentage(count, total),
          isActive: statusFilter === status,
          onClick: () => setStatusFilter(status),
        };
      }),
    ];
  }, [records, statusFilter]);

  const onUpdateStatus = (record: PettyCashReplenishmentRecord, status: PettyCashReplenishmentStatus, reason?: string) => {
    updateStatusMutation.mutate({ id: record.id, status, reason });
  };

  const onDeleteRecord = (record: PettyCashReplenishmentRecord) => {
    deleteMutation.mutate(record.id);
  };

  return {
    amountRange,
    dateRange,
    filteredRecords,
    hasApprovalSetup,
    isLoading: listQuery.isLoading,
    isUpdatingStatus: updateStatusMutation.isPending || deleteMutation.isPending,
    lastSyncedAt: listQuery.dataUpdatedAt,
    onDeleteRecord,
    onUpdateStatus,
    updateStatus: onUpdateStatus,
    query,
    refreshRecords,
    setAmountRange,
    setDateRange,
    setQuery,
    setStatusFilter,
    statisticCards,
    statistics: statisticCards,
    statusFilter,
    table,
  };
}

function isAmountInRange(value: number, range: AmountRangeValue) {
  const fromAmount = parseAmount(range.from);
  const toAmount = parseAmount(range.to);

  if (fromAmount !== null && value < fromAmount) {
    return false;
  }

  if (toAmount !== null && value > toAmount) {
    return false;
  }

  return true;
}

function isDateInRange(value: string, range: DateRangeValue) {
  if (!range.from && !range.to) {
    return true;
  }

  if (!value) {
    return false;
  }

  const dateTime = new Date(value).setHours(0, 0, 0, 0);
  const fromTime = range.from ? new Date(range.from).setHours(0, 0, 0, 0) : null;
  const toTime = range.to ? new Date(range.to).setHours(0, 0, 0, 0) : null;

  if (fromTime !== null && dateTime < fromTime) {
    return false;
  }

  if (toTime !== null && dateTime > toTime) {
    return false;
  }

  return true;
}
