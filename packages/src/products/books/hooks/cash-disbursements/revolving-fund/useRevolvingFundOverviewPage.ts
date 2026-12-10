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
import {
  RevolvingFundAllStatusFilter,
  RevolvingFundColumnLabels,
  RevolvingFundDefaultColumnOrder,
  RevolvingFundDefaultColumnVisibility,
  RevolvingFundDefaultSorting,
  RevolvingFundTablePreferencesModuleKey,
  RevolvingFundTablePreferencesStorageKey,
  RevolvingFundRecordStatuses,
  RevolvingFundStatuses,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { RevolvingFundQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund/RevolvingFundQueryKeys";
import type {
  RevolvingFundRecord,
  RevolvingFundStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  getModuleStatusMetricIcon,
  getModuleStatusMetricIconClassName,
} from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import type { ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatPartOfTotalPercentage } from "@gr8books/frontend/shared/utils/percentage.util";
import { TransactionOverviewColumnWidths } from "@gr8books/frontend/shared/constants/module/TransactionOverviewConstants";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";
import { normalizeLowercaseWhitespace } from "@gr8books/frontend/shared/utils/string.util";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import {
  deleteRevolvingFundApi,
  fetchRevolvingFundList,
  updateRevolvingFundStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund/RevolvingFundApi";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const columnHelper = createColumnHelper<RevolvingFundRecord>();

export function useRevolvingFundOverviewPage() {
  const queryClient = useQueryClient();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const hasApprovalSetup = useHasActiveApprovalWorkflow("RF");

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [statusFilter, setStatusFilter] = useState<string>(RevolvingFundAllStatusFilter);
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRange] = useState<AmountRangeValue>({ from: "", to: "" });
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: RevolvingFundDefaultColumnOrder,
    defaultColumnVisibility: RevolvingFundDefaultColumnVisibility,
    defaultSorting: RevolvingFundDefaultSorting,
    moduleKey: RevolvingFundTablePreferencesModuleKey,
    storageKey: RevolvingFundTablePreferencesStorageKey,
  });

  const fundQuery = useQuery({
    queryKey: RevolvingFundQueryKeys.records(activeCompanyId, activeBranchId),
    queryFn: async () => {
      try {
        const res = await fetchRevolvingFundList({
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

  const records = useMemo(() => fundQuery.data ?? [], [fundQuery.data]);

  const refreshRecords = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: RevolvingFundQueryKeys.all });
  }, [queryClient]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, reason }: { id: string; status: RevolvingFundStatus; reason?: string }) => {
      return await updateRevolvingFundStatusApi(id, status, reason);
    },
    onSuccess: (updatedRecord, { status }) => {
      queryClient.invalidateQueries({ queryKey: RevolvingFundQueryKeys.all });
      toast.success(`Revolving Fund marked as ${updatedRecord?.status ?? status}.`);
    },
    onError: (error: unknown) => {
      const serverMessage =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { data?: { message?: string } } }).response?.data?.message === "string"
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(serverMessage ?? (getApiErrorMessage(error, "Could not update the Revolving Fund status.")));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await deleteRevolvingFundApi(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: RevolvingFundQueryKeys.all });
      toast.success("Revolving Fund deleted successfully.");
    },
    onError: (caughtError: unknown) => {
      toast.error(getApiErrorMessage(caughtError, "Could not delete Revolving Fund."));
    },
  });

  const columns = useMemo(
    () => [
      columnHelper.accessor("transactionNo", {
        header: RevolvingFundColumnLabels.transactionNo,
        size: TransactionOverviewColumnWidths.transactionNumber,
        meta: { label: RevolvingFundColumnLabels.transactionNo },
      }),
      columnHelper.accessor("documentDate", {
        header: RevolvingFundColumnLabels.documentDate,
        size: TransactionOverviewColumnWidths.documentDate,
        meta: { label: RevolvingFundColumnLabels.documentDate },
      }),
      columnHelper.accessor("partyName", {
        header: RevolvingFundColumnLabels.partyName,
        size: TransactionOverviewColumnWidths.partyName,
        meta: { label: RevolvingFundColumnLabels.partyName },
      }),
      columnHelper.accessor("accountCode", {
        header: RevolvingFundColumnLabels.accountCode,
        size: TransactionOverviewColumnWidths.accountCode,
        meta: { label: RevolvingFundColumnLabels.accountCode },
      }),
      columnHelper.accessor("accountTitle", {
        header: RevolvingFundColumnLabels.accountTitle,
        size: TransactionOverviewColumnWidths.accountTitle,
        meta: { label: RevolvingFundColumnLabels.accountTitle },
      }),
      columnHelper.accessor((record) => record.currency ?? record.formValues?.currency ?? "PHP", {
        id: "currency",
        header: RevolvingFundColumnLabels.currency,
        size: TransactionOverviewColumnWidths.currency,
        meta: { label: RevolvingFundColumnLabels.currency },
      }),
      columnHelper.accessor((record) => record.exchangeRate ?? record.formValues?.exchangeRate ?? "1.00", {
        id: "exchangeRate",
        header: RevolvingFundColumnLabels.exchangeRate,
        size: TransactionOverviewColumnWidths.exchangeRate,
        meta: { label: RevolvingFundColumnLabels.exchangeRate },
      }),
      columnHelper.accessor("amount", {
        header: RevolvingFundColumnLabels.amount,
        size: TransactionOverviewColumnWidths.amount,
        meta: { label: RevolvingFundColumnLabels.amount },
      }),
      columnHelper.accessor("remarks", {
        header: RevolvingFundColumnLabels.remarks,
        size: TransactionOverviewColumnWidths.remarks,
        meta: { label: RevolvingFundColumnLabels.remarks },
      }),
      columnHelper.accessor("createdBy", {
        header: RevolvingFundColumnLabels.createdBy,
        size: TransactionOverviewColumnWidths.auditUser,
        meta: { label: RevolvingFundColumnLabels.createdBy },
      }),
      columnHelper.accessor("createdAt", {
        header: RevolvingFundColumnLabels.createdAt,
        size: TransactionOverviewColumnWidths.auditDate,
        meta: { label: RevolvingFundColumnLabels.createdAt },
      }),
      columnHelper.accessor("updatedBy", {
        header: RevolvingFundColumnLabels.updatedBy,
        size: TransactionOverviewColumnWidths.auditUser,
        meta: { label: RevolvingFundColumnLabels.updatedBy },
      }),
      columnHelper.accessor("updatedAt", {
        header: RevolvingFundColumnLabels.updatedAt,
        size: TransactionOverviewColumnWidths.auditDate,
        meta: { label: RevolvingFundColumnLabels.updatedAt },
      }),
      columnHelper.accessor("status", {
        header: RevolvingFundColumnLabels.status,
        size: TransactionOverviewColumnWidths.status,
        meta: { className: "text-center", label: RevolvingFundColumnLabels.status },
      }),
      columnHelper.display({
        id: "actions",
        header: RevolvingFundColumnLabels.actions,
        size: TransactionOverviewColumnWidths.actions,
        meta: { className: "text-center", label: RevolvingFundColumnLabels.actions },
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
          record.currency,
          record.createdBy,
          record.updatedBy,
        ].join(" "),
      );

      const matchesQuery = !needle || searchableText.includes(needle);
      const matchesStatus = statusFilter === RevolvingFundAllStatusFilter || record.status === statusFilter;
      const matchesDate = isDateInRange(record.documentDate, dateRange);
      const matchesAmount = isAmountInRange(record.grossAmount, amountRange);

      return matchesQuery && matchesStatus && matchesDate && matchesAmount;
    });
  }, [amountRange, dateRange, deferredQuery, records, statusFilter]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
  const table = useReactTable({
    data: filteredRecords,
    columns,
    initialState: {
      columnOrder: RevolvingFundDefaultColumnOrder,
      columnVisibility: RevolvingFundDefaultColumnVisibility,
      sorting: RevolvingFundDefaultSorting,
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
        isActive: statusFilter === RevolvingFundAllStatusFilter,
        onClick: () => setStatusFilter(RevolvingFundAllStatusFilter),
      },
      ...RevolvingFundRecordStatuses.map((status) => {
        const count = records.filter((item) => item.status === status).length;
        const tone =
          status === RevolvingFundStatuses.Approved
            ? ("emerald" as const)
            : status === RevolvingFundStatuses.ForApproval
              ? ("amber" as const)
              : status === RevolvingFundStatuses.Draft
                ? ("blue" as const)
                : status === RevolvingFundStatuses.Disapproved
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

  const onUpdateStatus = (record: RevolvingFundRecord, status: RevolvingFundStatus, reason?: string) => {
    updateStatusMutation.mutate({ id: record.id, status, reason });
  };

  const onDeleteRecord = (record: RevolvingFundRecord) => {
    deleteMutation.mutate(record.id);
  };

  return {
    amountRange,
    dateRange,
    filteredRecords,
    isLoading: fundQuery.isLoading,
    hasApprovalSetup,
    isUpdatingStatus: updateStatusMutation.isPending || deleteMutation.isPending,
    lastSyncedAt: fundQuery.dataUpdatedAt,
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
