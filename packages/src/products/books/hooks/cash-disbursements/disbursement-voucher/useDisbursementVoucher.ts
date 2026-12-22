"use client";

import { invalidateUsedBankCheckNumbers } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { RequestForPaymentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";
import { useCallback, useDeferredValue, useMemo, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
} from "@tanstack/react-table";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { ReceiptText } from "lucide-react";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  DisbursementVoucherDefaultColumnOrder,
  DisbursementVoucherDefaultColumnVisibility,
  DisbursementVoucherDefaultSorting,
  DisbursementVoucherAllStatusFilter,
  DisbursementVoucherRecordStatuses,
  DisbursementVoucherStatusFilters,
  DisbursementVoucherStatuses,
  DisbursementVoucherTableColumns,
  DisbursementVoucherTablePreferencesModuleKey,
  DisbursementVoucherTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { getModuleStatusMetricIcon, getModuleStatusMetricIconClassName } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleStatusBadge";
import type { ModuleStatisticCardItem } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleStatisticCards";
import { formatPartOfTotalPercentage } from "@gr8books/frontend/shared/utils/percentage.util";
import {
  getDisbursementVoucherDisplayAmount,
  getDisbursementVoucherDisplayStatus,
  sanitizeDisbursementVoucherRecord,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import { normalizeLowercaseWhitespace } from "@gr8books/frontend/shared/utils/string.util";
import type {
  DisbursementVoucherPreviewRow,
  DisbursementVoucherRecord,
  DisbursementVoucherStatus,
  DisbursementVoucherTableColumnKey,
  DisbursementVoucherStoreState,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { DisbursementVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/disbursement-voucher/DisbursementVoucherQueryKeys";
import {
  deleteDisbursementVoucherApi,
  fetchDisbursementVoucherList,
  updateDisbursementVoucherStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursements/disbursement-voucher/DisbursementVoucherApi";

export function useDisbursementVoucherStore<TSelected = DisbursementVoucherStoreState>(
  selector?: (state: DisbursementVoucherStoreState) => TSelected,
) {
  const queryClient = useQueryClient();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const vouchersQuery = useQuery({
    queryKey: DisbursementVoucherQueryKeys.records(activeCompanyId, activeBranchId),
    queryFn: async () => {
      const response = await fetchDisbursementVoucherList({
        branchUnitId: activeBranchId ?? undefined,
        limit: 500,
      });
      return response.data;
    },
    enabled: activeCompanyId !== null,
  });
  const refreshRecords = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: DisbursementVoucherQueryKeys.all,
    });
    // Voucher status changes close or reopen the Requests for Payment they pay.
    void queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });
    void invalidateUsedBankCheckNumbers(queryClient);
  }, [queryClient]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status, reason }: { id: string; status: DisbursementVoucherStatus; reason?: string }) =>
      updateDisbursementVoucherStatusApi(id, status, reason),
    onSuccess: (updated) => {
      queryClient.setQueryData<DisbursementVoucherRecord[]>(
        DisbursementVoucherQueryKeys.records(activeCompanyId, activeBranchId),
        (current = []) => current.map((voucher) => (voucher.id === updated.id ? updated : voucher)),
      );
      refreshRecords();
      toast.success("Disbursement Voucher status updated.");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not update Disbursement Voucher status. Please try again."));
    },
  });

  const deleteVoucherMutation = useMutation({
    mutationFn: async (voucherId: string) => {
      await deleteDisbursementVoucherApi(voucherId);
      return voucherId;
    },
    onSuccess: (voucherId) => {
      queryClient.setQueryData<DisbursementVoucherRecord[]>(
        DisbursementVoucherQueryKeys.records(activeCompanyId, activeBranchId),
        (current = []) => current.filter((voucher) => voucher.id !== voucherId),
      );
      refreshRecords();
      toast.success("Disbursement Voucher draft deleted.");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not delete Disbursement Voucher. Please try again."));
    },
  });

  const vouchers = useMemo(() => (vouchersQuery.data ?? []).map(sanitizeDisbursementVoucherRecord), [vouchersQuery.data]);
  const previewRows = useMemo<DisbursementVoucherPreviewRow[]>(
    () =>
      vouchers.map((voucher) => ({
        transaction: {
          id: voucher.id,
          transactionNo: voucher.voucherNo,
          payee: voucher.partyName,
          purpose: voucher.remarks || "",
          department: voucher.costCenter || "",
          projectName: voucher.projectName,
          requestedBy: voucher.preparedBy || "",
          transactionDate: voucher.voucherDate,
          paymentDueDate: voucher.paymentDueDate || voucher.voucherDate,
          amount: getDisbursementVoucherDisplayAmount(voucher, voucher.amount),
          currency: voucher.currency,
          exchangeRate: voucher.exchangeRate ?? "1.00",
          paymentMethod: voucher.paymentMethod,
          disbursementType: voucher.disbursementType || "Vendor Payment",
          status: voucher.status,
          costCenter: voucher.costCenter || "",
          accountingEntries: voucher.lineEntries,
          createdBy: voucher.createdBy,
          createdAt: voucher.createdAt,
          updatedBy: voucher.updatedBy,
          updatedAt: voucher.updatedAt,
        },
        voucher,
      })),
    [vouchers],
  );

  const state = useMemo<DisbursementVoucherStoreState>(
    () => ({
      previewRows,
      transactions: previewRows.map((row) => row.transaction),
      vouchers,
      addTransaction: () => undefined,
      updateTransaction: (transaction, reason) =>
        updateStatusMutation.mutate({ id: transaction.id, status: transaction.status, reason }),
      addVoucher: () => refreshRecords(),
      updateVoucher: (voucher, reason) =>
        updateStatusMutation.mutate({ id: voucher.id, status: voucher.status, reason }),
      deleteVoucher: (voucherId) => deleteVoucherMutation.mutate(voucherId),
      isLoading: vouchersQuery.isLoading,
      lastSyncedAt: vouchersQuery.dataUpdatedAt,
      refreshRecords,
      isMutating: updateStatusMutation.isPending || deleteVoucherMutation.isPending,
    }),
    [
      deleteVoucherMutation,
      previewRows,
      refreshRecords,
      updateStatusMutation,
      vouchers,
      vouchersQuery.dataUpdatedAt,
      vouchersQuery.isLoading,
    ],
  );

  return selector ? selector(state) : (state as TSelected);
}

