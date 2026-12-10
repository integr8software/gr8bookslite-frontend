"use client";

import { useMemo, useState } from "react";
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
import { CheckCircle2, Clock3, FileSpreadsheet, PackageCheck, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import {
  BeginningBalanceUploaderAllStatusFilter,
  BeginningBalanceUploaderDefaultOverviewColumnVisibility,
  BeginningBalanceUploaderOverviewColumnWidths,
  BeginningBalanceUploaderStatuses,
} from "@gr8books/frontend/products/books/constants/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderConstants";
import { getBeginningBalanceUploaderTotals } from "@gr8books/frontend/products/books/data/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderData";
import {
  deleteBeginningBalanceUploaderApi,
  fetchBeginningBalanceUploaderList,
  updateBeginningBalanceUploaderStatusApi,
} from "@gr8books/frontend/products/books/services/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderApi";
import { BeginningBalanceUploaderQueryKeys } from "@gr8books/frontend/products/books/services/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderQueryKeys";
import type {
  BeginningBalanceUploaderRecord,
  BeginningBalanceUploaderStatistics,
  BeginningBalanceUploaderStatus,
} from "@gr8books/frontend/products/books/types/other-transactions/beginning-balance-uploader/BeginningBalanceUploaderTypes";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import type { ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const columnHelper = createColumnHelper<BeginningBalanceUploaderRecord>();

export function useBeginningBalanceUploaderOverviewPage() {
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>(BeginningBalanceUploaderAllStatusFilter);
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRange] = useState<AmountRangeValue>({ from: "", to: "" });
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const [sorting, setSorting] = useState<SortingState>([{ id: "documentDate", desc: true }]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    () => BeginningBalanceUploaderDefaultOverviewColumnVisibility,
  );
  const [pendingDeleteRecord, setPendingDeleteRecord] =
    useState<BeginningBalanceUploaderRecord | null>(null);
  const [pendingStatusAction, setPendingStatusAction] = useState<{
    record: BeginningBalanceUploaderRecord;
    status: BeginningBalanceUploaderStatus;
  } | null>(null);

  const amountFrom = parseAmount(amountRange.from);
  const amountTo = parseAmount(amountRange.to);

  // Query all records to calculate accurate statistics across all statuses
  const allRecordsQuery = useQuery({
    queryKey: BeginningBalanceUploaderQueryKeys.all,
    queryFn: () => fetchBeginningBalanceUploaderList({}),
  });

  const allRecords = useMemo(() => allRecordsQuery.data ?? [], [allRecordsQuery.data]);

  const statistics = useMemo<BeginningBalanceUploaderStatistics>(() => {
    return {
      totalCount: allRecords.length,
      postedCount: allRecords.filter((r) => r.status === BeginningBalanceUploaderStatuses.Posted).length,
      forApprovalCount: allRecords.filter((r) => r.status === BeginningBalanceUploaderStatuses.ForApproval).length,
      draftCount: allRecords.filter((r) => r.status === BeginningBalanceUploaderStatuses.Draft).length,
      disapprovedCount: allRecords.filter((r) => r.status === BeginningBalanceUploaderStatuses.Disapproved).length,
      cancelledCount: allRecords.filter((r) => r.status === BeginningBalanceUploaderStatuses.Cancelled).length,
    };
  }, [allRecords]);

  const recordsQuery = useQuery({
    queryKey: BeginningBalanceUploaderQueryKeys.list({
      query,
      statusFilter,
      startDate: dateRange.from || undefined,
      endDate: dateRange.to || undefined,
    }),
    queryFn: () =>
      fetchBeginningBalanceUploaderList({
        query,
        statusFilter,
        startDate: dateRange.from || undefined,
        endDate: dateRange.to || undefined,
      }),
  });

  const rawRecords = useMemo(() => recordsQuery.data ?? [], [recordsQuery.data]);

  // Filter amounts locally
  const records = useMemo(() => {
    return rawRecords.filter((record) => {
      const totals = getBeginningBalanceUploaderTotals(record.rows);
      if (amountFrom !== null && totals.debit < amountFrom) return false;
      if (amountTo !== null && totals.debit > amountTo) return false;
      return true;
    });
  }, [amountFrom, amountTo, rawRecords]);

  const columns = useMemo(
    () => [
      columnHelper.accessor("transactionNumber", {
        header: "Transaction No.",
        size: BeginningBalanceUploaderOverviewColumnWidths.transactionNumber,
        meta: { className: "w-[12rem] font-semibold text-skyblue" },
      }),
      columnHelper.accessor("documentDate", {
        header: "BB Date",
        size: BeginningBalanceUploaderOverviewColumnWidths.documentDate,
        meta: { className: "w-[11rem]" },
      }),
      columnHelper.accessor("remarks", {
        header: "Remarks",
        size: BeginningBalanceUploaderOverviewColumnWidths.remarks,
        meta: { className: "w-[18rem]" },
      }),
      columnHelper.accessor((row) => getBeginningBalanceUploaderTotals(row.rows).debit, {
        id: "amount",
        header: "Amount",
        size: BeginningBalanceUploaderOverviewColumnWidths.amount,
        meta: { className: "w-[11rem] text-right font-semibold tabular-nums" },
      }),
      columnHelper.accessor("currencyType", {
        header: "Currency",
        size: BeginningBalanceUploaderOverviewColumnWidths.currencyType,
        meta: { className: "w-[8rem]" },
      }),
      columnHelper.accessor("status", {
        header: "Status",
        size: BeginningBalanceUploaderOverviewColumnWidths.status,
        meta: { className: "w-[10rem]" },
      }),
      columnHelper.display({
        id: "actions",
        header: "Actions",
        size: BeginningBalanceUploaderOverviewColumnWidths.actions,
        meta: { className: "w-[9rem] text-center" },
      }),
    ],
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: records,
    columns,
    state: { pagination, sorting, columnVisibility },
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    onColumnVisibilityChange: setColumnVisibility,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const statisticCards = useMemo<ModuleStatisticCardItem[]>(() => {
    const totalCount = statistics.totalCount;

    return [
      {
        label: "Total Transactions",
        value: totalCount,
        summary: "All time",
        icon: FileSpreadsheet,
        iconClassName: "bg-skyblue/20 text-skyblue",
        isActive: statusFilter === BeginningBalanceUploaderAllStatusFilter,
        onClick: () => setStatusFilter(BeginningBalanceUploaderAllStatusFilter),
      },
      {
        label: "Posted",
        value: statistics.postedCount,
        summary: formatPercentage(statistics.postedCount, totalCount),
        icon: PackageCheck,
        iconClassName: "bg-skyblue/20 text-darknavy",
        isActive: statusFilter === BeginningBalanceUploaderStatuses.Posted,
        onClick: () => setStatusFilter(BeginningBalanceUploaderStatuses.Posted),
      },
      {
        label: "For Approval",
        value: statistics.forApprovalCount,
        summary: formatPercentage(statistics.forApprovalCount, totalCount),
        icon: CheckCircle2,
        iconClassName: "bg-emerald-50 text-emerald-700",
        isActive: statusFilter === BeginningBalanceUploaderStatuses.ForApproval,
        onClick: () => setStatusFilter(BeginningBalanceUploaderStatuses.ForApproval),
      },
      {
        label: "Draft",
        value: statistics.draftCount,
        summary: formatPercentage(statistics.draftCount, totalCount),
        icon: Clock3,
        iconClassName: "bg-offwhite text-darknavy",
        isActive: statusFilter === BeginningBalanceUploaderStatuses.Draft,
        onClick: () => setStatusFilter(BeginningBalanceUploaderStatuses.Draft),
      },
      {
        label: "Disapproved",
        value: statistics.disapprovedCount,
        summary: formatPercentage(statistics.disapprovedCount, totalCount),
        icon: XCircle,
        iconClassName: "bg-coralpink/15 text-coralpink",
        isActive: statusFilter === BeginningBalanceUploaderStatuses.Disapproved,
        onClick: () => setStatusFilter(BeginningBalanceUploaderStatuses.Disapproved),
      },
      {
        label: "Cancelled",
        value: statistics.cancelledCount,
        summary: formatPercentage(statistics.cancelledCount, totalCount),
        icon: XCircle,
        iconClassName: "bg-slate-100 text-slate-700",
        isActive: statusFilter === BeginningBalanceUploaderStatuses.Cancelled,
        onClick: () => setStatusFilter(BeginningBalanceUploaderStatuses.Cancelled),
      },
    ];
  }, [statistics, statusFilter]);

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteBeginningBalanceUploaderApi(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: BeginningBalanceUploaderQueryKeys.all });
      toast.success("Beginning Balance Uploader Deleted.");
      setPendingDeleteRecord(null);
    },
    onError: (caughtError: unknown) => {
      toast.error(getApiErrorMessage(caughtError, "Could not delete Beginning Balance Uploader."));
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: BeginningBalanceUploaderStatus }) =>
      updateBeginningBalanceUploaderStatusApi(id, status),
    onSuccess: (_, { status }) => {
      void queryClient.invalidateQueries({ queryKey: BeginningBalanceUploaderQueryKeys.all });
      toast.success(`Beginning Balance Uploader ${status === "Posted" ? "Posted" : status}.`);
      setPendingStatusAction(null);
    },
    onError: (caughtError: unknown) => {
      toast.error(getApiErrorMessage(caughtError, "Could not update status."));
    },
  });

  function handleRefresh() {
    void queryClient.invalidateQueries({ queryKey: BeginningBalanceUploaderQueryKeys.all });
  }

  function handleUpdateStatus(
    record: BeginningBalanceUploaderRecord,
    status: BeginningBalanceUploaderStatus,
  ) {
    setPendingStatusAction({ record, status });
  }

  function handleConfirmDelete() {
    if (!pendingDeleteRecord) return;
    deleteMutation.mutate(pendingDeleteRecord.id);
  }

  function handleConfirmStatusAction() {
    if (!pendingStatusAction) return;
    updateStatusMutation.mutate({
      id: pendingStatusAction.record.id,
      status: pendingStatusAction.status,
    });
  }

  return {
    amountRange,
    columnVisibility,
    dateRange,
    handleConfirmDelete,
    handleConfirmStatusAction,
    handleRefresh,
    handleUpdateStatus,
    isLoading: recordsQuery.isLoading || allRecordsQuery.isLoading,
    isMutating: deleteMutation.isPending || updateStatusMutation.isPending,
    isRefreshing: recordsQuery.isFetching || allRecordsQuery.isFetching,
    lastSyncedAt: recordsQuery.dataUpdatedAt,
    pendingDeleteRecord,
    pendingStatusAction,
    query,
    records,
    setAmountRange,
    setColumnVisibility,
    setDateRange,
    setPendingDeleteRecord,
    setPendingStatusAction,
    setQuery,
    setStatusFilter,
    statisticCards,
    statistics,
    statusFilter,
    table,
  };
}

function formatPercentage(value: number, total: number) {
  if (total === 0) {
    return "0.00% of total";
  }

  return `${((value / total) * 100).toFixed(2)}% of total`;
}
