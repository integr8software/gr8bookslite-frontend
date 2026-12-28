"use client";
import { invalidateUsedBankCheckNumbers } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { useCashProcessAssistantPrefill } from "@gr8books/frontend/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill";
import { applyReceiptTransactionPrefill } from "@gr8books/frontend/products/books/data/cash-receipts/official-receipt/OfficialReceiptData";
import { useSearchParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { FundsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";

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
import { calculateCollectionReceiptTotals } from "@gr8books/frontend/products/books/data/cash-receipts/collection-receipt/CollectionReceiptData";
import { ApproveOwnApprovalStep } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import {
  applyCopyFromRecordsToCollectionReceiptForm,
  createBlankCollectionReceiptLineEntry,
  createCollectionReceiptFormValuesFromRecord,
  createCollectionReceiptFormValues,
  CollectionReceiptCopyFromRecords,
  syncCollectionReceiptCheckDetails,
} from "@gr8books/frontend/products/books/data/cash-receipts/collection-receipt/CollectionReceiptData";
import {
  CollectionReceiptDefaultColumnOrder,
  CollectionReceiptDefaultColumnVisibility,
  CollectionReceiptDefaultSorting,
  CollectionReceiptStatusFilters,
  CollectionReceiptTablePreferencesModuleKey,
  CollectionReceiptTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import type {
  CollectionReceiptActionMode,
  CollectionReceiptCopyFromRecord,
  CollectionReceiptFormValues,
  CollectionReceiptLineEntry,
  CollectionReceiptRecord,
  CollectionReceiptApi,
  CollectionReceiptStoreState,
  CollectionReceiptModuleConfig,
  CollectionReceiptStatus,
} from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";
import { validateCollectionReceiptForm } from "@gr8books/frontend/products/books/validations/cash-receipts/collection-receipt/CollectionReceiptValidation";
import { getPurchaseTransactionNumberSetup } from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  createCollectionReceipt,
  fetchCollectionReceipt,
  fetchCollectionReceiptNumberSuggestion,
  fetchCollectionReceipts,
  mapApiCollectionReceipt,
  updateCollectionReceipt,
  updateCollectionReceiptStatus,
} from "@gr8books/frontend/products/books/services/cash-receipts/collection-receipt/CollectionReceiptApi";

const CollectionReceiptAddMode = "add";

const DefaultCollectionReceiptApi: CollectionReceiptApi = {
  createReceipt: createCollectionReceipt,
  fetchReceipt: fetchCollectionReceipt,
  fetchReceipts: fetchCollectionReceipts,
  mapApiReceipt: mapApiCollectionReceipt,
  updateReceipt: updateCollectionReceipt,
  updateReceiptStatus: updateCollectionReceiptStatus,
};

export function useCollectionReceiptStore<
  TSelected = CollectionReceiptStoreState,
  TReceipt = Parameters<typeof mapApiCollectionReceipt>[0],
>(selector?: (state: CollectionReceiptStoreState) => TSelected, config: CollectionReceiptModuleConfig<TReceipt> = {}) {
  const queryClient = useQueryClient();
  const receiptLabel = config.receiptLabel ?? "Collection Receipt";
  const api = (config.api ?? DefaultCollectionReceiptApi) as CollectionReceiptApi<TReceipt>;
  const [receipts, setReceipts] = useState<CollectionReceiptRecord[]>([]);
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
    (receipt: CollectionReceiptRecord, status: CollectionReceiptStatus) => {
      api
        .updateReceiptStatus({ recordId: receipt.id, status })
        .then((updatedReceipt) => {
          void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      void invalidateUsedBankCheckNumbers(queryClient);
      void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all });
          setReceipts((currentReceipts) =>
            currentReceipts.map((currentReceipt) => (currentReceipt.id === receipt.id ? updatedReceipt : currentReceipt)),
          );
          setLastSyncedAt(Date.now());
          toast.success(`${receiptLabel} marked as ${status}.`);
        })
        .catch((error) => {
          toast.error(getApiErrorMessage(error, `Could not update ${receiptLabel} status.`));
        });
    },
    [api, receiptLabel, queryClient],
  );

  const state = useMemo<CollectionReceiptStoreState>(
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

export function useCollectionReceiptActionForm<TReceipt = Parameters<typeof mapApiCollectionReceipt>[0]>(
  mode: CollectionReceiptActionMode,
  recordId?: string,
  onSaved?: (record: CollectionReceiptRecord) => void,
  config: CollectionReceiptModuleConfig<TReceipt> = {},
) {
  const searchParams = useSearchParams();
  const assistantDraft = searchParams.get("assistant") === "1";
  const isSourceDrivenAdd =
    mode === CollectionReceiptAddMode &&
    (assistantDraft || Boolean(searchParams.get("sourceCaNo") || searchParams.get("assistantSourceCode") || searchParams.get("source")));
  const queryClient = useQueryClient();
  const receiptLabel = config.receiptLabel ?? "Collection Receipt";
  const transactionNumberCode = config.transactionNumberCode ?? "CR";
  const api = (config.api ?? DefaultCollectionReceiptApi) as CollectionReceiptApi<TReceipt>;
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const receiptNumberSetup = useMemo(
    () => getPurchaseTransactionNumberSetup(transactionNumberSetup.setups, transactionNumberCode, activeBranchId),
    [activeBranchId, transactionNumberCode, transactionNumberSetup.setups],
  );
  const isTransactionNumberReadonly = receiptNumberSetup?.inputMode !== "Manual";
  const [isNotFound, setIsNotFound] = useState(mode !== CollectionReceiptAddMode && !recordId);
  const [loadedRecord, setLoadedRecord] = useState<CollectionReceiptRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingSaveAsDraft, setPendingSaveAsDraft] = useState<boolean | null>(null);
  const [values, setValues] = useState<CollectionReceiptFormValues>(() => createCollectionReceiptFormValues());
  const [initialValues, setInitialValues] = useState(values);
  const restoredLocalDraftRef = useRef(false);
  const restoreDraftValues = useCallback((draftValues: CollectionReceiptFormValues) => {
    restoredLocalDraftRef.current = true;
    return draftValues;
  }, []);
  const isDirty =
    mode === CollectionReceiptAddMode
      ? hasModuleDraftChanges(values, initialValues, ["transactionNo"])
      : JSON.stringify(values) !== JSON.stringify(initialValues);
  const draft = useModuleDraft({
    enabled: !isSourceDrivenAdd && (mode === CollectionReceiptAddMode || (mode === "edit" && loadedRecord?.id === recordId)),
    initialValues,
    isDirty,
    key: createModuleDraftKey({ mode, moduleId: "cash-receipts:collection-receipt", recordId }),
    restoreValues: restoreDraftValues,
    shouldDiscard: mode === CollectionReceiptAddMode ? (draftValues) => Boolean(draftValues.cashAdvanceRefundNo) : undefined,
    setValues,
    values,
  });

  useEffect(() => {
    if (mode !== CollectionReceiptAddMode) return;
    if (!isTransactionNumberReadonly) {
      const clearPreview = (current: CollectionReceiptFormValues) =>
        current.receiptNo === current.transactionNo && current.transactionNo?.includes("TMP-")
          ? { ...current, receiptNo: "", transactionNo: "" }
          : current;
      setValues(clearPreview);
      setInitialValues(clearPreview);
      return;
    }
    let isMounted = true;
    const clearNumber = (current: CollectionReceiptFormValues) => ({ ...current, receiptNo: "", transactionNo: "" });
    setValues(clearNumber);
    setInitialValues(clearNumber);
    fetchCollectionReceiptNumberSuggestion(activeBranchId)
      .then((suggestion) => {
        if (isMounted) {
          const receiptNo = suggestion.transactionNo;
          const applySuggestion = (current: CollectionReceiptFormValues) => ({ ...current, transactionNo: receiptNo, receiptNo });
          setValues(applySuggestion);
          setInitialValues(applySuggestion);
        }
      })
      .catch(() => {
        if (isMounted) toast.error("Could not load the Collection Receipt number.");
      });
    return () => {
      isMounted = false;
    };
  }, [activeBranchId, mode, isTransactionNumberReadonly]);

  useEffect(() => {
    if (mode === CollectionReceiptAddMode || !recordId) {
      return;
    }

    let isMounted = true;

    api
      .fetchReceipt(recordId)
      .then((record) => {
        if (!isMounted) return;
        setIsNotFound(false);
        setLoadedRecord(record);
        const nextValues = createCollectionReceiptFormValuesFromRecord(record);
        setValues(nextValues);
        setInitialValues(nextValues);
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

  function updateField<Key extends keyof CollectionReceiptFormValues>(key: Key, value: CollectionReceiptFormValues[Key]) {
    if (key === "receiptNo" && mode === "add" && isTransactionNumberReadonly) return;
    setValues((current) => {
      const nextValues = { ...current, [key]: value };
      if (key === "receiptNo" && mode === "add") nextValues.transactionNo = String(value);

      if (key === "isMultiCheckNumber") {
        return syncCollectionReceiptCheckDetails({
          ...nextValues,
          checkNo: "",
          checkDate: "",
          lineEntries: current.lineEntries.map((entry) => ({ ...entry, checkNo: "", checkDate: "" })),
        });
      }

      if (key === "partyCode" || key === "customerName") {
        return syncCollectionReceiptPartyDetails(nextValues);
      }

      return isCheckDetailField(key) ? syncCollectionReceiptCheckDetails(nextValues) : nextValues;
    });
  }

  function updateLineEntries(lineEntries: CollectionReceiptLineEntry[]) {
    setValues((current) => syncCollectionReceiptCheckDetails({ ...current, lineEntries }));
  }

  function updateFirstLineEntry(updates: Partial<CollectionReceiptLineEntry>) {
    setValues((current) => {
      const firstLineEntry = current.lineEntries[0] ?? createBlankCollectionReceiptLineEntry();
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
    if (mode === CollectionReceiptAddMode) draft.suspend();

    const availableCopyRecords = config.copyFromRecords ?? CollectionReceiptCopyFromRecords;
    const selectedRecords = availableCopyRecords.filter((record) => recordIds.includes(record.id));
    if (selectedRecords.length > 1 && selectedRecords.some((record) => record.fundId || record.pcfRfCountSheetId)) {
      toast.error("Select one fund or Count Sheet per receipt.");
      return;
    }

    if (selectedRecords.length > 0) {
      setValues((current) => applyCopyFromRecordsToCollectionReceiptForm(current, selectedRecords));
    } else {
      setValues((current) => ({
        ...current,
        fundId: null,
        fundReturnPurpose: null,
        pcfRfCountSheetId: null,
        referenceNo: recordIds.join(", "),
        cashAdvanceRefundNo: "",
        cashAdvanceRefundId: "",
        lineEntries: current.lineEntries.length ? current.lineEntries : [createBlankCollectionReceiptLineEntry()],
      }));
    }
    toast.success("Copied receipt source details.");
  }

  function requestSubmit(saveAsDraft: boolean) {
    if (isSubmitting) return;
    const validation = validateCollectionReceiptForm(syncCollectionReceiptCheckDetails(values), saveAsDraft);
    if (!validation.isValid) {
      toast.error(validation.message ?? "Please fill in all required fields correctly.");
      return;
    }
    setPendingSaveAsDraft(saveAsDraft);
  }

  /** approveNow: the final approver chose Save and Approve (decision 2026-12-22). */
  async function confirmSubmit(approveNow = false) {
    if (pendingSaveAsDraft === null) return;
    await submitReceipt(pendingSaveAsDraft, approveNow);
    setPendingSaveAsDraft(null);
  }

  async function submitReceipt(saveAsDraft = false, approveNow = false) {
    if (isSubmitting) return;
    if (mode === "edit" && !loadedRecord) {
      toast.error(`Wait for the ${receiptLabel} to load before saving.`);
      return;
    }
    const syncedValues = syncCollectionReceiptCheckDetails(values);
    const validation = validateCollectionReceiptForm(syncedValues, saveAsDraft);
    if (!validation.isValid) {
      toast.error(validation.message ?? "Please fill in all required fields correctly.");
      return;
    }

    setIsSubmitting(true);
    try {
      let nextRecord = loadedRecord
        ? await api.updateReceipt({
            ...loadedRecord,
            formValues: syncedValues,
          })
        : await api.createReceipt(syncedValues);

      if (!saveAsDraft && nextRecord.status === "Draft") {
        try {
          nextRecord = await api.updateReceiptStatus({ recordId: nextRecord.id, status: "For Approval" });
        } catch (caughtError) {
          setLoadedRecord(nextRecord);
          const nextValues = createCollectionReceiptFormValuesFromRecord(nextRecord);
          setValues(nextValues);
          setInitialValues(nextValues);
          if (mode === CollectionReceiptAddMode) draft.suspend();
          else draft.clearDraft();
          toast.error(`${getApiErrorMessage(caughtError, "It could not be sent for approval.")} ${receiptLabel} was saved as a draft; correct or cancel it.`);
          onSaved?.(nextRecord);
          return;
        }
      }
      if (approveNow && nextRecord.status === "For Approval") {
        const ownApproval = await ApproveOwnApprovalStep({
          moduleCode: "CR", referenceId: nextRecord.id, amount: calculateCollectionReceiptTotals(syncedValues.lineEntries).grossReceipt, branchUnitId: activeBranchId,
        });
        if (ownApproval.error) toast.error(getApiErrorMessage(ownApproval.error, "Saved for approval, but your approval could not be recorded."));
        if (ownApproval.approved) nextRecord = await api.fetchReceipt(nextRecord.id, { branchUnitId: activeBranchId ?? undefined });
      }

      setLoadedRecord(nextRecord);
      const nextValues = createCollectionReceiptFormValuesFromRecord(nextRecord);
      setValues(nextValues);
      setInitialValues(nextValues);
      draft.clearDraft();

      toast.success(
        nextRecord.status === "For Approval"
          ? `${receiptLabel} submitted for approval.`
          : `${receiptLabel} ${mode === "edit" ? "updated" : "created"} successfully.`,
      );
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      void invalidateUsedBankCheckNumbers(queryClient);
      void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all });
      onSaved?.(nextRecord);
      return nextRecord;
    } catch (error) {
      toast.error(getApiErrorMessage(error, `Could not save ${receiptLabel}.`));
    } finally {
      setIsSubmitting(false);
    }
  }

  useCashProcessAssistantPrefill("CR", mode === "add", setValues, applyReceiptTransactionPrefill);
  return {
    applyCopyFrom,
    isTransactionNumberReadonly,
    discardDraft: draft.discardDraft,
    hasDiscardableChanges: isDirty,
    isNotFound,
    submitReceipt,
    requestSubmit,
    restoredLocalDraftRef,
    saveLocalDraft: draft.saveDraft,
    confirmSubmit,
    pendingSaveAsDraft,
    closeSaveDialog: () => setPendingSaveAsDraft(null),
    isSubmitting,
    updateFirstLineEntry,
    updateField,
    updateLineEntries,
    values,
  };
}

function isCheckDetailField(key: keyof CollectionReceiptFormValues) {
  return key === "bankName" || key === "checkDate" || key === "checkNo";
}

function syncCollectionReceiptPartyDetails(values: CollectionReceiptFormValues): CollectionReceiptFormValues {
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

export function useCollectionReceiptTable(receipts: CollectionReceiptRecord[]) {
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: CollectionReceiptDefaultColumnOrder,
    defaultColumnVisibility: CollectionReceiptDefaultColumnVisibility,
    defaultSorting: CollectionReceiptDefaultSorting,
    moduleKey: CollectionReceiptTablePreferencesModuleKey,
    storageKey: CollectionReceiptTablePreferencesStorageKey,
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
  const [statusFilter, setStatusFilterState] = useState<(typeof CollectionReceiptStatusFilters)[number]>("all");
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
  const columns = useMemo<ColumnDef<CollectionReceiptRecord>[]>(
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
      columnOrder: CollectionReceiptDefaultColumnOrder,
      columnVisibility: CollectionReceiptDefaultColumnVisibility,
      sorting: CollectionReceiptDefaultSorting,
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

  function setStatusFilter(value: (typeof CollectionReceiptStatusFilters)[number]) {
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

export function useCollectionReceiptCurrency(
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
