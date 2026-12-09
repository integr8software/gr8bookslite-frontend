"use client";

import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import { useSearchParams } from "next/navigation";
import { useCashProcessAssistantPrefill } from "@gr8books/frontend/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill";
import { applyReceiptTransactionPrefill } from "@gr8books/frontend/products/books/data/cash-receipt/official-receipt/OfficialReceiptData";
import {
  applyProvisionalReceiptAssistantEditPrefill,
  ProvisionalReceiptAssistant,
} from "@gr8books/frontend/products/books/data/cash-receipt/provisional-receipt/ProvisionalReceiptAssistantData";
import { TakeAiAssistantTransactionPrefill } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { getPurchaseTransactionNumberSetup } from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import {
  applyCopyFromRecordsToProvisionalReceiptForm,
  createBlankProvisionalReceiptLineEntry,
  createProvisionalReceiptFormValuesFromRecord,
  createProvisionalReceiptFormValues,
  ProvisionalReceiptCopyFromRecords,
  syncProvisionalReceiptCheckDetails,
} from "@gr8books/frontend/products/books/data/cash-receipt/provisional-receipt/ProvisionalReceiptData";
import {
  ProvisionalReceiptDefaultColumnOrder,
  ProvisionalReceiptDefaultColumnVisibility,
  ProvisionalReceiptDefaultSorting,
  ProvisionalReceiptStatusFilters,
  ProvisionalReceiptTablePreferencesModuleKey,
  ProvisionalReceiptTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-receipt/provisional-receipt/ProvisionalReceiptConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  ProvisionalReceiptActionMode,
  ProvisionalReceiptCopyFromRecord,
  ProvisionalReceiptEntryView,
  ProvisionalReceiptFormValues,
  ProvisionalReceiptLineEntry,
  ProvisionalReceiptRecord,
  ProvisionalReceiptStatus,
} from "@gr8books/frontend/products/books/types/cash-receipt/provisional-receipt/ProvisionalReceiptTypes";
import { validateProvisionalReceiptForm } from "@gr8books/frontend/products/books/validations/cash-receipt/provisional-receipt/ProvisionalReceiptValidation";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  createProvisionalReceipt,
  fetchProvisionalReceipt,
  fetchProvisionalReceiptNumberSuggestion,
  fetchProvisionalReceipts,
  mapApiProvisionalReceipt,
  updateProvisionalReceipt,
  updateProvisionalReceiptStatus,
} from "@gr8books/frontend/products/books/services/cash-receipt/provisional-receipt/ProvisionalReceiptApi";

type ProvisionalReceiptListResponse<TReceipt> = {
  receipts: TReceipt[];
};

type ProvisionalReceiptListQuery = Parameters<typeof fetchProvisionalReceipts>[0];

type ProvisionalReceiptApi<TReceipt = Parameters<typeof mapApiProvisionalReceipt>[0]> = {
  createReceipt: typeof createProvisionalReceipt;
  fetchReceipt: typeof fetchProvisionalReceipt;
  fetchReceipts: (query?: ProvisionalReceiptListQuery) => Promise<ProvisionalReceiptListResponse<TReceipt>>;
  mapApiReceipt: (receipt: TReceipt) => ProvisionalReceiptRecord;
  updateReceipt: typeof updateProvisionalReceipt;
  updateReceiptStatus: typeof updateProvisionalReceiptStatus;
};

const DefaultProvisionalReceiptApi: ProvisionalReceiptApi = {
  createReceipt: createProvisionalReceipt,
  fetchReceipt: fetchProvisionalReceipt,
  fetchReceipts: fetchProvisionalReceipts,
  mapApiReceipt: mapApiProvisionalReceipt,
  updateReceipt: updateProvisionalReceipt,
  updateReceiptStatus: updateProvisionalReceiptStatus,
};

type ProvisionalReceiptStoreState = {
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  receipts: ProvisionalReceiptRecord[];
  refreshRecords: () => void;
  updateReceiptStatus: (receipt: ProvisionalReceiptRecord, status: ProvisionalReceiptStatus) => void;
};

export type ProvisionalReceiptModuleConfig<TReceipt = Parameters<typeof mapApiProvisionalReceipt>[0]> = {
  api?: ProvisionalReceiptApi<TReceipt>;
  copyFromRecords?: ProvisionalReceiptCopyFromRecord[];
  receiptLabel?: string;
  storageKey?: string;
};

