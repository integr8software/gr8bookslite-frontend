"use client";

import { toManilaDateTimeInputValue } from "@gr8books/frontend/shared/utils/date.util";
import { useCallback, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getCoreRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type PaginationState } from "@tanstack/react-table";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { WorkspaceAuditLogQueryKeys } from "@gr8books/frontend/platform/services/workspace/audit-logs/WorkspaceAuditLogQueryKeys";
import {
  CashAndCheckReleaseDefaultColumnOrder,
  CashAndCheckReleaseDefaultColumnVisibility,
  CashAndCheckReleaseDefaultSorting,
  CashAndCheckReleaseInitialTableState,
  CashAndCheckReleaseTableColumns,
  CashAndCheckReleaseTablePreferencesModuleKey,
  CashAndCheckReleaseTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-and-check-release/CashAndCheckReleaseConstants";
import {
  createDisbursementVoucherCheckStatusPayload,
  getDisbursementVoucherCheckSuccessMessage,
  type DisbursementVoucherCheckAction,
  type DisbursementVoucherCheckStatus,
} from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseData";
import { createCashVoucherCashStatusPayload, getCashVoucherCashSuccessMessage } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/CashVoucherCashReleaseData";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceQueryKeys";
import { CashVoucherCashReleaseQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-voucher/CashVoucherCashReleaseApi";
import { CashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-voucher/CashVoucherQueryKeys";
import { RequestForPaymentQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/request-for-payment/RequestForPaymentService";
import { FundMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/fund-maintenance/FundMaintenanceApi";
import {
  CashAndCheckReleaseQueryKeys,
  fetchAllCashAndCheckReleaseRecords,
  setCashAndCheckReleaseStatus,
} from "@gr8books/frontend/products/books/services/cash-disbursement/cash-and-check-release/CashAndCheckReleaseApi";
import { DisbursementVoucherCheckReleaseQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursement/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import {
  validateDisbursementVoucherCheckRelease,
  type DisbursementVoucherCheckReleaseFormValues,
} from "@gr8books/frontend/products/books/validations/cash-disbursement/disbursement-voucher/DisbursementVoucherCheckReleaseValidation";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import type { CashAndCheckReleaseRecordDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { isDateInRange } from "@gr8books/frontend/shared/utils/range.util";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

/** Release and clearing keep the time (decision 2026-11-28): the dialog edits a Manila date-time, defaulting to now. */
const nowInManila = () => toManilaDateTimeInputValue(new Date().toISOString());

type CheckStatusForm = DisbursementVoucherCheckReleaseFormValues & { voucherType: CashAndCheckReleaseRecordDto["voucherType"]; voucherId: string; voucherNo: string };

/** Cash and Check Release list: the cash of Posted or Closed Cash Vouchers and the checks of Posted or Closed Disbursement Vouchers of the active branch. */
export function useCashAndCheckReleaseListPage() {
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const queryKey = useMemo(() => CashAndCheckReleaseQueryKeys.list(activeCompanyId, activeBranchId), [activeCompanyId, activeBranchId]);
  const recordsQuery = useQuery({
    queryKey,
    enabled: activeCompanyId !== null,
    queryFn: () => fetchAllCashAndCheckReleaseRecords(activeBranchId ? { branchUnitId: activeBranchId } : {}),
    retry: false,
  });
  const records = useMemo(() => recordsQuery.data ?? [], [recordsQuery.data]);
  const isLoading = recordsQuery.isLoading;
  const isRefreshing = recordsQuery.isFetching && !isLoading;
  const error = recordsQuery.error instanceof Error ? recordsQuery.error.message : recordsQuery.error ? "Could not load cash and checks." : null;
  const lastSyncedAt = recordsQuery.dataUpdatedAt ? new Date(recordsQuery.dataUpdatedAt) : undefined;

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [dateRange, setDateRange] = useState<DateRangeValue>({ from: "", to: "" });
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 10 });
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: CashAndCheckReleaseDefaultColumnOrder,
    defaultColumnVisibility: CashAndCheckReleaseDefaultColumnVisibility,
    defaultSorting: CashAndCheckReleaseDefaultSorting,
    moduleKey: CashAndCheckReleaseTablePreferencesModuleKey,
    storageKey: CashAndCheckReleaseTablePreferencesStorageKey,
  });

  // Search, type and date (check date, or document date for cash) filter every status; the status cards count within them.
  const searchedRecords = useMemo(() => {
    const search = query.trim().toLowerCase();
    return records.filter(
      (record) =>
        (typeFilter === "all" || record.voucherType === typeFilter) &&
        isDateInRange(record.checkDate ?? record.documentDate, dateRange) &&
        [record.checkNo, record.voucherNo, record.payee, record.bankName, record.releasedTo ?? "", ...record.cashAdvanceNos].some((value) =>
          value.toLowerCase().includes(search),
        ),
    );
  }, [dateRange, query, records, typeFilter]);
  const filteredRecords = useMemo(
    () => (statusFilter === "all" ? searchedRecords : searchedRecords.filter((record) => record.releaseStatus === statusFilter)),
    [searchedRecords, statusFilter],
  );
  const statusTotals = useMemo(() => {
    const totals: Record<DisbursementVoucherCheckStatus, { count: number; amount: number }> = {
      UNRELEASED: { count: 0, amount: 0 },
      RELEASED: { count: 0, amount: 0 },
      CLEARED: { count: 0, amount: 0 },
      CANCELLED: { count: 0, amount: 0 },
    };
    for (const record of searchedRecords) {
      totals[record.releaseStatus].count += 1;
      totals[record.releaseStatus].amount += record.amount;
    }
    return totals;
  }, [searchedRecords]);

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns table state handlers.
  const table = useReactTable({
    data: filteredRecords,
    columns: CashAndCheckReleaseTableColumns,
    getRowId: (record) => record.id,
    enableColumnResizing: false,
    initialState: CashAndCheckReleaseInitialTableState,
    state: { columnOrder, columnVisibility, pagination, sorting },
    onColumnOrderChange: setColumnOrder,
    onColumnVisibilityChange: setColumnVisibility,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const resetPage = useCallback(() => setPagination((current) => ({ ...current, pageIndex: 0 })), []);
  const setSearch = useCallback(
    (value: string) => {
      setQuery(value);
      resetPage();
    },
    [resetPage],
  );
  const setStatus = useCallback(
    (value: string) => {
      setStatusFilter(value);
      resetPage();
    },
    [resetPage],
  );
  const setType = useCallback(
    (value: string) => {
      setTypeFilter(value);
      resetPage();
    },
    [resetPage],
  );
  const setCheckDateRange = useCallback(
    (value: DateRangeValue) => {
      setDateRange(value);
      resetPage();
    },
    [resetPage],
  );
  const refreshRecords = useCallback(() => void queryClient.invalidateQueries({ queryKey: CashAndCheckReleaseQueryKeys.all }), [queryClient]);

  const [form, setForm] = useState<CheckStatusForm | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const openAction = useCallback((record: CashAndCheckReleaseRecordDto, action: DisbursementVoucherCheckAction) => {
    setForm({
      voucherType: record.voucherType,
      voucherId: record.voucherId,
      voucherNo: record.voucherNo,
      checkNo: record.checkNo,
      action,
      releasedAt: record.releasedAt ? toManilaDateTimeInputValue(record.releasedAt) : nowInManila(),
      releasedTo: record.releasedTo ?? record.payee,
      recordedReleasedAt: record.releasedAt ? toManilaDateTimeInputValue(record.releasedAt) : null,
      clearedAt: record.clearedAt ? toManilaDateTimeInputValue(record.clearedAt) : nowInManila(),
      remarks: record.remarks ?? "",
      correctionReason: "",
    });
  }, []);
  const updateForm = useCallback(
    <K extends keyof DisbursementVoucherCheckReleaseFormValues>(field: K, value: DisbursementVoucherCheckReleaseFormValues[K]) =>
      setForm((current) => (current ? { ...current, [field]: value } : current)),
    [],
  );
  const submit = useCallback(async () => {
    if (!form || isSaving) return;
    const validationError = validateDisbursementVoucherCheckRelease(form);
    if (validationError) {
      toast.error(validationError);
      return;
    }
    setIsSaving(true);
    try {
      const isCash = form.voucherType === "CV";
      await setCashAndCheckReleaseStatus(
        isCash
          ? { ...createCashVoucherCashStatusPayload(form), voucherType: "CV", voucherId: form.voucherId }
          : { ...createDisbursementVoucherCheckStatusPayload(form), voucherType: "DV", voucherId: form.voucherId },
      );
      void queryClient.invalidateQueries({ queryKey: CashAndCheckReleaseQueryKeys.all });
      void queryClient.invalidateQueries({
        queryKey: isCash ? CashVoucherCashReleaseQueryKeys.cashRelease(form.voucherId) : DisbursementVoucherCheckReleaseQueryKeys.checks(form.voucherId),
      });
      if (isCash) void queryClient.invalidateQueries({ queryKey: CashVoucherQueryKeys.all });
      // The release moves the Request for Payment and the fund forward (or back on undo).
      void queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: FundMaintenanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: WorkspaceAuditLogQueryKeys.records() });
      toast.success(isCash ? getCashVoucherCashSuccessMessage(form.action, form.voucherNo) : getDisbursementVoucherCheckSuccessMessage(form.action, form.checkNo));
      setForm(null);
    } catch (cause) {
      toast.error(getApiErrorMessage(cause, "Could not update the release status."));
    } finally {
      setIsSaving(false);
    }
  }, [form, isSaving, queryClient]);

  return {
    dateRange,
    error,
    filteredRecords,
    form,
    isLoading,
    isRefreshing,
    isSaving,
    lastSyncedAt,
    query,
    refreshRecords,
    setCheckDateRange,
    setSearch,
    setStatus,
    setType,
    statusFilter,
    typeFilter,
    statusTotals,
    table,
    openAction,
    closeAction: () => setForm(null),
    updateForm,
    submit,
  };
}
