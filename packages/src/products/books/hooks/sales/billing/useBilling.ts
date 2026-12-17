"use client";

import { useCallback, useEffect, useDeferredValue, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
  BillingPartyOptions,
  BillingResponsibilityCenterOptions,
  BillingTermOptions,
  createBlankBillingLineEntry,
  createBillingAccountingEntries,
  createBillingFormValues,
  createBillingFormValuesFromRecord,
} from "@gr8books/frontend/products/books/data/sales/billing/BillingData";
import { useBillingMaintenanceOptions } from "@gr8books/frontend/products/books/hooks/sales/shared/useBillingMaintenanceOptions";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { BillingStatusFilters } from "@gr8books/frontend/products/books/constants/sales/billing/BillingConstants";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import {
  createBilling,
  fetchBilling,
  fetchBillings,
  updateBilling,
  updateBillingStatus,
  type BillingListData,
} from "@gr8books/frontend/products/books/services/sales/billing/BillingApi";
import { BillingQueryKeys } from "@gr8books/frontend/products/books/services/sales/billing/BillingQueryKeys";
import {
  getNextPurchaseTransactionNumberPreview,
  getPurchaseTransactionNumberSetup,
} from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import { fetchPartyOptions } from "@gr8books/frontend/products/books/services/parties/PartiesApi";
import { PartiesQueryKeys } from "@gr8books/frontend/products/books/services/parties/PartiesQueryKeys";
import type {
  BillingActionMode,
  BillingAccountingEntry,
  BillingFormValues,
  BillingLineEntry,
  BillingRecord,
  BillingStatus,
} from "@gr8books/frontend/products/books/types/sales/billing/BillingTypes";
import type { ItemSupplierRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  validateBillingBeforeCollectionReceipt,
  validateBillingForm,
  type BillingValidationResult,
} from "@gr8books/frontend/products/books/validations/sales/billing/BillingValidation";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

type BillingStoreState = {
  isLoading: boolean;
  isRefreshing: boolean;
  invoices: BillingRecord[];
  lastSyncedAt: number;
  refreshRecords: () => void;
  updateInvoiceStatus: (invoice: BillingRecord, status: BillingStatus) => void;
};

const AddMode: BillingActionMode = "add";

export function useBillingStore<TSelected = BillingStoreState>(selector?: (state: BillingStoreState) => TSelected) {
  const queryClient = useQueryClient();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const recordsQuery = useQuery({
    enabled: activeCompanyId !== null && activeBranchId !== null,
    queryFn: () =>
      fetchBillings({
        branchUnitId: activeBranchId,
        limit: 500,
        sortBy: "documentDate",
        sortDirection: "desc",
      }),
    queryKey: BillingQueryKeys.records(activeCompanyId, activeBranchId),
    retry: false,
  });
  const refreshRecords = useCallback(() => {
    void queryClient.invalidateQueries({
      queryKey: BillingQueryKeys.all(activeCompanyId, activeBranchId),
    });
  }, [activeBranchId, activeCompanyId, queryClient]);
  const statusMutation = useMutation({
    mutationFn: ({ recordId, status }: { recordId: string; status: BillingStatus }) => updateBillingStatus({ recordId, status }),
    onSuccess: (record) => {
      refreshRecords();
      void queryClient.invalidateQueries({
        queryKey: BillingQueryKeys.detail(activeCompanyId, activeBranchId, record.id),
      });
      toast.success(`Billing marked as ${record.status}.`);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not update Billing status. Please try again."));
    },
  });
  const updateInvoiceStatus = (invoice: BillingRecord, status: BillingStatus) => {
    statusMutation.mutate({ recordId: invoice.id, status });
  };
  const state = useMemo<BillingStoreState>(
    () => ({
      isLoading: recordsQuery.isLoading,
      isRefreshing: recordsQuery.isFetching && !recordsQuery.isLoading,
      invoices:
        recordsQuery.data?.invoices.map((invoice) => ({
          amount: invoice.grossAmount,
          customerCode: invoice.customerCode,
          customerName: invoice.customerName,
          documentDate: invoice.documentDate,
          formValues: createBillingFormValuesFromRecord({
            amount: invoice.grossAmount,
            customerCode: invoice.customerCode,
            customerName: invoice.customerName,
            documentDate: invoice.documentDate,
            id: invoice.id,
            invoiceNo: invoice.invoiceNo ?? "",
            referenceNo: invoice.referenceNo ?? "",
            status: mapApiStatus(invoice.status),
            transactionNo: invoice.transactionNo,
          }),
          id: invoice.id,
          invoiceNo: invoice.invoiceNo ?? "",
          referenceNo: invoice.referenceNo ?? "",
          status: mapApiStatus(invoice.status),
          transactionNo: invoice.transactionNo,
        })) ?? [],
      lastSyncedAt: recordsQuery.dataUpdatedAt,
      refreshRecords,
      updateInvoiceStatus,
    }),
    [recordsQuery.data?.invoices, recordsQuery.dataUpdatedAt, recordsQuery.isFetching, recordsQuery.isLoading, refreshRecords],
  );

  return selector ? selector(state) : (state as TSelected);
}

