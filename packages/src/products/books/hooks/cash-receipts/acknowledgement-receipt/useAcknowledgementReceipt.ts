"use client";
import { invalidateUsedBankCheckNumbers } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { useCashProcessAssistantPrefill } from "@gr8books/frontend/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill";
import { applyReceiptTransactionPrefill } from "@gr8books/frontend/products/books/data/cash-receipts/official-receipt/OfficialReceiptData";
import { useSearchParams } from "next/navigation";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
} from "@tanstack/react-table";
import { useQueryClient } from "@tanstack/react-query";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { FundsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { PcfRfCountSheetQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/pcf-rf-count-sheet/PcfRfCountSheetQueryKeys";
import toast from "react-hot-toast";
import { calculateAcknowledgementReceiptTotals } from "@gr8books/frontend/products/books/data/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptData";
import { ApproveOwnApprovalStep } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementApi";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import {
  applyCopyFromRecordsToAcknowledgementReceiptForm,
  createBlankAcknowledgementReceiptLineEntry,
  createAcknowledgementReceiptFormValuesFromRecord,
  createAcknowledgementReceiptFormValues,
  AcknowledgementReceiptCopyFromRecords,
  syncAcknowledgementReceiptCheckDetails,
} from "@gr8books/frontend/products/books/data/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptData";
import {
  AcknowledgementReceiptDefaultColumnOrder,
  AcknowledgementReceiptDefaultColumnVisibility,
  AcknowledgementReceiptDefaultSorting,
  AcknowledgementReceiptStatusFilters,
  AcknowledgementReceiptTablePreferencesModuleKey,
  AcknowledgementReceiptTablePreferencesStorageKey,
} from "@gr8books/frontend/products/books/constants/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptConstants";
import { useTablePreferences } from "@gr8books/frontend/shared/hooks/table-preferences/useTablePreferences";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { getPurchaseTransactionNumberSetup } from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import type {
  AcknowledgementReceiptActionMode,
  AcknowledgementReceiptEntryView,
  AcknowledgementReceiptFormValues,
  AcknowledgementReceiptLineEntry,
  AcknowledgementReceiptRecord,
  AcknowledgementReceiptApi,
  AcknowledgementReceiptStoreState,
  AcknowledgementReceiptModuleConfig,
  AcknowledgementReceiptStatus,
} from "@gr8books/frontend/products/books/types/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptTypes";
import { validateAcknowledgementReceiptForm } from "@gr8books/frontend/products/books/validations/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptValidation";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";
import {
  createAcknowledgementReceipt,
  fetchAcknowledgementReceipt,
  fetchAcknowledgementReceiptNumberSuggestion,
  fetchAcknowledgementReceipts,
  mapApiAcknowledgementReceipt,
  updateAcknowledgementReceipt,
  updateAcknowledgementReceiptStatus,
} from "@gr8books/frontend/products/books/services/cash-receipts/acknowledgement-receipt/AcknowledgementReceiptApi";

const DefaultAcknowledgementReceiptApi: AcknowledgementReceiptApi = {
  createReceipt: createAcknowledgementReceipt,
  fetchReceipt: fetchAcknowledgementReceipt,
  fetchReceipts: fetchAcknowledgementReceipts,
  mapApiReceipt: mapApiAcknowledgementReceipt,
  updateReceipt: updateAcknowledgementReceipt,
  updateReceiptStatus: updateAcknowledgementReceiptStatus,
};

export function useAcknowledgementReceiptStore<
  TSelected = AcknowledgementReceiptStoreState,
  TReceipt = Parameters<typeof mapApiAcknowledgementReceipt>[0],
>(selector?: (state: AcknowledgementReceiptStoreState) => TSelected, config: AcknowledgementReceiptModuleConfig<TReceipt> = {}) {
  const receiptLabel = config.receiptLabel ?? "Acknowledgement Receipt";
  const api = (config.api ?? DefaultAcknowledgementReceiptApi) as AcknowledgementReceiptApi<TReceipt>;
  const queryClient = useQueryClient();
  const [receipts, setReceipts] = useState<AcknowledgementReceiptRecord[]>([]);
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
    (receipt: AcknowledgementReceiptRecord, status: AcknowledgementReceiptStatus) => {
      api
        .updateReceiptStatus({ recordId: receipt.id, status })
        .then((updatedReceipt) => {
          setReceipts((currentReceipts) =>
            currentReceipts.map((currentReceipt) => (currentReceipt.id === receipt.id ? updatedReceipt : currentReceipt)),
          );
          setLastSyncedAt(Date.now());
          void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      void invalidateUsedBankCheckNumbers(queryClient);
      void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all });
          toast.success(`${receiptLabel} marked as ${status}.`);
        })
        .catch((error) => {
          toast.error(getApiErrorMessage(error, `Could not update ${receiptLabel} status.`));
        });
    },
    [api, queryClient, receiptLabel],
  );

  const state = useMemo<AcknowledgementReceiptStoreState>(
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

export function useAcknowledgementReceiptActionForm<TReceipt = Parameters<typeof mapApiAcknowledgementReceipt>[0]>(
  mode: AcknowledgementReceiptActionMode,
  recordId?: string,
  onSaved?: (record: AcknowledgementReceiptRecord) => void,
  config: AcknowledgementReceiptModuleConfig<TReceipt> = {},
) {
  const searchParams = useSearchParams();
  const assistantDraft = searchParams.get("assistant") === "1";
  const isSourceDrivenAdd =
    mode === "add" &&
    (assistantDraft || Boolean(searchParams.get("sourceCaNo") || searchParams.get("assistantSourceCode") || searchParams.get("source")));
  const receiptLabel = config.receiptLabel ?? "Acknowledgement Receipt";
  const api = (config.api ?? DefaultAcknowledgementReceiptApi) as AcknowledgementReceiptApi<TReceipt>;
  const queryClient = useQueryClient();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const receiptNumberSetup = useMemo(
    () => getPurchaseTransactionNumberSetup(transactionNumberSetup.setups, "AR", activeBranchId),
    [activeBranchId, transactionNumberSetup.setups],
  );
  const isTransactionNumberReadonly = receiptNumberSetup?.inputMode !== "Manual";
  const [isNotFound, setIsNotFound] = useState(mode !== "add" && !recordId);
  const [entryView, setEntryView] = useState<AcknowledgementReceiptEntryView>("collection");
  const [loadedRecord, setLoadedRecord] = useState<AcknowledgementReceiptRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingSaveAsDraft, setPendingSaveAsDraft] = useState<boolean | null>(null);
  const [values, setValues] = useState<AcknowledgementReceiptFormValues>(() => createAcknowledgementReceiptFormValues());
  const [initialValues, setInitialValues] = useState(values);
  const restoredLocalDraftRef = useRef(false);
  const restoreDraftValues = useCallback((draftValues: AcknowledgementReceiptFormValues) => {
    restoredLocalDraftRef.current = true;
    return draftValues;
  }, []);
  const isDirty =
    mode === "add"
      ? hasModuleDraftChanges(values, initialValues, ["transactionNo"])
      : JSON.stringify(values) !== JSON.stringify(initialValues);
  const draft = useModuleDraft({
    enabled: !isSourceDrivenAdd && (mode === "add" || (mode === "edit" && loadedRecord?.id === recordId)),
    initialValues,
    isDirty,
    key: createModuleDraftKey({ mode, moduleId: "cash-receipts:acknowledgement-receipt", recordId }),
    restoreValues: restoreDraftValues,
    shouldDiscard: mode === "add" ? (draftValues) => Boolean(draftValues.cashAdvanceRefundNo) : undefined,
    setValues,
    values,
  });

  useEffect(() => {
    if (mode !== "add") return;
    if (!isTransactionNumberReadonly) {
      const clearPreview = (current: AcknowledgementReceiptFormValues) =>
        current.receiptNo === current.transactionNo && current.transactionNo?.includes("TMP-")
          ? { ...current, receiptNo: "", transactionNo: "" }
          : current;
      setValues(clearPreview);
      setInitialValues(clearPreview);
      return;
    }
    let isMounted = true;
    const clearNumber = (current: AcknowledgementReceiptFormValues) => ({ ...current, receiptNo: "", transactionNo: "" });
    setValues(clearNumber);
    setInitialValues(clearNumber);
    fetchAcknowledgementReceiptNumberSuggestion(activeBranchId)
      .then((suggestion) => {
        const suggestedNo = suggestion.transactionNo;
        if (isMounted) {
          const applySuggestion = (current: AcknowledgementReceiptFormValues) => ({
            ...current,
            transactionNo: suggestedNo,
            receiptNo: suggestedNo,
          });
          setValues(applySuggestion);
          setInitialValues(applySuggestion);
        }
      })
      .catch(() => {
        if (isMounted) toast.error("Could not load the Acknowledgement Receipt number.");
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
        const nextValues = createAcknowledgementReceiptFormValuesFromRecord(record);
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

  function updateField<Key extends keyof AcknowledgementReceiptFormValues>(key: Key, value: AcknowledgementReceiptFormValues[Key]) {
    if (key === "receiptNo" && mode === "add" && isTransactionNumberReadonly) return;
    setValues((current) => {
      const nextValues = { ...current, [key]: value };
      if (key === "receiptNo" && mode === "add") nextValues.transactionNo = String(value);

      if (key === "isMultiCheckNumber") {
        return syncAcknowledgementReceiptCheckDetails({
          ...nextValues,
          checkNo: "",
          checkDate: "",
          lineEntries: current.lineEntries.map((entry) => ({ ...entry, checkNo: "", checkDate: "" })),
        });
      }

      if (key === "partyCode" || key === "customerName") {
        return syncAcknowledgementReceiptPartyDetails(nextValues);
      }

      return isCheckDetailField(key) ? syncAcknowledgementReceiptCheckDetails(nextValues) : nextValues;
    });
  }

  function updateLineEntries(lineEntries: AcknowledgementReceiptLineEntry[]) {
    setValues((current) => syncAcknowledgementReceiptCheckDetails({ ...current, lineEntries }));
  }

  function updateFirstLineEntry(updates: Partial<AcknowledgementReceiptLineEntry>) {
    setValues((current) => {
      const firstLineEntry = current.lineEntries[0] ?? createBlankAcknowledgementReceiptLineEntry();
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
    if (mode === "add") draft.suspend();

    const availableCopyRecords = config.copyFromRecords ?? AcknowledgementReceiptCopyFromRecords;
    const selectedRecords = availableCopyRecords.filter((record) => recordIds.includes(record.id));
    if (selectedRecords.length > 1 && selectedRecords.some((record) => record.fundId || record.pcfRfCountSheetId)) {
      toast.error("Select one fund or Count Sheet per receipt.");
      return;
    }

    if (selectedRecords.some((record) => record.cashAdvanceRefundNo) && selectedRecords.length !== 1) {
      toast.error("Create a separate receipt for one Cash Advance refund.");
      return;
    }

    if (selectedRecords.length > 0) {
      setValues((current) => applyCopyFromRecordsToAcknowledgementReceiptForm(current, selectedRecords));
    } else {
      setValues((current) => ({
        ...current,
        fundId: null,
        fundReturnPurpose: null,
        pcfRfCountSheetId: null,
        referenceNo: recordIds.join(", "),
        lineEntries: current.lineEntries.length ? current.lineEntries : [createBlankAcknowledgementReceiptLineEntry()],
      }));
    }
    toast.success("Copied receipt source details.");
  }

  function requestSubmit(saveAsDraft: boolean) {
    if (isSubmitting) return;
    const validation = validateAcknowledgementReceiptForm(syncAcknowledgementReceiptCheckDetails(values), saveAsDraft);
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
      toast.error("Wait for the receipt to load before saving.");
      return;
    }
    const syncedValues = syncAcknowledgementReceiptCheckDetails(values);
    const validation = validateAcknowledgementReceiptForm(syncedValues, saveAsDraft);
    if (!validation.isValid) {
      toast.error(validation.message ?? "Please fill in all required fields correctly.");
      return;
    }

    setIsSubmitting(true);
    try {
      let nextRecord = loadedRecord
        ? await api.updateReceipt({ ...loadedRecord, formValues: syncedValues })
        : await api.createReceipt(syncedValues);

      if (!saveAsDraft && nextRecord.status === "Draft") {
        try {
          nextRecord = await api.updateReceiptStatus({ recordId: nextRecord.id, status: "For Approval" });
        } catch (caughtError) {
          setLoadedRecord(nextRecord);
          const nextValues = createAcknowledgementReceiptFormValuesFromRecord(nextRecord);
          setValues(nextValues);
          setInitialValues(nextValues);
          if (mode === "add") draft.suspend();
          else draft.clearDraft();
          toast.error(`${getApiErrorMessage(caughtError, "It could not be sent for approval.")} ${receiptLabel} was saved as a draft; correct or cancel it.`);
          onSaved?.(nextRecord);
          return;
        }
      }
      if (approveNow && nextRecord.status === "For Approval") {
        const ownApproval = await ApproveOwnApprovalStep({
          moduleCode: "AR", referenceId: nextRecord.id, amount: calculateAcknowledgementReceiptTotals(syncedValues.lineEntries).grossReceipt, branchUnitId: activeBranchId,
        });
        if (ownApproval.error) toast.error(getApiErrorMessage(ownApproval.error, "Saved for approval, but your approval could not be recorded."));
        if (ownApproval.approved) nextRecord = await api.fetchReceipt(nextRecord.id, { branchUnitId: activeBranchId ?? undefined });
      }

      setLoadedRecord(nextRecord);
      const nextValues = createAcknowledgementReceiptFormValuesFromRecord(nextRecord);
      setValues(nextValues);
      setInitialValues(nextValues);
      draft.clearDraft();
      void queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      void invalidateUsedBankCheckNumbers(queryClient);
      void queryClient.invalidateQueries({ queryKey: PcfRfCountSheetQueryKeys.all });
      toast.success(
        nextRecord.status === "For Approval"
          ? `${receiptLabel} submitted for approval.`
          : `${receiptLabel} ${mode === "edit" ? "updated" : "created"} successfully.`,
      );
      onSaved?.(nextRecord);
      return nextRecord;
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, `Could not save ${receiptLabel}.`));
    } finally {
      setIsSubmitting(false);
    }
  }

  useCashProcessAssistantPrefill("AR", mode === "add", setValues, applyReceiptTransactionPrefill);
  return {
    applyCopyFrom,
    isTransactionNumberReadonly,
    discardDraft: draft.discardDraft,
    entryView,
    hasDiscardableChanges: isDirty,
    isNotFound,
    setEntryView,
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

function isCheckDetailField(key: keyof AcknowledgementReceiptFormValues) {
  return key === "bankName" || key === "checkDate" || key === "checkNo";
}

function syncAcknowledgementReceiptPartyDetails(values: AcknowledgementReceiptFormValues): AcknowledgementReceiptFormValues {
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

export function useAcknowledgementReceiptTable(receipts: AcknowledgementReceiptRecord[]) {
  const { columnOrder, columnVisibility, sorting, setColumnOrder, setColumnVisibility, setSorting } = useTablePreferences({
    defaultColumnOrder: AcknowledgementReceiptDefaultColumnOrder,
    defaultColumnVisibility: AcknowledgementReceiptDefaultColumnVisibility,
    defaultSorting: AcknowledgementReceiptDefaultSorting,
    moduleKey: AcknowledgementReceiptTablePreferencesModuleKey,
    storageKey: AcknowledgementReceiptTablePreferencesStorageKey,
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
  const [statusFilter, setStatusFilterState] = useState<(typeof AcknowledgementReceiptStatusFilters)[number]>("all");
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
  const columns = useMemo<ColumnDef<AcknowledgementReceiptRecord>[]>(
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
      columnOrder: AcknowledgementReceiptDefaultColumnOrder,
      columnVisibility: AcknowledgementReceiptDefaultColumnVisibility,
      sorting: AcknowledgementReceiptDefaultSorting,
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

  function setStatusFilter(value: (typeof AcknowledgementReceiptStatusFilters)[number]) {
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

export function useAcknowledgementReceiptCurrency(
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