export function useProvisionalReceiptStore<
  TSelected = ProvisionalReceiptStoreState,
  TReceipt = Parameters<typeof mapApiProvisionalReceipt>[0],
>(selector?: (state: ProvisionalReceiptStoreState) => TSelected, config: ProvisionalReceiptModuleConfig<TReceipt> = {}) {
  const receiptLabel = config.receiptLabel ?? "Provisional Receipt";
  const api = (config.api ?? DefaultProvisionalReceiptApi) as ProvisionalReceiptApi<TReceipt>;
  const [receipts, setReceipts] = useState<ProvisionalReceiptRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(() => Date.now());
  const [reloadKey, setReloadKey] = useState(0);
  const refreshRecords = useCallback(() => {
    setIsRefreshing(true);
    setReloadKey((current) => current + 1);
  }, []);

  useEffect(() => {
    let isMounted = true;
    if (reloadKey === 0) setIsLoading(true);

    api
      .fetchReceipts()
      .then((data) => {
        if (!isMounted) return;
        setReceipts(data.receipts.map(api.mapApiReceipt));
        setLastSyncedAt(Date.now());
      })
      .catch(() => {
        if (isMounted) {
          toast.error(`Could not load ${receiptLabel} records from the backend.`);
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [api, receiptLabel, reloadKey]);

  const updateReceiptStatus = useCallback(
    (receipt: ProvisionalReceiptRecord, status: ProvisionalReceiptStatus) => {
      api
        .updateReceiptStatus({ recordId: receipt.id, status })
        .then((updatedReceipt) => {
          setReceipts((currentReceipts) =>
            currentReceipts.map((currentReceipt) => (currentReceipt.id === receipt.id ? updatedReceipt : currentReceipt)),
          );
          setLastSyncedAt(Date.now());
          toast.success(`${receiptLabel} marked as ${status}.`);
        })
        .catch((error) => {
          // Shows why the backend refused, for example an Uncancel whose checks or sources are no longer available.
          toast.error(getApiErrorMessage(error, `Could not update ${receiptLabel} status.`));
        });
    },
    [api, receiptLabel],
  );

  const state = useMemo<ProvisionalReceiptStoreState>(
    () => ({
      isLoading,
      isRefreshing,
      lastSyncedAt,
      receipts,
      refreshRecords,
      updateReceiptStatus,
    }),
    [isLoading, isRefreshing, lastSyncedAt, receipts, refreshRecords, updateReceiptStatus],
  );

  return selector ? selector(state) : (state as TSelected);
}

export function useProvisionalReceiptActionForm<TReceipt = Parameters<typeof mapApiProvisionalReceipt>[0]>(
  mode: ProvisionalReceiptActionMode,
  recordId?: string,
  onSaved?: (record: ProvisionalReceiptRecord) => void,
  config: ProvisionalReceiptModuleConfig<TReceipt> = {},
) {
  const receiptLabel = config.receiptLabel ?? "Provisional Receipt";
  const api = (config.api ?? DefaultProvisionalReceiptApi) as ProvisionalReceiptApi<TReceipt>;
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const receiptNumberSetup = useMemo(
    () => getPurchaseTransactionNumberSetup(transactionNumberSetup.setups, "PVR", activeBranchId),
    [activeBranchId, transactionNumberSetup.setups],
  );
  const isTransactionNumberReadonly = receiptNumberSetup?.inputMode !== "Manual";
  const [isNotFound, setIsNotFound] = useState(mode !== "add" && !recordId);
  const [entryView, setEntryView] = useState<ProvisionalReceiptEntryView>("collection");
  const [loadedRecord, setLoadedRecord] = useState<ProvisionalReceiptRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [values, setValues] = useState<ProvisionalReceiptFormValues>(() => createProvisionalReceiptFormValues());
  const searchParams = useSearchParams();
  // Set when the AI Assistant opened this Draft with changes to prefill; a new value re-applies them.
  const assistantEditRequest = mode === "edit" && searchParams.get("assistant") === "1" ? searchParams.get("assistantRequest") ?? "" : null;

  useEffect(() => {
    if (mode !== "add") return;
    if (!isTransactionNumberReadonly) {
      setValues((current) =>
        current.receiptNo === current.transactionNo && current.transactionNo?.includes("TMP-")
          ? { ...current, receiptNo: "", transactionNo: "" }
          : current,
      );
      return;
    }
    let isMounted = true;
    setValues((current) => ({ ...current, receiptNo: "", transactionNo: "" }));
    fetchProvisionalReceiptNumberSuggestion(activeBranchId)
      .then((suggestion) => {
        const suggestedNo = suggestion.transactionNo;
        if (isMounted) {
          setValues((current) => ({
            ...current,
            transactionNo: suggestedNo,
            receiptNo: suggestedNo,
          }));
        }
      })
      .catch(() => {
        if (isMounted) toast.error("Could not load the Provisional Receipt number.");
      });
    return () => {
      isMounted = false;
    };
  }, [activeBranchId, mode, isTransactionNumberReadonly]);

  useEffect(() => {
    if (mode === "add" || !recordId) {
      return;
    }

    let isMounted = true;

    api
      .fetchReceipt(recordId)
      .then((record) => {
        if (!isMounted) return;
        setIsNotFound(false);
        setLoadedRecord(record);
        const recordValues = createProvisionalReceiptFormValuesFromRecord(record);
        // Taken only after the load, so a cancelled load (StrictMode) leaves the prefill for the next one.
        const prefill = assistantEditRequest !== null ? TakeAiAssistantTransactionPrefill(ProvisionalReceiptAssistant.code) : null;
        if (prefill?.recordId === recordId && record.status === "Draft") {
          const result = applyProvisionalReceiptAssistantEditPrefill(recordValues, prefill);
          setValues(result.values);
          if (result.amountSkipped) toast(`The amount was not changed: this ${receiptLabel} has more than one line. Change it on the line.`);
          return;
        }
        setValues(recordValues);
      })
      .catch(() => {
        if (isMounted) {
          setIsNotFound(true);
          toast.error(`Could not load ${receiptLabel}.`);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [api, assistantEditRequest, mode, receiptLabel, recordId]);

  // A new PVR from the AI Assistant: customer, purpose and amount.
  useCashProcessAssistantPrefill(ProvisionalReceiptAssistant.code, mode === "add", setValues, applyReceiptTransactionPrefill);

  function updateField<Key extends keyof ProvisionalReceiptFormValues>(key: Key, value: ProvisionalReceiptFormValues[Key]) {
    if (key === "receiptNo" && mode === "add" && isTransactionNumberReadonly) return;
    setValues((current) => {
      const nextValues = { ...current, [key]: value };
      if (key === "receiptNo" && mode === "add") nextValues.transactionNo = String(value);

      if (key === "isMultiCheckNumber") {
        return syncProvisionalReceiptCheckDetails({
          ...nextValues,
          checkNo: "",
          checkDate: "",
          lineEntries: current.lineEntries.map((entry) => ({ ...entry, checkNo: "", checkDate: "" })),
        });
      }

      if (key === "partyCode" || key === "customerName") {
        return syncProvisionalReceiptPartyDetails(nextValues);
      }

      return isCheckDetailField(key) ? syncProvisionalReceiptCheckDetails(nextValues) : nextValues;
    });
  }

  function updateLineEntries(lineEntries: ProvisionalReceiptLineEntry[]) {
    setValues((current) => syncProvisionalReceiptCheckDetails({ ...current, lineEntries }));
  }

  function updateFirstLineEntry(updates: Partial<ProvisionalReceiptLineEntry>) {
    setValues((current) => {
      const firstLineEntry = current.lineEntries[0] ?? createBlankProvisionalReceiptLineEntry();
      const remainingLineEntries = current.lineEntries.slice(1);

      return {
        ...current,
        lineEntries: [
          {
            ...firstLineEntry,
            ...updates,
          },
          ...remainingLineEntries,
        ],
      };
    });
  }

  function applyCopyFrom(recordIds: string[]) {
    if (recordIds.length === 0) {
      return;
    }

    const availableCopyRecords = config.copyFromRecords ?? ProvisionalReceiptCopyFromRecords;
    const selectedRecords = availableCopyRecords.filter((record) => recordIds.includes(record.id));

    if (selectedRecords.length > 0) {
      setValues((current) => applyCopyFromRecordsToProvisionalReceiptForm(current, selectedRecords));
    } else {
      setValues((current) => ({
        ...current,
        referenceNo: recordIds.join(", "),
        lineEntries: current.lineEntries.length ? current.lineEntries : [createBlankProvisionalReceiptLineEntry()],
      }));
    }
    toast.success("Copied receipt source details.");
  }

  async function submitReceipt(saveAsDraft = false) {
    if (isSubmitting) return;
    if (mode === "edit" && !loadedRecord) {
      toast.error("Wait for the receipt to load before saving.");
      return;
    }
    const syncedValues = syncProvisionalReceiptCheckDetails(values);
    const validation = validateProvisionalReceiptForm(syncedValues, saveAsDraft);
    if (!validation.isValid) {
      toast.error(validation.message ?? "Review the Provisional Receipt details.");
      return;
    }

    setIsSubmitting(true);
    try {
      let nextRecord =
        mode === "edit" && loadedRecord
          ? await api.updateReceipt({ ...loadedRecord, formValues: syncedValues })
          : await api.createReceipt(syncedValues);

      if (!saveAsDraft && nextRecord.status === "Draft") {
        try {
          nextRecord = await api.updateReceiptStatus({ recordId: nextRecord.id, status: "For Approval" });
        } catch (caughtError) {
          setLoadedRecord(nextRecord);
          setValues(createProvisionalReceiptFormValuesFromRecord(nextRecord));
          // Always say the draft was kept: it still holds its amount (e.g. a count sheet settlement) until corrected or cancelled.
          toast.error(`${getApiErrorMessage(caughtError, "It could not be sent for approval.")} ${receiptLabel} was saved as a draft; correct or cancel it.`);
          // Leave the Add page: the draft exists, so staying there invites a second save of the same receipt.
          onSaved?.(nextRecord);
          return;
        }
      }

      setLoadedRecord(nextRecord);
      setValues(createProvisionalReceiptFormValuesFromRecord(nextRecord));
      toast.success(
        saveAsDraft
          ? `${receiptLabel} ${mode === "edit" ? "updated" : "saved"} as a draft.`
          : `${receiptLabel} ${mode === "edit" ? "updated" : "saved"} and submitted for approval.`,
      );
      onSaved?.(nextRecord);
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, `Could not save ${receiptLabel}.`));
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    applyCopyFrom,
    isTransactionNumberReadonly,
    entryView,
    isNotFound,
    setEntryView,
    submitReceipt,
    isSubmitting,
    updateFirstLineEntry,
    updateField,
    updateLineEntries,
    values,
  };
}

function isCheckDetailField(key: keyof ProvisionalReceiptFormValues) {
  return key === "bankName" || key === "checkDate" || key === "checkNo";
}

function syncProvisionalReceiptPartyDetails(values: ProvisionalReceiptFormValues): ProvisionalReceiptFormValues {
  return {
    ...values,
    lineEntries: values.lineEntries.map((entry) => ({
      ...entry,
      customerName: values.customerName,
      partyCode: values.partyCode,
      partyName: values.customerName,
    })),
  };
}

export function useProvisionalReceiptTable(receipts: ProvisionalReceiptRecord[]) {
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: ProvisionalReceiptDefaultColumnOrder,
    defaultColumnVisibility: ProvisionalReceiptDefaultColumnVisibility,
    defaultSorting: ProvisionalReceiptDefaultSorting,
    moduleKey: ProvisionalReceiptTablePreferencesModuleKey,
    storageKey: ProvisionalReceiptTablePreferencesStorageKey,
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
  const [statusFilter, setStatusFilterState] = useState<(typeof ProvisionalReceiptStatusFilters)[number]>("all");
  const deferredQuery = useDeferredValue(query);
  const filteredRows = useMemo(
    () =>
      receipts.filter((receipt) => {
        const searchable = [
          receipt.receiptNo,
          receipt.partyCode,
          receipt.customerName,
          receipt.formValues?.paymentType,
          receipt.formValues?.currency,
          receipt.formValues?.exchangeRate,
        ]
          .join(" ")
          .toLowerCase();

        return (
          searchable.includes(deferredQuery.toLowerCase()) &&
          (statusFilter === "all" || receipt.status === statusFilter) &&
          isDateInRange(receipt.receiptDate, dateRange) &&
          isAmountInRange(receipt.amount, amountRange)
        );
      }),
    [amountRange, dateRange, deferredQuery, receipts, statusFilter],
  );
  const columns = useMemo<ColumnDef<ProvisionalReceiptRecord>[]>(
    () => [
      {
        id: "receiptNo",
        accessorKey: "receiptNo",
        header: "Receipt No.",
        sortingFn: "alphanumeric",
        meta: { className: "w-[11rem]" },
      },
      {
        id: "receiptDate",
        accessorKey: "receiptDate",
        header: "Receipt Date",
        sortingFn: "datetime",
        meta: { className: "w-[9rem]" },
      },
      {
        id: "customerName",
        accessorKey: "customerName",
        header: "Party Name",
        sortingFn: "alphanumeric",
        meta: { className: "w-[17rem]" },
      },
      {
        id: "paymentMethod",
        accessorFn: (receipt) => receipt.formValues?.paymentType ?? "",
        header: "Payment Method",
        sortingFn: "alphanumeric",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "currency",
        accessorFn: (receipt) => receipt.formValues?.currency ?? "",
        header: "Currency",
        sortingFn: "alphanumeric",
        meta: { className: "w-[10rem]" },
      },
      {
        id: "exchangeRate",
        accessorFn: (receipt) => receipt.formValues?.exchangeRate ?? "",
        header: "Exchange Rate",
        sortingFn: "alphanumeric",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "amount",
        accessorKey: "amount",
        header: "Amount",
        sortingFn: "basic",
        meta: { className: "w-[10rem]" },
      },
      {
        id: "status",
        accessorKey: "status",
        header: "Status",
        sortingFn: "alphanumeric",
        meta: { className: "w-[9rem]" },
      },
      {
        id: "remarks",
        accessorKey: "remarks",
        header: "Remarks",
        sortingFn: "alphanumeric",
        meta: { className: "w-[16rem]" },
      },
      {
        id: "createdBy",
        accessorKey: "createdBy",
        header: "Created By",
        sortingFn: "alphanumeric",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "createdAt",
        accessorKey: "createdAt",
        header: "Date Created",
        sortingFn: "datetime",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "updatedBy",
        accessorKey: "updatedBy",
        header: "Updated By",
        sortingFn: "alphanumeric",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "updatedAt",
        accessorKey: "updatedAt",
        header: "Date Modified",
        sortingFn: "datetime",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        meta: { className: "w-[10rem] text-center" },
      },
    ],
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
  const table = useReactTable({
    data: filteredRows,
    columns,
    initialState: {
      columnOrder: ProvisionalReceiptDefaultColumnOrder,
      columnVisibility: ProvisionalReceiptDefaultColumnVisibility,
      sorting: ProvisionalReceiptDefaultSorting,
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

  function setStatusFilter(value: (typeof ProvisionalReceiptStatusFilters)[number]) {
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

export function useProvisionalReceiptCurrency(
  mode: "add" | "edit" | "view",
  currency: string,
  onUpdateField: (key: "currency" | "exchangeRate", value: string) => void,
) {
  const transactionCurrency = useTransactionCurrency();
  const hasEditedCurrency = useRef(false);
  const hasAppliedDefault = useRef(false);

  useEffect(() => {
    if (mode !== "add" || !transactionCurrency.isBaseCurrencyResolved || hasEditedCurrency.current || hasAppliedDefault.current) return;
    hasAppliedDefault.current = true;
    if (currency !== "PHP") return;
    onUpdateField("currency", transactionCurrency.baseCurrencyCode);
    onUpdateField("exchangeRate", "1.00");
  }, [currency, mode, onUpdateField, transactionCurrency.baseCurrencyCode, transactionCurrency.isBaseCurrencyResolved]);

  async function updateCurrency(currencyCode: string) {
    hasEditedCurrency.current = true;
    onUpdateField("currency", currencyCode);
    try {
      const exchangeRate = await transactionCurrency.loadExchangeRate(currencyCode);
      if (exchangeRate != null) onUpdateField("exchangeRate", formatLoadedExchangeRate(exchangeRate));
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Could not load the exchange rate for the selected currency."));
    }
  }

  return { currencyOptions: transactionCurrency.currencyOptions, updateCurrency };
}