export function useBillingActionForm(mode: BillingActionMode, recordId?: string, onSaved?: (record: BillingRecord) => void) {
  const queryClient = useQueryClient();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const billingNumberSetup = useMemo(
    () => getPurchaseTransactionNumberSetup(transactionNumberSetup.setups, "B", activeBranchId),
    [activeBranchId, transactionNumberSetup.setups],
  );
  const temporaryTransactionNoPreview = getNextPurchaseTransactionNumberPreview(billingNumberSetup);
  const recordQuery = useQuery({
    enabled: mode !== AddMode && Boolean(recordId) && activeCompanyId !== null && activeBranchId !== null,
    initialData: () =>
      queryClient
        .getQueryData<BillingListData>(BillingQueryKeys.records(activeCompanyId, activeBranchId))
        ?.invoices.map((invoice) => ({
          amount: invoice.grossAmount,
          customerCode: invoice.customerCode,
          customerName: invoice.customerName,
          documentDate: invoice.documentDate,
          id: invoice.id,
          invoiceNo: invoice.invoiceNo ?? "",
          referenceNo: invoice.referenceNo ?? "",
          status: mapApiStatus(invoice.status),
          transactionNo: invoice.transactionNo,
        }))
        .find((invoice) => invoice.id === recordId),
    queryFn: () =>
      fetchBilling(recordId ?? "", {
        branchUnitId: activeBranchId,
      }),
    queryKey: BillingQueryKeys.detail(activeCompanyId, activeBranchId, recordId ?? "missing"),
    retry: false,
  });
  const customerPartyOptionsQuery = useQuery({
    enabled: activeCompanyId !== null,
    queryFn: () => fetchPartyOptions("Customer"),
    queryKey: PartiesQueryKeys.customerOptions("sales-billing"),
    retry: false,
  });
  const customerPartyOptions = useMemo(
    () => (customerPartyOptionsQuery.data ? mapCustomerPartyOptions(customerPartyOptionsQuery.data) : BillingPartyOptions),
    [customerPartyOptionsQuery.data],
  );
  const { responsibilityCenterOptions, termOptions } = useBillingMaintenanceOptions({
    responsibilityCenterFallbackOptions: BillingResponsibilityCenterOptions,
    termFallbackOptions: BillingTermOptions,
  });
  const initialRecord = mode === AddMode ? null : (recordQuery.data ?? null);
  const [loadedRecord, setLoadedRecord] = useState<BillingRecord | null>(initialRecord);
  const [values, setValues] = useState<BillingFormValues>(() =>
    initialRecord ? createBillingFormValuesFromRecord(initialRecord) : createBillingFormValues(),
  );
  const [errors, setErrors] = useState<BillingValidationResult>({
    isValid: true,
  });
  const saveMutation = useMutation({
    mutationFn: (nextValues: BillingFormValues) => {
      if (mode === "edit" && loadedRecord) {
        return updateBilling(
          {
            ...loadedRecord,
            formValues: nextValues,
          },
          requireActiveBranchId(activeBranchId),
        );
      }

      return createBilling(nextValues, requireActiveBranchId(activeBranchId));
    },
    onSuccess: (record) => {
      void queryClient.invalidateQueries({
        queryKey: BillingQueryKeys.all(activeCompanyId, activeBranchId),
      });
      void queryClient.invalidateQueries({
        queryKey: BillingQueryKeys.detail(activeCompanyId, activeBranchId, record.id),
      });
      setLoadedRecord(record);
      toast.success(mode === "edit" ? "Billing updated." : "Billing saved.");
      onSaved?.(record);
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, "Could not save Billing. Please try again."));
    },
  });

  useEffect(() => {
    if (!recordQuery.data) {
      return;
    }

    setLoadedRecord(recordQuery.data);
    setValues(createBillingFormValuesFromRecord(recordQuery.data));
    setErrors({ isValid: true });
  }, [recordQuery.data]);

  useEffect(() => {
    if (mode !== AddMode || !temporaryTransactionNoPreview) {
      return;
    }

    setValues((current) => ({
      ...current,
      transactionNo: temporaryTransactionNoPreview,
    }));
  }, [mode, temporaryTransactionNoPreview]);

  function updateField<Key extends keyof BillingFormValues>(key: Key, value: BillingFormValues[Key]) {
    setErrors({ isValid: true });
    setValues((current) => {
      const nextValues = { ...current, [key]: value };

      if (key === "code" || key === "name" || key === "transactionNo" || key === "defaultAccount") {
        return {
          ...nextValues,
          accountingEntries: createBillingAccountingEntries(nextValues),
        };
      }

      return nextValues;
    });
  }

  function updateLineEntries(lineEntries: BillingLineEntry[]) {
    setErrors({ isValid: true });
    setValues((current) => ({
      ...current,
      ...calculateHeaderAmounts(lineEntries),
      accountingEntries: createBillingAccountingEntries({
        code: current.code,
        defaultAccount: current.defaultAccount,
        lineEntries,
        name: current.name,
        transactionNo: current.transactionNo,
      }),
      lineEntries,
    }));
  }

  function updateAccountingEntries(accountingEntries: BillingAccountingEntry[]) {
    setErrors({ isValid: true });
    setValues((current) => ({
      ...current,
      accountingEntries,
    }));
  }

  function submitInvoice() {
    const validation = validateBillingForm(values);

    if (!validation.isValid) {
      setErrors(validation);
      toast.error(validation.message ?? "Review the Billing details.");
      return;
    }

    setErrors({ isValid: true });
    saveMutation.mutate(values);
  }

  /** Validate-only check that runs before a workflow "save first?" confirmation opens. */
  function validateForWorkflow() {
    const validation = validateBillingBeforeCollectionReceipt(values);
    if (validation.isValid) return true;
    setErrors(validation);
    toast.error(validation.message ?? "Review the Billing details before continuing.");
    return false;
  }

  async function saveForWorkflow(): Promise<BillingRecord | undefined> {
    const validation = validateBillingBeforeCollectionReceipt(values);

    if (!validation.isValid) {
      setErrors(validation);
      toast.error(validation.message ?? "Review the Billing details before continuing.");
      return undefined;
    }

    setErrors({ isValid: true });

    try {
      const savedRecord =
        mode === "edit" && loadedRecord
          ? await updateBilling({ ...loadedRecord, formValues: values }, requireActiveBranchId(activeBranchId))
          : await createBilling(values, requireActiveBranchId(activeBranchId));
      const submittedRecord = await updateBillingStatus({ recordId: savedRecord.id, status: "For Approval" });

      setLoadedRecord(submittedRecord);
      setValues(createBillingFormValuesFromRecord(submittedRecord));
      void queryClient.invalidateQueries({ queryKey: BillingQueryKeys.all(activeCompanyId, activeBranchId) });
      void queryClient.invalidateQueries({ queryKey: BillingQueryKeys.detail(activeCompanyId, activeBranchId, submittedRecord.id) });

      return submittedRecord;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not submit Billing for approval. Please try again."));
      return undefined;
    }
  }

  return {
    isRecordMissing: mode !== AddMode && recordQuery.isFetched && !recordQuery.isLoading && !recordQuery.data,
    saveForWorkflow,
    validateForWorkflow,
    submitInvoice,
    responsibilityCenterOptions,
    termOptions,
    updateAccountingEntries,
    updateField,
    updateLineEntries,
    customerPartyOptions,
    errors,
    values,
  };
}

