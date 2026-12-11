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
import {
  PettyCashVoucherAllStatusFilter,
  PettyCashVoucherDefaultColumnOrder,
  PettyCashVoucherDefaultColumnVisibility,
  PettyCashVoucherDefaultSorting,
  PettyCashVoucherTablePreferencesModuleKey,
  PettyCashVoucherTablePreferencesStorageKey,
  PettyCashVoucherListColumns,
  PettyCashVoucherRecordStatuses,
  PettyCashVoucherStatuses,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { PettyCashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherQueryKeys";
import type {
  PettyCashVoucherRecord,
  PettyCashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  getModuleStatusMetricIcon,
  getModuleStatusMetricIconClassName,
} from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import type { ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatPartOfTotalPercentage } from "@gr8books/frontend/shared/utils/percentage.util";
import { isAmountInRange, isDateInRange } from "@gr8books/frontend/shared/utils/range.util";
import { normalizeLowercaseWhitespace } from "@gr8books/frontend/shared/utils/string.util";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import {
  deletePettyCashVoucherApi,
  fetchPettyCashVoucherList,
  updatePettyCashVoucherStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherApi";

const columnHelper = createColumnHelper<PettyCashVoucherRecord>();

export function usePettyCashVoucherOverviewPage() {
  const queryClient = useQueryClient();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const hasApprovalSetup = useHasActiveApprovalWorkflow("PCV");

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [statusFilter, setStatusFilter] = useState<string>(PettyCashVoucherAllStatusFilter);
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRange] = useState<AmountRangeValue>({ from: "", to: "" });
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: PettyCashVoucherDefaultColumnOrder,
    defaultColumnVisibility: PettyCashVoucherDefaultColumnVisibility,
    defaultSorting: PettyCashVoucherDefaultSorting,
    moduleKey: PettyCashVoucherTablePreferencesModuleKey,
    storageKey: PettyCashVoucherTablePreferencesStorageKey,
  });

  const fundQuery = useQuery({
    queryKey: PettyCashVoucherQueryKeys.records(activeCompanyId, activeBranchId),
    queryFn: async () => {
      try {
        const res = await fetchPettyCashVoucherList({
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
    void queryClient.invalidateQueries({ queryKey: PettyCashVoucherQueryKeys.all });
  }, [queryClient]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, reason }: { id: string; status: PettyCashVoucherStatus; reason?: string }) => {
      return await updatePettyCashVoucherStatusApi(id, status, reason);
    },
    onSuccess: async (updatedRecord, { status }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: PettyCashVoucherQueryKeys.all }),
        queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId) }),
      ]);
      const finalStatus = updatedRecord.status ?? status;
      toast.success(`Petty Cash Voucher marked as ${finalStatus}.`);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not update the Petty Cash Voucher status."));
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await deletePettyCashVoucherApi(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PettyCashVoucherQueryKeys.all });
      toast.success("Petty Cash Voucher deleted successfully.");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not delete Petty Cash Voucher."));
    },
  });

  const columns = useMemo(
    () =>
      PettyCashVoucherListColumns.map((column) => {
        if (column.id === "actions") {
          return columnHelper.display({
            id: column.id,
            header: column.label,
            size: column.width,
            meta: { className: "text-center", label: column.label },
          });
        }

        return columnHelper.accessor(column.id, {
          header: column.label,
          size: column.width,
          meta: {
            ...(column.id === "status" ? { className: "text-center" } : {}),
            label: column.label,
          },
        });
      }),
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
      const matchesStatus = statusFilter === PettyCashVoucherAllStatusFilter || record.status === statusFilter;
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
      columnOrder: PettyCashVoucherDefaultColumnOrder,
      columnVisibility: PettyCashVoucherDefaultColumnVisibility,
      sorting: PettyCashVoucherDefaultSorting,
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
        isActive: statusFilter === PettyCashVoucherAllStatusFilter,
        onClick: () => setStatusFilter(PettyCashVoucherAllStatusFilter),
      },
      ...PettyCashVoucherRecordStatuses.map((status) => {
        const count = records.filter((item) => item.status === status).length;
        const tone =
          status === PettyCashVoucherStatuses.Approved
            ? ("emerald" as const)
            : status === PettyCashVoucherStatuses.ForApproval
              ? ("amber" as const)
              : status === PettyCashVoucherStatuses.Draft
                ? ("blue" as const)
                : status === PettyCashVoucherStatuses.Disapproved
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

  const onUpdateStatus = (record: PettyCashVoucherRecord, status: PettyCashVoucherStatus, reason?: string) => {
    updateStatusMutation.mutate({ id: record.id, status, reason });
  };

  const onDeleteRecord = (record: PettyCashVoucherRecord) => {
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
