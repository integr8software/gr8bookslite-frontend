"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import {
  applyCopyFromRecordsToOfficialReceiptForm,
  createBlankOfficialReceiptLineEntry,
  createOfficialReceiptFormValuesFromRecord,
  createOfficialReceiptFormValues,
  OfficialReceiptCopyFromRecords,
  syncOfficialReceiptCheckDetails,
} from "@gr8books/frontend/products/books/data/cash-receipt/official-receipt/OfficialReceiptData";
import { OfficialReceiptStatusFilters } from "@gr8books/frontend/products/books/constants/cash-receipt/official-receipt/OfficialReceiptConstants";
import {
  buildJournalVoucherCopyFromRecords,
  JournalVoucherCopyFromSource,
} from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherCopyFromData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { fetchJournalVoucherCopyFromCandidates } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import type {
  OfficialReceiptActionMode,
  OfficialReceiptCopyFromRecord,
  OfficialReceiptEntryView,
  OfficialReceiptFormValues,
  OfficialReceiptLineEntry,
  OfficialReceiptRecord,
  OfficialReceiptStatus,
} from "@gr8books/frontend/products/books/types/cash-receipt/official-receipt/OfficialReceiptTypes";
import { validateOfficialReceiptForm } from "@gr8books/frontend/products/books/validations/cash-receipt/official-receipt/OfficialReceiptValidation";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  createOfficialReceipt,
  fetchOfficialReceipt,
  fetchOfficialReceiptNumberSuggestion,
  fetchOfficialReceipts,
  mapApiOfficialReceipt,
  updateOfficialReceipt,
  updateOfficialReceiptStatus,
} from "@gr8books/frontend/products/books/services/cash-receipt/official-receipt/OfficialReceiptApi";

type OfficialReceiptListResponse<TReceipt> = {
  receipts: TReceipt[];
};

type OfficialReceiptListQuery = Parameters<typeof fetchOfficialReceipts>[0];

type OfficialReceiptApi<TReceipt = Parameters<typeof mapApiOfficialReceipt>[0]> = {
  createReceipt: typeof createOfficialReceipt;
  fetchReceipt: typeof fetchOfficialReceipt;
  fetchReceipts: (query?: OfficialReceiptListQuery) => Promise<OfficialReceiptListResponse<TReceipt>>;
  mapApiReceipt: (receipt: TReceipt) => OfficialReceiptRecord;
  updateReceipt: typeof updateOfficialReceipt;
  updateReceiptStatus: typeof updateOfficialReceiptStatus;
};

const DefaultOfficialReceiptApi: OfficialReceiptApi = {
  createReceipt: createOfficialReceipt,
  fetchReceipt: fetchOfficialReceipt,
  fetchReceipts: fetchOfficialReceipts,
  mapApiReceipt: mapApiOfficialReceipt,
  updateReceipt: updateOfficialReceipt,
  updateReceiptStatus: updateOfficialReceiptStatus,
};

type OfficialReceiptStoreState = {
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  receipts: OfficialReceiptRecord[];
  refreshRecords: () => void;
  updateReceiptStatus: (receipt: OfficialReceiptRecord, status: OfficialReceiptStatus) => void;
};

export type OfficialReceiptModuleConfig<TReceipt = Parameters<typeof mapApiOfficialReceipt>[0]> = {
  api?: OfficialReceiptApi<TReceipt>;
  copyFromRecords?: OfficialReceiptCopyFromRecord[];
  receiptLabel?: string;
  storageKey?: string;
};

