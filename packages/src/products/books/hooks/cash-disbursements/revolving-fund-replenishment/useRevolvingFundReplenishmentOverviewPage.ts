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
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import {
  RevolvingFundReplenishmentAllStatusFilter,
  RevolvingFundReplenishmentColumnLabels,
  RevolvingFundReplenishmentDefaultColumnOrder,
  RevolvingFundReplenishmentDefaultColumnVisibility,
  RevolvingFundReplenishmentDefaultSorting,
  RevolvingFundReplenishmentTablePreferencesModuleKey,
  RevolvingFundReplenishmentTablePreferencesStorageKey,
  RevolvingFundReplenishmentOverviewColumnWidths,
  RevolvingFundReplenishmentRecordStatuses,
  RevolvingFundReplenishmentStatuses,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { RevolvingFundReplenishmentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentQueryKeys";
import type {
  RevolvingFundReplenishmentRecord,
  RevolvingFundReplenishmentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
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
  deleteRevolvingFundReplenishmentApi,
  fetchRevolvingFundReplenishmentList,
  updateRevolvingFundReplenishmentStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentApi";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const columnHelper = createColumnHelper<RevolvingFundReplenishmentRecord>();

export function useRevolvingFundReplenishmentOverviewPage() {
  const queryClient = useQueryClient();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const hasApprovalSetup = useHasActiveApprovalWorkflow("RFR");

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [statusFilter, setStatusFilter] = useState<string>(RevolvingFundReplenishmentAllStatusFilter);
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRange] = useState<AmountRangeValue>({ from: "", to: "" });
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: RevolvingFundReplenishmentDefaultColumnOrder,
    defaultColumnVisibility: RevolvingFundReplenishmentDefaultColumnVisibility,
    defaultSorting: RevolvingFundReplenishmentDefaultSorting,
    moduleKey: RevolvingFundReplenishmentTablePreferencesModuleKey,
    storageKey: RevolvingFundReplenishmentTablePreferencesStorageKey,
  });

  const listQuery = useQuery({
    queryKey: RevolvingFundReplenishmentQueryKeys.records(activeCompanyId, activeBranchId),
    queryFn: async () => {
      try {
        const res = await fetchRevolvingFundReplenishmentList({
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
    void queryClient.invalidateQueries({ queryKey: RevolvingFundReplenishmentQueryKeys.all });
  }, [queryClient]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, reason }: { id: string; status: RevolvingFundReplenishmentStatus; reason?: string }) => {
      return await updateRevolvingFundReplenishmentStatusApi(id, status, reason);
    },
    onSuccess: (updatedRecord, { status }) => {
      queryClient.invalidateQueries({ queryKey: RevolvingFundReplenishmentQueryKeys.all });
      toast.success(`Revolving Fund Replenishment marked as ${updatedRecord?.status ?? status}.`);
    },
    onError: (error: unknown) => {
      const serverMessage =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { data?: { message?: string } } }).response?.data?.message === "string"
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(serverMessage ?? (getApiErrorMessage(error, "Could not update the Revolving Fund Replenishment status.")));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await deleteRevolvingFundReplenishmentApi(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RevolvingFundReplenishmentQueryKeys.all });
      toast.success("Revolving Fund Replenishment deleted successfully.");
    },
    onError: (caughtError: unknown) => {
      toast.error(getApiErrorMessage(caughtError, "Could not delete Revolving Fund Replenishment."));
    },
  });

  const columns = useMemo(
    () => [
      columnHelper.accessor("transactionNo", {
        header: RevolvingFundReplenishmentColumnLabels.transactionNo,
        size: RevolvingFundReplenishmentOverviewColumnWidths.transactionNo,
        meta: { label: RevolvingFundReplenishmentColumnLabels.transactionNo },
      }),
      columnHelper.accessor("documentDate", {
        header: RevolvingFundReplenishmentColumnLabels.documentDate,
        size: RevolvingFundReplenishmentOverviewColumnWidths.documentDate,
        meta: { label: RevolvingFundReplenishmentColumnLabels.documentDate },
      }),
      columnHelper.accessor("partyName", {
        header: RevolvingFundReplenishmentColumnLabels.partyName,
        size: RevolvingFundReplenishmentOverviewColumnWidths.partyName,
        meta: { label: RevolvingFundReplenishmentColumnLabels.partyName },
      }),
      columnHelper.accessor("accountCode", {
        header: RevolvingFundReplenishmentColumnLabels.accountCode,
        size: RevolvingFundReplenishmentOverviewColumnWidths.accountCode,
        meta: { label: RevolvingFundReplenishmentColumnLabels.accountCode },
      }),
      columnHelper.accessor("accountTitle", {
        header: RevolvingFundReplenishmentColumnLabels.accountTitle,
        size: RevolvingFundReplenishmentOverviewColumnWidths.accountTitle,
        meta: { label: RevolvingFundReplenishmentColumnLabels.accountTitle },
      }),
      columnHelper.accessor((record) => record.currency ?? record.formValues?.currency ?? "PHP", {
        id: "currency",
        header: RevolvingFundReplenishmentColumnLabels.currency,
        size: RevolvingFundReplenishmentOverviewColumnWidths.currency,
        meta: { label: RevolvingFundReplenishmentColumnLabels.currency },
      }),
      columnHelper.accessor((record) => record.exchangeRate ?? record.formValues?.exchangeRate ?? "1.00", {
        id: "exchangeRate",
        header: RevolvingFundReplenishmentColumnLabels.exchangeRate,
        size: RevolvingFundReplenishmentOverviewColumnWidths.exchangeRate,
        meta: { label: RevolvingFundReplenishmentColumnLabels.exchangeRate },
      }),
      columnHelper.accessor("amount", {
        header: RevolvingFundReplenishmentColumnLabels.amount,
        size: RevolvingFundReplenishmentOverviewColumnWidths.amount,
        meta: { label: RevolvingFundReplenishmentColumnLabels.amount },
      }),
      columnHelper.accessor("remarks", {
        header: RevolvingFundReplenishmentColumnLabels.remarks,
        size: RevolvingFundReplenishmentOverviewColumnWidths.remarks,
        meta: { label: RevolvingFundReplenishmentColumnLabels.remarks },
      }),
      columnHelper.accessor("createdBy", {
        header: RevolvingFundReplenishmentColumnLabels.createdBy,
        size: RevolvingFundReplenishmentOverviewColumnWidths.createdBy,
        meta: { label: RevolvingFundReplenishmentColumnLabels.createdBy },
      }),
      columnHelper.accessor("createdAt", {
        header: RevolvingFundReplenishmentColumnLabels.createdAt,
        size: RevolvingFundReplenishmentOverviewColumnWidths.createdAt,
        meta: { label: RevolvingFundReplenishmentColumnLabels.createdAt },
      }),
      columnHelper.accessor("updatedBy", {
        header: RevolvingFundReplenishmentColumnLabels.updatedBy,
        size: RevolvingFundReplenishmentOverviewColumnWidths.updatedBy,
        meta: { label: RevolvingFundReplenishmentColumnLabels.updatedBy },
      }),
      columnHelper.accessor("updatedAt", {
        header: RevolvingFundReplenishmentColumnLabels.updatedAt,
        size: RevolvingFundReplenishmentOverviewColumnWidths.updatedAt,
        meta: { label: RevolvingFundReplenishmentColumnLabels.updatedAt },
      }),
      columnHelper.accessor("status", {
        header: RevolvingFundReplenishmentColumnLabels.status,
        size: RevolvingFundReplenishmentOverviewColumnWidths.status,
        meta: { className: "text-center", label: RevolvingFundReplenishmentColumnLabels.status },
      }),
      columnHelper.display({
        id: "actions",
        header: RevolvingFundReplenishmentColumnLabels.actions,
        size: RevolvingFundReplenishmentOverviewColumnWidths.actions,
        meta: { className: "text-center", label: RevolvingFundReplenishmentColumnLabels.actions },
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
      const matchesStatus = statusFilter === RevolvingFundReplenishmentAllStatusFilter || record.status === statusFilter;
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
      columnOrder: RevolvingFundReplenishmentDefaultColumnOrder,
      columnVisibility: RevolvingFundReplenishmentDefaultColumnVisibility,
      sorting: RevolvingFundReplenishmentDefaultSorting,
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
        isActive: statusFilter === RevolvingFundReplenishmentAllStatusFilter,
        onClick: () => setStatusFilter(RevolvingFundReplenishmentAllStatusFilter),
      },
      ...RevolvingFundReplenishmentRecordStatuses.map((status) => {
        const count = records.filter((item) => item.status === status).length;
        const tone =
          status === RevolvingFundReplenishmentStatuses.Approved
            ? ("emerald" as const)
            : status === RevolvingFundReplenishmentStatuses.ForApproval
              ? ("amber" as const)
              : status === RevolvingFundReplenishmentStatuses.Draft
                ? ("blue" as const)
                : status === RevolvingFundReplenishmentStatuses.Disapproved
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

  const onUpdateStatus = (record: RevolvingFundReplenishmentRecord, status: RevolvingFundReplenishmentStatus, reason?: string) => {
    updateStatusMutation.mutate({ id: record.id, status, reason });
  };

  const onDeleteRecord = (record: RevolvingFundReplenishmentRecord) => {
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