export function useBillingTable(invoices: BillingRecord[]) {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 5,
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
  const [sorting, setSorting] = useState<SortingState>([{ id: "documentDate", desc: true }]);
  const [statusFilter, setStatusFilterState] = useState<(typeof BillingStatusFilters)[number]>("all");
  const deferredQuery = useDeferredValue(query);
  const filteredRows = useMemo(
    () =>
      invoices.filter((invoice) => {
        const searchable = [invoice.transactionNo, invoice.customerCode, invoice.customerName, invoice.referenceNo].join(" ").toLowerCase();

        return (
          searchable.includes(deferredQuery.toLowerCase()) &&
          (statusFilter === "all" || invoice.status === statusFilter) &&
          isDateInRange(invoice.documentDate, dateRange) &&
          isAmountInRange(invoice.amount, amountRange)
        );
      }),
    [amountRange, dateRange, deferredQuery, invoices, statusFilter],
  );
  const columns = useMemo<ColumnDef<BillingRecord>[]>(
    () => [
      {
        id: "transactionNo",
        accessorKey: "transactionNo",
        header: "Trans No.",
        sortingFn: "alphanumeric",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "documentDate",
        accessorKey: "documentDate",
        header: "Document Date",
        sortingFn: "datetime",
        meta: { className: "w-[10rem]" },
      },
      {
        id: "customerName",
        accessorKey: "customerName",
        header: "Customer Name",
        sortingFn: "alphanumeric",
        meta: { className: "w-[18rem]" },
      },
      {
        id: "referenceNo",
        accessorKey: "referenceNo",
        header: "Reference No.",
        sortingFn: "alphanumeric",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "amount",
        accessorKey: "amount",
        header: "Gross Amount",
        sortingFn: "basic",
        meta: { className: "w-[11rem]" },
      },
      {
        id: "status",
        accessorKey: "status",
        header: "Status",
        sortingFn: "alphanumeric",
        meta: { className: "w-[10rem]" },
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        meta: { className: "w-[9rem] text-center" },
      },
    ],
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
  const table = useReactTable({
    data: filteredRows,
    columns,
    state: {
      pagination,
      sorting,
    },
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

  function setStatusFilter(value: (typeof BillingStatusFilters)[number]) {
    setStatusFilterState(value);
    table.setPageIndex(0);
  }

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
    setStatusFilterState("all");
    table.setPageIndex(0);
  }

  return {
    amountRange,
    dateRange,
    query,
    resetFilters,
    setAmountRange,
    setDateRange,
    setQuery,
    setStatusFilter,
    statusFilter,
    table,
  };
}

function calculateHeaderAmounts(lineEntries: BillingLineEntry[]) {
  const totals = lineEntries.reduce(
    (summary, entry) => ({
      discountAmount: summary.discountAmount + parseMoneyNumberInput(entry.discountAmount),
      ewtAmount: summary.ewtAmount + parseMoneyNumberInput(entry.ewtAmount),
      grossAmount: summary.grossAmount + parseMoneyNumberInput(entry.grossAmount),
      netAmount: summary.netAmount + parseMoneyNumberInput(entry.netAmount),
      vatAmount: summary.vatAmount + parseMoneyNumberInput(entry.vatAmount),
      wvatAmount: summary.wvatAmount + parseMoneyNumberInput(entry.wvatAmount),
    }),
    {
      discountAmount: 0,
      ewtAmount: 0,
      grossAmount: 0,
      netAmount: 0,
      vatAmount: 0,
      wvatAmount: 0,
    },
  );

  return {
    discountAmount: totals.discountAmount.toFixed(2),
    ewtAmount: totals.ewtAmount.toFixed(2),
    grossAmount: totals.grossAmount.toFixed(2),
    netAmount: totals.netAmount.toFixed(2),
    vatAmount: totals.vatAmount.toFixed(2),
    wvatAmount: totals.wvatAmount.toFixed(2),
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

  const dateTime = new Date(value).setHours(0, 0, 0, 0);
  const fromTime = range.from ? new Date(range.from).setHours(0, 0, 0, 0) : null;
  const toTime = range.to ? new Date(range.to).setHours(0, 0, 0, 0) : null;

  return !((fromTime !== null && dateTime < fromTime) || (toTime !== null && dateTime > toTime));
}

export { createBlankBillingLineEntry };

function mapApiStatus(status: string): BillingStatus {
  const statusMap: Record<string, BillingStatus> = {
    CANCELLED: "Cancelled",
    DISAPPROVED: "Disapproved",
    DRAFT: "Draft",
    FOR_APPROVAL: "For Approval",
    POSTED: "Posted",
  };

  return statusMap[status] ?? "Draft";
}

function requireActiveBranchId(branchUnitId: number | null) {
  if (branchUnitId === null) {
    throw new Error("Select a branch before saving Billings.");
  }

  return branchUnitId;
}

function mapCustomerPartyOptions(parties: ItemSupplierRecord[]): AppAdvancedDropdownOption[] {
  return parties.map((party) => ({
    label: party.code,
    name: party.name,
    selectedDetails: party.code,
    value: party.name,
  }));
}
