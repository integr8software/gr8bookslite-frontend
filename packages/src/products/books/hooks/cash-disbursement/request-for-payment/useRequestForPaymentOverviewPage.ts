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
} from "@tanstack/react-table";
import { ReceiptText } from "lucide-react";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import {
  RequestForPaymentColumnLabels,
  RequestForPaymentDefaultColumnOrder,
  RequestForPaymentDefaultColumnVisibility,
  RequestForPaymentDefaultSorting,
  RequestForPaymentRecordStatuses,
  RequestForPaymentStatuses,
  RequestForPaymentTablePreferencesModuleKey,
  RequestForPaymentTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import {
  deleteRequestForPaymentApi,
  fetchRequestForPaymentList,
  RequestForPaymentQueryKeys,
  updateRequestForPaymentStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursement/request-for-payment/RequestForPaymentService";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import type {
  RequestForPaymentRecord,
  RequestForPaymentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { getModuleStatusMetricIcon, getModuleStatusMetricIconClassName } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import type { ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatPartOfTotalPercentage } from "@gr8books/frontend/shared/utils/percentage.util";
import { TransactionOverviewColumnWidths } from "@gr8books/frontend/shared/constants/module/TransactionOverviewConstants";

const columnHelper = createColumnHelper<RequestForPaymentRecord>();

export function useRequestForPaymentOverviewPage() {
  const queryClient = useQueryClient();
  const hasApprovalSetup = useHasActiveApprovalWorkflow("RFP");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [amountRange, setAmountRange] = useState<AmountRangeValue>({ from: "", to: "" });
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: RequestForPaymentDefaultColumnOrder,
    defaultColumnVisibility: RequestForPaymentDefaultColumnVisibility,
    defaultSorting: RequestForPaymentDefaultSorting,
    moduleKey: RequestForPaymentTablePreferencesModuleKey,
    storageKey: RequestForPaymentTablePreferencesStorageKey,
  });
  const [lastSyncedAt, setLastSyncedAt] = useState(() => Date.now());

  const recordsQuery = useQuery({
    queryKey: RequestForPaymentQueryKeys.list({ query, statusFilter, dateRange, amountRange }),
    queryFn: async () => {
      const response = await fetchRequestForPaymentList({
        search: query || undefined,
        status: statusFilter === "All" ? undefined : statusFilter.toUpperCase().replace(" ", "_"),
        startDate: dateRange.from || undefined,
        endDate: dateRange.to || undefined,
        amountFrom: amountRange.from || undefined,
        amountTo: amountRange.to || undefined,
      });
      setLastSyncedAt(Date.now());
      return response;
    },
  });
  const records = useMemo(() => recordsQuery.data?.data ?? [], [recordsQuery.data?.data]);

  const statusMutation = useMutation({
    mutationFn: ({ id, status, reason }: { id: string; status: RequestForPaymentStatus; reason?: string }) =>
      updateRequestForPaymentStatusApi(id, status, reason),
    onSuccess: (updatedRecord, { status }) => {
      void queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });
      toast.success(`Request for Payment marked as ${updatedRecord?.status ?? status}.`);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not update the Request for Payment status."));
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deleteRequestForPaymentApi,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });
      toast.success("Request for Payment draft deleted.");
    },
    onError: (error: unknown) => toast.error(error instanceof Error ? error.message : "Could not delete the Request for Payment."),
  });

  const filteredRecords = useMemo(
    () =>
      records.filter((record) => {
        const needle = query.trim().toLowerCase();
        return (
          (!needle ||
            [
              record.transactionNo,
              record.partyCode,
              record.partyName,
              record.paymentTypeName,
              record.responsibilityCenterName,
              record.remarks,
            ]
              .join(" ")
              .toLowerCase()
              .includes(needle)) &&
          (statusFilter === "All" || record.status === statusFilter) &&
          (!dateRange.from || record.documentDate >= dateRange.from) &&
          (!dateRange.to || record.documentDate <= dateRange.to) &&
          (!amountRange.from || record.amount >= Number(amountRange.from)) &&
          (!amountRange.to || record.amount <= Number(amountRange.to))
        );
      }),
    [amountRange, dateRange, query, records, statusFilter],
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor("transactionNo", {
        header: RequestForPaymentColumnLabels.transactionNo,
        size: 160,
        meta: { label: RequestForPaymentColumnLabels.transactionNo },
      }),
      columnHelper.accessor("documentDate", {
        header: RequestForPaymentColumnLabels.documentDate,
        size: 130,
        meta: { label: RequestForPaymentColumnLabels.documentDate },
      }),
      columnHelper.accessor("dateNeeded", {
        header: RequestForPaymentColumnLabels.dateNeeded,
        size: 130,
        meta: { label: RequestForPaymentColumnLabels.dateNeeded },
      }),
      columnHelper.accessor("partyName", {
        header: RequestForPaymentColumnLabels.partyName,
        size: 220,
        meta: { label: RequestForPaymentColumnLabels.partyName },
      }),
      columnHelper.accessor("paymentTypeName", {
        header: RequestForPaymentColumnLabels.paymentTypeName,
        size: 140,
        meta: { label: RequestForPaymentColumnLabels.paymentTypeName },
      }),
      columnHelper.accessor((record) => record.currency ?? record.formValues?.currency ?? "PHP", {
        id: "currency",
        header: RequestForPaymentColumnLabels.currency,
        size: TransactionOverviewColumnWidths.currency,
        meta: { label: RequestForPaymentColumnLabels.currency },
      }),
      columnHelper.accessor((record) => record.formValues?.exchangeRate ?? "1.00", {
        id: "exchangeRate",
        header: RequestForPaymentColumnLabels.exchangeRate,
        size: TransactionOverviewColumnWidths.exchangeRate,
        meta: { label: RequestForPaymentColumnLabels.exchangeRate },
      }),
      columnHelper.accessor("amount", {
        header: RequestForPaymentColumnLabels.amount,
        size: 140,
        meta: { label: RequestForPaymentColumnLabels.amount },
      }),
      columnHelper.accessor("remarks", {
        header: RequestForPaymentColumnLabels.remarks,
        size: TransactionOverviewColumnWidths.remarks,
        meta: { label: RequestForPaymentColumnLabels.remarks },
      }),
      columnHelper.accessor("createdBy", {
        header: RequestForPaymentColumnLabels.createdBy,
        size: TransactionOverviewColumnWidths.auditUser,
        meta: { label: RequestForPaymentColumnLabels.createdBy },
      }),
      columnHelper.accessor("createdAt", {
        header: RequestForPaymentColumnLabels.createdAt,
        size: TransactionOverviewColumnWidths.auditDate,
        meta: { label: RequestForPaymentColumnLabels.createdAt },
      }),
      columnHelper.accessor("updatedBy", {
        header: RequestForPaymentColumnLabels.updatedBy,
        size: TransactionOverviewColumnWidths.auditUser,
        meta: { label: RequestForPaymentColumnLabels.updatedBy },
      }),
      columnHelper.accessor("updatedAt", {
        header: RequestForPaymentColumnLabels.updatedAt,
        size: TransactionOverviewColumnWidths.auditDate,
        meta: { label: RequestForPaymentColumnLabels.updatedAt },
      }),
      columnHelper.accessor("status", {
        header: RequestForPaymentColumnLabels.status,
        size: 110,
        meta: { label: RequestForPaymentColumnLabels.status },
      }),
      columnHelper.display({
        id: "actions",
        header: RequestForPaymentColumnLabels.actions,
        enableHiding: false,
        enableSorting: false,
        size: 120,
        meta: { label: RequestForPaymentColumnLabels.actions },
      }),
    ],
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns its state handlers.
  const table = useReactTable({
    data: filteredRecords,
    columns,
    // "Default" in the column menu resets to these values.
    initialState: {
      columnOrder: RequestForPaymentDefaultColumnOrder,
      columnVisibility: RequestForPaymentDefaultColumnVisibility,
      sorting: RequestForPaymentDefaultSorting,
    },
    state: {
      columnOrder,
      columnVisibility,
      pagination,
      sorting,
    },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
  });

  const statisticCards = useMemo<ModuleStatisticCardItem[]>(
    () => [
      {
        icon: ReceiptText,
        label: "Total Entries",
        value: records.length,
        summary: "All time",
        tone: "violet",
        onClick: () => setStatusFilter("All"),
        isActive: statusFilter === "All",
      },
      ...RequestForPaymentRecordStatuses.map((status) => {
        const count = records.filter((record) => record.status === status).length;
        return {
          icon: getModuleStatusMetricIcon(status),
          iconClassName: getModuleStatusMetricIconClassName(status),
          label: status,
          value: count,
          summary: formatPartOfTotalPercentage(count, records.length),
          tone: getMetricTone(status),
          onClick: () => setStatusFilter(status),
          isActive: statusFilter === status,
        };
      }),
    ],
    [records, statusFilter],
  );

  function refreshRecords() {
    void recordsQuery.refetch();
  }

  function handleUpdateStatus(record: RequestForPaymentRecord, nextStatus: RequestForPaymentStatus, reason?: string) {
    statusMutation.mutate({ id: record.id, status: nextStatus, reason });
  }

  function handleDeleteRecord(record: RequestForPaymentRecord) {
    deleteMutation.mutate(record.id);
  }

  return {
    amountRange,
    columnVisibility,
    dateRange,
    filteredCount: filteredRecords.length,
    handleDeleteRecord,
    handleUpdateStatus,
    hasApprovalSetup,
    lastSyncedAt,
    pagination,
    query,
    records,
    refreshRecords,
    setAmountRange,
    setColumnVisibility,
    setDateRange,
    setPagination,
    setQuery,
    setSorting,
    setStatusFilter,
    sorting,
    statisticCards,
    statusFilter,
    statusOptions: RequestForPaymentRecordStatuses,
    table,
    totalCount: records.length,
  };
}

function getMetricTone(status: RequestForPaymentStatus) {
  if (status === RequestForPaymentStatuses.approved) return "emerald" as const;
  if (status === RequestForPaymentStatuses.forApproval) return "amber" as const;
  if (status === RequestForPaymentStatuses.disapproved) return "red" as const;
  if (status === RequestForPaymentStatuses.cancelled) return "slate" as const;
  return "blue" as const;
}