export function useDisbursementVoucherPreviewTable(previewRows: DisbursementVoucherPreviewRow[]) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 10,
  });
  const [query, setQueryState] = useState("");
  const [dateRange, setDateRangeState] = useState<DateRangeValue>({
    from: "",
    to: "",
  });
  const [amountRange, setAmountRangeState] = useState<AmountRangeValue>({
    from: "",
    to: "",
  });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: DisbursementVoucherDefaultColumnOrder,
    defaultColumnVisibility: DisbursementVoucherDefaultColumnVisibility,
    defaultSorting: DisbursementVoucherDefaultSorting,
    moduleKey: DisbursementVoucherTablePreferencesModuleKey,
    storageKey: DisbursementVoucherTablePreferencesStorageKey,
  });
  const [statusFilter, setStatusFilterState] =
    useState<(typeof DisbursementVoucherStatusFilters)[number]>(DisbursementVoucherAllStatusFilter);
  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = normalizeLowercaseWhitespace(deferredQuery);
  const filteredRows = useMemo(
    () =>
      previewRows.filter((row) => {
        const searchable = [
          row.transaction.transactionNo,
          row.voucher?.voucherNo,
          row.voucher?.partyCode,
          row.voucher?.partyName,
          row.transaction.payee,
          row.transaction.department,
          row.transaction.purpose,
          row.voucher?.remarks,
          row.voucher?.currency ?? row.transaction.currency,
          row.voucher?.exchangeRate ?? row.transaction.exchangeRate,
        ]
          .filter(Boolean)
          .join(" ");
        const rowStatus = getDisbursementVoucherDisplayStatus(row.voucher?.status ?? row.transaction.status);
        const rowDate = row.voucher?.voucherDate ?? row.transaction.transactionDate;
        const rowAmount = getDisbursementVoucherDisplayAmount(row.voucher, row.transaction.amount);

        return (
          normalizeLowercaseWhitespace(searchable).includes(normalizedQuery) &&
          (statusFilter === DisbursementVoucherAllStatusFilter || rowStatus === statusFilter) &&
          isDateInRange(rowDate, dateRange) &&
          isAmountInRange(rowAmount, amountRange)
        );
      }),
    [amountRange, dateRange, normalizedQuery, previewRows, statusFilter],
  );
  const columns = useMemo<ColumnDef<DisbursementVoucherPreviewRow>[]>(
    () =>
      DisbursementVoucherTableColumns.map((column) => {
        if (!("key" in column)) {
          return {
            id: "actions",
            header: column.label,
            enableHiding: false,
            enableSorting: false,
            size: column.size,
            meta: { className: column.className, label: column.label },
          };
        }

        return createDisbursementVoucherColumn(column.key, column.label, column.className, column.size);
      }),
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
  const table = useReactTable({
    data: filteredRows,
    columns,
    initialState: {
      columnOrder: DisbursementVoucherDefaultColumnOrder,
      columnVisibility: DisbursementVoucherDefaultColumnVisibility,
      sorting: DisbursementVoucherDefaultSorting,
    },
    state: {
      columnOrder,
      columnVisibility,
      pagination,
      sorting,
    },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  function setQuery(value: string) {
    setQueryState(value);
    table.setPageIndex(0);
  }

  const setStatusFilter = useCallback(
    (value: (typeof DisbursementVoucherStatusFilters)[number]) => {
      setStatusFilterState(value);
      table.setPageIndex(0);
    },
    [table],
  );

  function setDateRange(value: DateRangeValue) {
    setDateRangeState(value);
    table.setPageIndex(0);
  }

  function setAmountRange(value: AmountRangeValue) {
    setAmountRangeState(value);
    table.setPageIndex(0);
  }

  function resetFilters() {
    setQueryState("");
    setDateRangeState({ from: "", to: "" });
    setAmountRangeState({ from: "", to: "" });
    setStatusFilterState(DisbursementVoucherAllStatusFilter);
    table.setPageIndex(0);
  }

  const statisticCards = useMemo<ModuleStatisticCardItem[]>(() => {
    const statusCounts = Object.fromEntries(
      Object.values(DisbursementVoucherStatuses).map((status) => [
        status,
        previewRows.filter((row) => getDisbursementVoucherDisplayStatus(row.voucher?.status ?? row.transaction.status) === status).length,
      ]),
    ) as Record<DisbursementVoucherStatus, number>;

    return [
      {
        label: "Total Entries",
        value: previewRows.length,
        summary: "All time",
        icon: ReceiptText,
        tone: "violet",
        isActive: statusFilter === DisbursementVoucherAllStatusFilter,
        onClick: () => setStatusFilter(DisbursementVoucherAllStatusFilter),
      },
      ...DisbursementVoucherRecordStatuses.map((status) => {
        const tone =
          status === DisbursementVoucherStatuses.Posted
            ? ("emerald" as const)
            : status === DisbursementVoucherStatuses.ForApproval
              ? ("amber" as const)
              : status === DisbursementVoucherStatuses.Draft
                ? ("blue" as const)
                : status === DisbursementVoucherStatuses.Disapproved
                  ? ("red" as const)
                  : ("slate" as const);

        return {
          label: status,
          value: statusCounts[status] ?? 0,
          summary: formatPartOfTotalPercentage(statusCounts[status] ?? 0, previewRows.length),
          icon: getModuleStatusMetricIcon(status),
          iconClassName: getModuleStatusMetricIconClassName(status),
          tone,
          isActive: statusFilter === status,
          onClick: () => setStatusFilter(status),
        };
      }),
    ];
  }, [previewRows, setStatusFilter, statusFilter]);

  return {
    amountRange,
    dateRange,
    query,
    resetFilters,
    setAmountRange,
    setDateRange,
    setQuery,
    setStatusFilter,
    statisticCards,
    statusFilter,
    statusOptions: DisbursementVoucherStatusFilters,
    table,
  };
}

function isAmountInRange(value: number, range: AmountRangeValue) {
  const fromAmount = range.from.trim() ? parseMoneyNumberInput(range.from) : 0;
  const toAmount = range.to.trim() ? parseMoneyNumberInput(range.to) : Number.MAX_SAFE_INTEGER;

  return value >= fromAmount && value <= toAmount;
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

function createDisbursementVoucherColumn(
  key: DisbursementVoucherTableColumnKey,
  header: string,
  className: string,
  size: number,
): ColumnDef<DisbursementVoucherPreviewRow> {
  return {
    id: key,
    accessorFn: (row) => getDisbursementVoucherColumnValue(row, key),
    header,
    size,
    sortingFn:
      key === "documentDate" || key === "createdAt" || key === "updatedAt"
        ? "datetime"
        : key === "amount"
          ? "basic"
          : "alphanumeric",
    meta: { className, label: header },
  };
}

function getDisbursementVoucherColumnValue(row: DisbursementVoucherPreviewRow, key: DisbursementVoucherTableColumnKey) {
  switch (key) {
    case "voucherNo":
      return row.voucher?.voucherNo ?? row.transaction.transactionNo;
    case "documentDate":
      return row.voucher?.voucherDate ?? row.transaction.transactionDate;
    case "partyName":
      return row.voucher?.partyName || row.transaction.payee;
    case "partyCode":
      return row.voucher?.partyCode || "";
    case "paymentType":
      return getDisbursementVoucherPaymentType(row);
    case "remarks":
      return row.voucher?.remarks ?? row.transaction.purpose;
    case "currency":
      return row.voucher?.currency ?? row.transaction.currency;
    case "exchangeRate":
      return row.voucher?.exchangeRate ?? row.transaction.exchangeRate ?? "";
    case "amount":
      return getDisbursementVoucherDisplayAmount(row.voucher, row.transaction.amount);
    case "status":
      return getDisbursementVoucherDisplayStatus(row.voucher?.status ?? row.transaction.status);
    case "createdBy":
      return row.voucher?.createdBy ?? row.transaction.createdBy ?? "";
    case "createdAt":
      return row.voucher?.createdAt ?? row.transaction.createdAt ?? "";
    case "updatedBy":
      return row.voucher?.updatedBy ?? row.transaction.updatedBy ?? "";
    case "updatedAt":
      return row.voucher?.updatedAt ?? row.transaction.updatedAt ?? "";
    default:
      return "";
  }
}

function getDisbursementVoucherPaymentType(row: DisbursementVoucherPreviewRow) {
  return row.voucher?.disbursementType || row.transaction.disbursementType || row.voucher?.paymentMethod || row.transaction.paymentMethod;
}