export function useOfficialReceiptStore<TSelected = OfficialReceiptStoreState, TReceipt = Parameters<typeof mapApiOfficialReceipt>[0]>(
  selector?: (state: OfficialReceiptStoreState) => TSelected,
  config: OfficialReceiptModuleConfig<TReceipt> = {},
) {
  const receiptLabel = config.receiptLabel ?? "Official receipt";
  const api = (config.api ?? DefaultOfficialReceiptApi) as OfficialReceiptApi<TReceipt>;
  const [receipts, setReceipts] = useState<OfficialReceiptRecord[]>([]);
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
          toast.error(`Could not load ${receiptLabel.toLowerCase()} records from the backend.`);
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
    (receipt: OfficialReceiptRecord, status: OfficialReceiptStatus) => {
      api
        .updateReceiptStatus({ recordId: receipt.id, status })
        .then((updatedReceipt) => {
          setReceipts((currentReceipts) =>
            currentReceipts.map((currentReceipt) => (currentReceipt.id === receipt.id ? updatedReceipt : currentReceipt)),
          );
          setLastSyncedAt(Date.now());
          toast.success(`${receiptLabel} marked as ${status}.`);
        })
        .catch(() => {
          toast.error(`Could not update ${receiptLabel.toLowerCase()} status.`);
        });
    },
    [api, receiptLabel],
  );

  const state = useMemo<OfficialReceiptStoreState>(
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

export function useOfficialReceiptActionForm<TReceipt = Parameters<typeof mapApiOfficialReceipt>[0]>(
  mode: OfficialReceiptActionMode,
  recordId?: string,
  onSaved?: (record: OfficialReceiptRecord) => void,
  config: OfficialReceiptModuleConfig<TReceipt> = {},
) {
  const receiptLabel = config.receiptLabel ?? "Official receipt";
  const api = (config.api ?? DefaultOfficialReceiptApi) as OfficialReceiptApi<TReceipt>;
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const [isNotFound, setIsNotFound] = useState(mode !== "add" && !recordId);
  const [entryView, setEntryView] = useState<OfficialReceiptEntryView>("collection");
  const [loadedRecord, setLoadedRecord] = useState<OfficialReceiptRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [values, setValues] = useState<OfficialReceiptFormValues>(() => createOfficialReceiptFormValues());

  useEffect(() => {
    if (mode !== "add") return;
    let isMounted = true;
    fetchOfficialReceiptNumberSuggestion(activeBranchId)
      .then(({ transactionNo }) => {
        if (isMounted) setValues((current) => (current.receiptNo ? current : { ...current, receiptNo: transactionNo }));
      })
      .catch(() => {
        if (isMounted) toast.error("Could not load the official receipt number.");
      });
    return () => {
      isMounted = false;
    };
  }, [activeBranchId, mode]);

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
        setValues(createOfficialReceiptFormValuesFromRecord(record));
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
  }, [api, mode, receiptLabel, recordId]);

  function updateField<Key extends keyof OfficialReceiptFormValues>(key: Key, value: OfficialReceiptFormValues[Key]) {
    setValues((current) => {
      const nextValues = { ...current, [key]: value };

      if (key === "isMultiCheckNumber") {
        return syncOfficialReceiptCheckDetails({
          ...nextValues,
          checkNo: "",
          checkDate: "",
          lineEntries: current.lineEntries.map((entry) => ({ ...entry, checkNo: "", checkDate: "" })),
        });
      }

      if (key === "partyCode" || key === "customerName") {
        return syncOfficialReceiptPartyDetails(nextValues);
      }

      return isCheckDetailField(key) ? syncOfficialReceiptCheckDetails(nextValues) : nextValues;
    });
  }

  function updateLineEntries(lineEntries: OfficialReceiptLineEntry[]) {
    setValues((current) => ({ ...current, lineEntries }));
  }

  function updateFirstLineEntry(updates: Partial<OfficialReceiptLineEntry>) {
    setValues((current) => {
      const firstLineEntry = current.lineEntries[0] ?? createBlankOfficialReceiptLineEntry();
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

    const availableCopyRecords = config.copyFromRecords ?? OfficialReceiptCopyFromRecords;
    const selectedRecords = availableCopyRecords.filter((record) => recordIds.includes(record.id));

    if (selectedRecords.length > 0) {
      setValues((current) => applyCopyFromRecordsToOfficialReceiptForm(current, selectedRecords));
    } else {
      setValues((current) => ({
        ...current,
        referenceNo: recordIds.join(", "),
        lineEntries: current.lineEntries.length ? current.lineEntries : [createBlankOfficialReceiptLineEntry()],
      }));
    }
    toast.success("Copied receipt source details.");
  }

  async function submitReceipt(saveAsDraft = false) {
    if (isSubmitting) return;
    const syncedValues = syncOfficialReceiptCheckDetails(values);
    if (!saveAsDraft) {
      const validation = validateOfficialReceiptForm(syncedValues);
      if (!validation.isValid) {
        toast.error(validation.message ?? "Review the official receipt details.");
        return;
      }
    }

    setIsSubmitting(true);
    try {
      let nextRecord = mode === "edit" && loadedRecord
        ? await api.updateReceipt({ ...loadedRecord, formValues: syncedValues })
        : await api.createReceipt(syncedValues);

      if (!saveAsDraft && nextRecord.status === "Draft") {
        try {
          nextRecord = await api.updateReceiptStatus({ recordId: nextRecord.id, status: "For Approval" });
        } catch {
          setLoadedRecord(nextRecord);
          setValues(createOfficialReceiptFormValuesFromRecord(nextRecord));
          toast.error(`${receiptLabel} was saved as a draft, but could not be sent for approval.`);
          return;
        }
      }

      setLoadedRecord(nextRecord);
      setValues(createOfficialReceiptFormValuesFromRecord(nextRecord));
      toast.success(saveAsDraft
        ? `${receiptLabel} ${mode === "edit" ? "updated" : "saved"} as a draft.`
        : `${receiptLabel} ${mode === "edit" ? "updated" : "saved"} and submitted for approval.`);
      onSaved?.(nextRecord);
    } catch {
      toast.error(`Could not save ${receiptLabel}.`);
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    applyCopyFrom,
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

export function useOfficialReceiptJournalVoucherCopyFrom(isReadonly: boolean) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const query = useQuery({
    queryKey: JournalVoucherQueryKeys.copyFromCandidates("official-receipt", activeCompanyId, activeBranchId),
    queryFn: () =>
      fetchJournalVoucherCopyFromCandidates({
        branchUnitId: activeBranchId,
        target: "official-receipt",
      }),
    enabled: activeCompanyId !== null && activeBranchId !== null && !isReadonly,
  });
  const records = useMemo(() => buildJournalVoucherCopyFromRecords(query.data ?? []) as OfficialReceiptCopyFromRecord[], [query.data]);

  return {
    error: query.error,
    isEmpty: query.isSuccess && records.length === 0,
    isError: query.isError,
    isLoading: query.isLoading,
    records,
    source: JournalVoucherCopyFromSource,
  };
}

function isCheckDetailField(key: keyof OfficialReceiptFormValues) {
  return key === "bankName" || key === "checkDate" || key === "checkNo";
}

function syncOfficialReceiptPartyDetails(values: OfficialReceiptFormValues): OfficialReceiptFormValues {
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

export function useOfficialReceiptTable(receipts: OfficialReceiptRecord[]) {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    partyCode: false,
    currency: false,
    exchangeRate: false,
    remarks: false,
    createdBy: false,
    createdAt: false,
    updatedBy: false,
    updatedAt: false,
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
  const [sorting, setSorting] = useState<SortingState>([{ id: "receiptDate", desc: true }]);
  const [statusFilter, setStatusFilterState] = useState<(typeof OfficialReceiptStatusFilters)[number]>("all");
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
  const columns = useMemo<ColumnDef<OfficialReceiptRecord>[]>(
    () => [
      {
        id: "receiptNo",
        accessorKey: "receiptNo",
        header: "Receipt No.",
        sortingFn: "alphanumeric",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "receiptDate",
        accessorKey: "receiptDate",
        header: "Receipt Date",
        sortingFn: "datetime",
        meta: { className: "w-[10rem]" },
      },
      {
        id: "partyCode",
        accessorKey: "partyCode",
        header: "Party Code",
        sortingFn: "alphanumeric",
        meta: { className: "w-[12rem]" },
      },
      {
        id: "customerName",
        accessorKey: "customerName",
        header: "Party Name",
        sortingFn: "alphanumeric",
        meta: { className: "w-[18rem]" },
      },
      {
        id: "paymentMethod",
        accessorFn: (receipt) => receipt.formValues?.paymentType ?? "",
        header: "Payment Method",
        sortingFn: "alphanumeric",
        meta: { className: "w-[13rem]" },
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
        meta: { className: "w-[12rem] text-center" },
      },
    ],
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
  const table = useReactTable({
    data: filteredRows,
    columns,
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

  function setStatusFilter(value: (typeof OfficialReceiptStatusFilters)[number]) {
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

export function useOfficialReceiptCurrency(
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
    } catch {
      toast.error("Could not load the exchange rate for the selected currency.");
    }
  }

  return { currencyOptions: transactionCurrency.currencyOptions, updateCurrency };
}
