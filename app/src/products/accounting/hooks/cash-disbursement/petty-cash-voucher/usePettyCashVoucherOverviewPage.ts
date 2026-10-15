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
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { ReceiptText } from "lucide-react";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@/app/src/shared/utils/error.util";
import { useAppStore } from "@/app/src/platform/app-shell/hooks/app/useAppStore";
import {
  PettyCashVoucherAllStatusFilter,
  PettyCashVoucherDefaultColumnVisibility,
  PettyCashVoucherListColumns,
  PettyCashVoucherRecordStatuses,
  PettyCashVoucherStatuses,
} from "@/app/src/products/accounting/constants/cash-disbursement/petty-cash-voucher/PettyCashVoucherConstants";
import { PettyCashVoucherQueryKeys } from "@/app/src/products/accounting/services/cash-disbursement/petty-cash-voucher/PettyCashVoucherQueryKeys";
import type {
  PettyCashVoucherRecord,
  PettyCashVoucherStatus,
} from "@/app/src/products/accounting/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { AmountRangeValue } from "@/app/src/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@/app/src/shared/ui/date-range-picker/DateRangePicker";
import { getModuleStatusMetricIcon, getModuleStatusMetricIconClassName } from "@/app/src/shared/ui/modules/feedback/ModuleStatusBadge";
import type { ModuleStatisticCardItem } from "@/app/src/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatPartOfTotalPercentage } from "@/app/src/shared/utils/percentage.util";
import { isAmountInRange, isDateInRange } from "@/app/src/shared/utils/range.util";
import { normalizeLowercaseWhitespace } from "@/app/src/shared/utils/string.util";
import { useHasActiveApprovalWorkflow } from "@/app/src/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { ApprovalManagementQueryKeys } from "@/app/src/products/accounting/services/approval-management/ApprovalManagementQueryKeys";
import {
  deletePettyCashVoucherApi,
  fetchPettyCashVoucherList,
  updatePettyCashVoucherStatusApi,
} from "@/app/src/products/accounting/services/cash-disbursement/petty-cash-voucher/PettyCashVoucherApi";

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
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(() => PettyCashVoucherDefaultColumnVisibility);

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
    initialState: { columnVisibility: PettyCashVoucherDefaultColumnVisibility },
    state: { columnVisibility, pagination, sorting },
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
          status === PettyCashVoucherStatuses.Saved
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
