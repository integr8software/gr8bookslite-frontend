"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type PaginationState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import {
  createBlankBillingInvoiceAccountEntry,
  createBlankBillingInvoiceLineEntry,
  createBillingInvoiceAccountingEntries,
  createBillingInvoiceFormValues,
  createBillingInvoiceFormValuesFromRecord,
} from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import { useBillingMaintenanceOptions } from "@gr8books/frontend/products/books/hooks/sales/shared/useBillingMaintenanceOptions";
import {
  BillingInvoiceStatusFilters,
  BillingInvoiceTableColumns,
} from "@gr8books/frontend/products/books/constants/sales/billing-invoice/BillingInvoiceConstants";
import type {
  BillingInvoiceActionMode,
  BillingInvoiceFormValues,
  BillingInvoiceLineEntry,
  BillingInvoiceRecord,
  BillingInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import type { ItemSupplierRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { validateBillingInvoiceForm } from "@gr8books/frontend/products/books/validations/sales/billing-invoice/BillingInvoiceValidation";
import {
  createBillingInvoice,
  fetchBillingInvoice,
  fetchBillingInvoiceNumberSuggestion,
  fetchBillingInvoices,
  updateBillingInvoice,
} from "@gr8books/frontend/products/books/services/sales/billing-invoice/BillingInvoiceApi";
import { useBillingInvoiceAccountContext } from "@gr8books/frontend/products/books/hooks/sales/billing-invoice/useBillingInvoiceAccountContext";
import { BillingInvoiceQueryKeys } from "@gr8books/frontend/products/books/services/sales/billing-invoice/BillingInvoiceQueryKeys";
import { fetchPartyOptions } from "@gr8books/frontend/products/books/services/party-management/PartyManagementApi";
import { PartyManagementQueryKeys } from "@gr8books/frontend/products/books/services/party-management/PartyManagementQueryKeys";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

type BillingInvoiceStoreState = {
  isLoading: boolean;
  isRefreshing: boolean;
  invoices: BillingInvoiceRecord[];
  lastSyncedAt: number;
  refreshRecords: () => void;
  updateInvoiceStatus: (invoice: BillingInvoiceRecord, status: BillingInvoiceStatus) => void;
};

export function useBillingInvoiceStore<TSelected = BillingInvoiceStoreState>(selector?: (state: BillingInvoiceStoreState) => TSelected) {
  const queryClient = useQueryClient();
  const invoicesQuery = useQuery({
    queryKey: BillingInvoiceQueryKeys.records(),
    queryFn: fetchBillingInvoices,
  });
  const [invoices, setInvoices] = useState<BillingInvoiceRecord[]>([]);
  const [lastSyncedAt, setLastSyncedAt] = useState(() => Date.now());
  const refreshRecords = useCallback(() => { void invoicesQuery.refetch(); }, [invoicesQuery.refetch]);

  useEffect(() => {
    if (invoicesQuery.data) {
      setInvoices(invoicesQuery.data);
      setLastSyncedAt(Date.now());
    }
  }, [invoicesQuery.data]);

  const updateInvoiceStatus = useCallback((invoice: BillingInvoiceRecord, status: BillingInvoiceStatus) => {
    setInvoices((currentInvoices) =>
      currentInvoices.map((currentInvoice) =>
        currentInvoice.id === invoice.id
          ? {
              ...currentInvoice,
              formValues: currentInvoice.formValues
                ? {
                    ...currentInvoice.formValues,
                    status,
                  }
                : currentInvoice.formValues,
              status,
            }
          : currentInvoice,
      ),
    );
    toast.success(`Billing invoice marked as ${status}.`);
  }, []);
  const state = useMemo<BillingInvoiceStoreState>(
    () => ({
      isLoading: invoicesQuery.isLoading,
      isRefreshing: invoicesQuery.isFetching && !invoicesQuery.isLoading,
      invoices: invoicesQuery.data ?? invoices,
      lastSyncedAt,
      refreshRecords,
      updateInvoiceStatus,
    }),
    [invoicesQuery.isLoading, invoicesQuery.isFetching, invoicesQuery.data, invoices, lastSyncedAt, refreshRecords, updateInvoiceStatus],
  );

  return selector ? selector(state) : (state as TSelected);
}

export function useBillingInvoiceActionForm(
  mode: BillingInvoiceActionMode,
  recordId?: string,
  onSaved?: (record: BillingInvoiceRecord) => void,
) {
  const queryClient = useQueryClient();
  const isEditOrView = mode === "edit" || mode === "view";

  const recordQuery = useQuery({
    queryKey: BillingInvoiceQueryKeys.detail(undefined, undefined, recordId),
    queryFn: () => fetchBillingInvoice(recordId!),
    enabled: isEditOrView && !!recordId,
    retry: false,
  });
  const customerPartyOptionsQuery = useQuery({
    queryFn: () => fetchPartyOptions("Customer"),
    queryKey: PartyManagementQueryKeys.customerOptions("sales-billing-invoice"),
    retry: false,
  });
  const customerPartyOptions = useMemo(
    () => (customerPartyOptionsQuery.data ? mapCustomerPartyOptions(customerPartyOptionsQuery.data) : []),
    [customerPartyOptionsQuery.data],
  );
  const { responsibilityCenterOptions, termOptions } = useBillingMaintenanceOptions({
    responsibilityCenterFallbackOptions: EmptyLookupOptions,
    termFallbackOptions: EmptyLookupOptions,
  });

  const [loadedRecord, setLoadedRecord] = useState<BillingInvoiceRecord | null>(null);
  const [values, setValues] = useState<BillingInvoiceFormValues>(() => createBillingInvoiceFormValues());
  // A new invoice shows the next number from the BI transaction number setup.
  const numberSuggestionQuery = useQuery({
    queryKey: BillingInvoiceQueryKeys.numberSuggestion(),
    queryFn: () => fetchBillingInvoiceNumberSuggestion(),
    enabled: mode === "add",
    retry: false,
  });
  const isTransactionNoManual = mode === "add" && numberSuggestionQuery.data?.inputMode.toUpperCase() === "MANUAL";

  useEffect(() => {
    if (recordQuery.data) {
      setLoadedRecord(recordQuery.data);
      setValues(createBillingInvoiceFormValuesFromRecord(recordQuery.data));
    }
  }, [recordQuery.data]);

  useEffect(() => {
    const suggestedNo = numberSuggestionQuery.data?.transactionNo;
    if (mode !== "add" || !suggestedNo) return;
    setValues((current) => (current.transactionNo ? current : { ...current, transactionNo: suggestedNo }));
  }, [mode, numberSuggestionQuery.data?.transactionNo]);

  // Journal accounts come from master data (customer AR, Tax Maintenance VAT, Sales Discount, revenue).
  // Re-resolve when they load or the customer changes on a new invoice. A saved invoice (edit or view)
  // keeps its journal: opening the edit form must not replace the saved accounts with today's master data.
  // Changing the customer or the lines still rebuilds the journal in updateField / updateLineEntries.
  const accountContext = useBillingInvoiceAccountContext(values.code);
  useEffect(() => {
    if (mode !== "add") return;
    setValues((current) => {
      const hasAmounts = current.lineEntries.some((line) => parseMoneyNumberInput(line.grossAmount) > 0);
      // A saved invoice keeps its journal until its lines change.
      if (!hasAmounts) return current;
      return { ...current, accountEntries: createBillingInvoiceAccountingEntries(current, accountContext, current.accountEntries) };
    });
  }, [accountContext, mode, values.code]);

  function updateField<Key extends keyof BillingInvoiceFormValues>(key: Key, value: BillingInvoiceFormValues[Key]) {
    setValues((current) => {
      const nextValues = { ...current, [key]: value };

      if (key === "code" || key === "name" || key === "transactionNo") {
        return {
          ...nextValues,
          accountEntries: createBillingInvoiceAccountingEntries(nextValues, accountContext, current.accountEntries),
        };
      }

      return nextValues;
    });
  }

  function updateLineEntries(lineEntries: BillingInvoiceLineEntry[]) {
    setValues((current) => ({
      ...current,
      ...calculateHeaderAmounts(lineEntries),
      accountEntries: createBillingInvoiceAccountingEntries({ ...current, lineEntries }, accountContext, current.accountEntries),
      lineEntries,
    }));
  }

  async function saveInvoice(asDraft = false) {
    const firstDebitAccount = values.accountEntries.find((entry) => parseMoneyNumberInput(entry.debit) > 0);
    const valuesWithDefaultAccount = values.defaultAccount.trim()
      ? values
      : {
          ...values,
          defaultAccount: firstDebitAccount?.accountTitle || firstDebitAccount?.accountCode || "Accounts Receivable - Trade",
        };
    if (!asDraft) {
      const validation = validateBillingInvoiceForm(valuesWithDefaultAccount);
      if (!validation.isValid) {
        toast.error(validation.message ?? "Review the billing invoice details.");
        return;
      }
    }

    try {
      const nextRecord =
        mode === "edit" && recordId
          ? await updateBillingInvoice(recordId, valuesWithDefaultAccount, !asDraft)
          : await createBillingInvoice(valuesWithDefaultAccount, !asDraft);
      setLoadedRecord(nextRecord);
      void queryClient.invalidateQueries({ queryKey: BillingInvoiceQueryKeys.all() });
      toast.success(asDraft ? "Billing invoice draft saved." : `Billing invoice ${nextRecord.transactionNo} submitted for approval.`);
      onSaved?.(nextRecord);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save billing invoice.");
    }
  }

  const submitInvoice = () => saveInvoice();
  const saveAsDraft = () => saveInvoice(true);

  const isLoading = isEditOrView && recordQuery.isLoading;
  const isRecordMissing = isEditOrView && !recordQuery.isLoading && !recordQuery.data;

  return {
    isLoading,
    isRecordMissing,
    isTransactionNoManual,
    customerPartyOptions,
    responsibilityCenterOptions,
    termOptions,
    submitInvoice,
    saveAsDraft,
    updateField,
    updateLineEntries,
    values,
  };
}

const EmptyLookupOptions: AppAdvancedDropdownOption[] = [];

function mapCustomerPartyOptions(parties: ItemSupplierRecord[]): AppAdvancedDropdownOption[] {
  return parties.map((party) => ({
    label: party.code,
    name: party.name,
    selectedDetails: party.code,
    value: party.name,
  }));
}

export function useBillingInvoiceTable(invoices: BillingInvoiceRecord[]) {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    invoiceNo: false,
    referenceNo: false,
  });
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
  const [sorting, setSorting] = useState<SortingState>([{ id: "documentDate", desc: true }]);
  const [statusFilter, setStatusFilterState] = useState<(typeof BillingInvoiceStatusFilters)[number]>("all");
  const deferredQuery = useDeferredValue(query);
  const filteredRows = useMemo(
    () =>
      invoices.filter((invoice) => {
        const searchable = [invoice.transactionNo, invoice.invoiceNo, invoice.customerCode, invoice.customerName, invoice.referenceNo]
          .join(" ")
          .toLowerCase();

        return (
          searchable.includes(deferredQuery.toLowerCase()) &&
          (statusFilter === "all" || invoice.status === statusFilter) &&
          isDateInRange(invoice.documentDate, dateRange) &&
          isAmountInRange(invoice.amount, amountRange)
        );
      }),
    [amountRange, dateRange, deferredQuery, invoices, statusFilter],
  );
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
  const table = useReactTable({
    data: filteredRows,
    columns: BillingInvoiceTableColumns,
    initialState: { columnVisibility },
    state: {
      columnVisibility,
      pagination,
      sorting,
    },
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

  function setStatusFilter(value: (typeof BillingInvoiceStatusFilters)[number]) {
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

function calculateHeaderAmounts(lineEntries: BillingInvoiceLineEntry[]) {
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

export { createBlankBillingInvoiceAccountEntry, createBlankBillingInvoiceLineEntry };
