"use client";
import { useCashProcessAssistantPrefill } from "@gr8books/frontend/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill";
import { recordOwnApprovalAfterSave } from "@gr8books/frontend/products/books/hooks/approval-management/recordOwnApprovalAfterSave";
import { applyRevolvingFundTransactionPrefill, hasRevolvingFundReleaseAccess } from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund/RevolvingFundData";

import { RevolvingFundActionModes, RevolvingFundStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  calculateRevolvingFundItemTaxFields,
  calculateRevolvingFundTotals,
  createBlankRevolvingFundItem,
  createRevolvingFundFormValues,
  formatRevolvingFundAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund/RevolvingFundData";
import { applyRevolvingFundCopyDocuments, type RevolvingFundCopyDocument } from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund/RevolvingFundCopyFromData";
import type {
  RevolvingFundActionMode,
  RevolvingFundActionTab,
  RevolvingFundFormErrors,
  RevolvingFundFormValues,
  RevolvingFundItem,
  RevolvingFundRecord,
  RevolvingFundStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import { validateRevolvingFundForm } from "@gr8books/frontend/products/books/validations/cash-disbursements/revolving-fund/RevolvingFundValidation";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import {
  createRevolvingFundApi,
  fetchNextRevolvingFundNo,
  fetchRevolvingFundById,
  updateRevolvingFundApi,
  updateRevolvingFundStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund/RevolvingFundApi";
import { RevolvingFundQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund/RevolvingFundQueryKeys";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { FundsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { releaseRevolvingFundCashApi, undoRevolvingFundCashReleaseApi } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund/RevolvingFundApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { GetAuthProfileAccess, ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { useTransactionNumberInputMode } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";

export function useRevolvingFundActionPage(options: { mode: RevolvingFundActionMode; onSaved?: () => void }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hasApprovalSetup = useHasActiveApprovalWorkflow("RF");
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { isManual: isTransactionNumberManual } = useTransactionNumberInputMode("RF", activeBranchId);
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const transactionCurrency = useTransactionCurrency();
  const params = useParams<{ recordId?: string }>();
  const { mode } = options;
  const isReadonly = mode === RevolvingFundActionModes.View;

  const recordQuery = useQuery({
    queryKey: RevolvingFundQueryKeys.record(params.recordId),
    queryFn: () => fetchRevolvingFundById(params.recordId!),
    enabled: Boolean(params.recordId) && mode !== RevolvingFundActionModes.Add,
  });

  const record = recordQuery.data;
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);

  const [values, setValues] = useState<RevolvingFundFormValues>(() =>
    createRevolvingFundFormValues(record, "", transactionCurrency.baseCurrencyCode, taxCodes),
  );
  const [errors, setErrors] = useState<RevolvingFundFormErrors>({});
  const [activeTab, setActiveTab] = useState<RevolvingFundActionTab>("details");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const hasEditedCurrencyRef = useRef(false);
  const [initialValues, setInitialValues] = useState(values);
  const rawIsDirty = JSON.stringify(values) !== JSON.stringify(initialValues);
  const isDirty = mode === RevolvingFundActionModes.Add ? hasModuleDraftChanges(values, initialValues, ["transactionNo"]) : rawIsDirty;

  async function refreshNextTransactionNo() {
    try {
      const nextNo = await fetchNextRevolvingFundNo(activeBranchId ?? undefined);

      if (nextNo) {
        setValues((current) => ({ ...current, transactionNo: nextNo }));
        setInitialValues((current) => ({ ...current, transactionNo: nextNo }));
      }
    } catch {
      // Keep the current add form if the number endpoint is temporarily unavailable.
    }
  }

  useEffect(() => {
    if (record) {
      const formVals = createRevolvingFundFormValues(record, record.transactionNo, record.currency || "PHP", taxCodes);
      queueMicrotask(() => {
        setValues(formVals);
        setInitialValues(formVals);
      });
    }
  }, [record, taxCodes]);

  useEffect(() => {
    if (mode === RevolvingFundActionModes.Add) {
      queueMicrotask(() => void refreshNextTransactionNo());
    }
  }, [activeBranchId, mode]);

  const draft = useModuleDraft({
    enabled: !isReadonly,
    initialValues,
    isDirty,
    key: createModuleDraftKey({ mode, moduleId: "cash-disbursements:revolving-fund", recordId: params.recordId }),
    setValues,
    values,
  });

  const activeParty = authProfileQuery.data?.activeCompanyId === activeCompanyId ? authProfileQuery.data?.activeParty : null;
  useEffect(() => {
    if (mode !== RevolvingFundActionModes.Add || !activeParty?.partyCode || !activeParty.partyName) return;
    const applyDefault = (current: RevolvingFundFormValues) =>
      current.partyCode || current.partyName
        ? current
        : { ...current, partyCode: activeParty.partyCode, partyName: activeParty.partyName };
    setValues(applyDefault);
    setInitialValues(applyDefault);
  }, [mode, activeParty?.partyCode, activeParty?.partyName]);

  const totals = useMemo(() => calculateRevolvingFundTotals(values.items), [values.items]);

  useEffect(() => {
    if (mode !== RevolvingFundActionModes.Add || !transactionCurrency.isBaseCurrencyResolved || hasEditedCurrencyRef.current) {
      return;
    }

    setValues((current) => ({
      ...current,
      currency: transactionCurrency.baseCurrencyCode,
      exchangeRate: "1.00",
    }));
    setInitialValues((current) => ({
      ...current,
      currency: transactionCurrency.baseCurrencyCode,
      exchangeRate: "1.00",
    }));
  }, [mode, transactionCurrency.baseCurrencyCode, transactionCurrency.isBaseCurrencyResolved]);

  function updateField<TKey extends keyof RevolvingFundFormValues>(field: TKey, value: RevolvingFundFormValues[TKey]) {
    if (isReadonly) return;
    if (field === "remarks") {
      const nextRemarks = String(value);
      setValues((current) => ({
        ...current,
        remarks: nextRemarks,
        items: current.items.map((item) =>
          shouldRevolvingFundParticularsFollowRemarks(item.particulars, current.remarks)
            ? { ...item, particulars: nextRemarks }
            : item,
        ),
      }));
      setErrors((current) => ({ ...current, remarks: undefined }));
      return;
    }
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function calculateItem(item: RevolvingFundItem): RevolvingFundItem {
    const taxFields = calculateRevolvingFundItemTaxFields(item.amount, item.vatType, item.ewtCode, taxCodes, item.atcTreatment);
    return { ...item, ...taxFields };
  }

  function updateItem(rowId: string, updates: Partial<RevolvingFundItem>) {
    if (isReadonly) return;
    updateItems(values.items.map((item) => (item.id === rowId ? calculateItem({ ...item, ...updates }) : item)));
  }

  function updateItems(items: RevolvingFundItem[]) {
    if (isReadonly) return;
    setValues((current) => ({ ...current, items }));
    setErrors((current) => {
      if (!current.items) return current;
      const itemError = validateRevolvingFundForm({
        ...values,
        items,
        status: RevolvingFundStatuses.ForApproval,
      }).items;
      return { ...current, items: itemError };
    });
  }

  function applyCopyDocuments(documents: RevolvingFundCopyDocument[]) {
    if (isReadonly || mode !== RevolvingFundActionModes.Add) return;
    setValues((current) => applyRevolvingFundCopyDocuments(current, documents, taxCodes));
    setErrors({});
  }

  async function updateCurrency(currencyCode: string) {
    hasEditedCurrencyRef.current = true;
    updateField("currency", currencyCode);
    setErrors((current) => ({ ...current, currency: undefined, exchangeRate: undefined }));

    try {
      const exchangeRate = await transactionCurrency.loadExchangeRate(currencyCode);
      if (exchangeRate != null) {
        updateField("exchangeRate", formatLoadedExchangeRate(exchangeRate));
      }
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Could not load exchange rate."));
    }
  }

  function addItem() {
    if (isReadonly) return;
    updateField("items", [...values.items, createBlankRevolvingFundItem(values.remarks)]);
  }

  function addItems(count: number) {
    updateItems([...values.items, ...Array.from({ length: count }, () => createBlankRevolvingFundItem(values.remarks))]);
  }

  function duplicateItem(rowId: string) {
    const target = values.items.find((i) => i.id === rowId);
    if (target) {
      updateItems([...values.items, { ...target, id: `item-${Date.now()}` }]);
    }
  }

  function insertItem(rowId: string, position: "above" | "below" = "below") {
    const index = values.items.findIndex((i) => i.id === rowId);
    if (index === -1) return;
    const next = [...values.items];
    next.splice(position === "above" ? index : index + 1, 0, createBlankRevolvingFundItem(values.remarks));
    updateItems(next);
  }

  function moveItem(fromRowId: string, toRowId: string) {
    const fromIndex = values.items.findIndex((item) => item.id === fromRowId);
    const toIndex = values.items.findIndex((item) => item.id === toRowId);
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const next = [...values.items];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    updateItems(next);
  }

  function removeItem(rowId: string) {
    if (isReadonly) return;
    if (values.items.length <= 1) {
      updateField("items", [createBlankRevolvingFundItem(values.remarks)]);
      return;
    }
    updateField(
      "items",
      values.items.filter((item) => item.id !== rowId),
    );
  }

  const saveMutation = useMutation({
    mutationFn: async ({ submitValues }: { submitValues: RevolvingFundFormValues; navigate: boolean }) => {
      const savedRecord = mode === RevolvingFundActionModes.Add ? await createRevolvingFundApi(submitValues, taxCodes) : await updateRevolvingFundApi(params.recordId!, submitValues, taxCodes);
      // The saving user who is the current approver records that approval now.
      return recordOwnApprovalAfterSave(savedRecord, "RF", fetchRevolvingFundById, activeBranchId);
    },
    onSuccess: (savedRecord, { navigate }) => {
      queryClient.invalidateQueries({ queryKey: RevolvingFundQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      draft.clearDraft();
      queryClient.invalidateQueries({ queryKey: RevolvingFundQueryKeys.auditTrail(savedRecord.id) });
      const isSavedStatus = savedRecord?.status === RevolvingFundStatuses.Approved;
      const actionVerb = mode === RevolvingFundActionModes.Add
        ? (isSavedStatus ? "saved" : "submitted")
        : "updated";
      toast.success(`Revolving Fund ${actionVerb} successfully.`);
      if (!navigate) return;
      if (options.onSaved) {
        options.onSaved();
      } else {
        router.push("/books/cash-disbursements/revolving-fund");
      }
    },
    onError: (err: unknown) => {
      const msg = getApiErrorMessage(err, "Failed to save Revolving Fund.");
      toast.error(msg);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ status, reason }: { status: RevolvingFundStatus; reason?: string }) => {
      return await updateRevolvingFundStatusApi(params.recordId!, status, reason);
    },
    onSuccess: (updatedRecord, { status }) => {
      queryClient.invalidateQueries({ queryKey: RevolvingFundQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId) });
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactionHistory("RF", params.recordId) });
      queryClient.invalidateQueries({ queryKey: RevolvingFundQueryKeys.auditTrail(params.recordId) });
      queryClient.setQueryData(RevolvingFundQueryKeys.record(params.recordId), updatedRecord);
      setValues((cur) => ({ ...cur, status: updatedRecord?.status ?? status }));
      toast.success(`Revolving Fund marked as ${updatedRecord?.status ?? status}.`);
    },
    onError: (error: unknown) => {
      const serverMessage =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof (error as { response?: { data?: { message?: string } } }).response?.data?.message === "string"
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined;
      toast.error(serverMessage ?? (getApiErrorMessage(error, "Could not update status.")));
    },
  });

  async function submit(status?: RevolvingFundStatus) {
    if (isReadonly) return false;
    const valuesToValidate = status ? { ...values, status } : values;
    const validationErrors = valuesToValidate.status === "Draft" ? {} : validateRevolvingFundForm(valuesToValidate);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fill in all required fields correctly.");
      return false;
    }

    try {
      await saveMutation.mutateAsync({ submitValues: valuesToValidate, navigate: true });
      return true;
    } catch {
      return false;
    }
  }

  async function saveForWorkflow(status: RevolvingFundStatus) {
    if (isReadonly) return record;
    const submitValues = { ...values, status };
    const validationErrors = validateRevolvingFundForm(submitValues);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      toast.error("Please fill in all required fields correctly.");
      return undefined;
    }
    try {
      return await saveMutation.mutateAsync({ submitValues, navigate: false });
    } catch {
      return undefined;
    }
  }

  // Release Cash (decision 2026-11-28): only released vouchers reduce the fund's cash.
  const cashReleaseMutation = useMutation({
    mutationFn: ({ action, reason }: { action: "release" | "undo"; reason?: string }) =>
      action === "release" ? releaseRevolvingFundCashApi(params.recordId!) : undoRevolvingFundCashReleaseApi(params.recordId!, reason ?? ""),
    onSuccess: (updatedRecord, { action }) => {
      queryClient.invalidateQueries({ queryKey: RevolvingFundQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      queryClient.setQueryData(RevolvingFundQueryKeys.record(params.recordId), updatedRecord);
      toast.success(action === "release" ? "Cash released to the requestor." : "Cash release undone.");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not update the cash release."));
    },
  });

  // Release Cash needs Revolving Fund update access (backend RF UPDATE); Admin and Super Admin bypass it.
  const effectiveRole = ResolveAuthProfileEffectiveRole(authProfileQuery.data);
  const canReleaseCash =
    effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN" || hasRevolvingFundReleaseAccess(GetAuthProfileAccess(authProfileQuery.data)?.permissions);

  /** Releases the cash of a saved, approved voucher (workflow "Save and Release Cash"). Returns the released record, or undefined. */
  async function releaseCashForSaved(saved: RevolvingFundRecord) {
    try {
      const released = await releaseRevolvingFundCashApi(saved.id);
      queryClient.setQueryData(RevolvingFundQueryKeys.record(saved.id), released);
      await queryClient.invalidateQueries({ queryKey: RevolvingFundQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      toast.success("Cash released to the requestor.");
      return released;
    } catch (error) {
      toast.error(getApiErrorMessage(error, `${saved.transactionNo} was saved, but its cash could not be released. Use Release Cash on the voucher.`));
      return undefined;
    }
  }

  async function handleCashRelease(action: "release" | "undo", reason?: string) {
    try {
      await cashReleaseMutation.mutateAsync({ action, reason });
      return true;
    } catch {
      return false;
    }
  }

  async function handleUpdateStatus(status: RevolvingFundStatus, reason?: string) {
    try {
      await updateStatusMutation.mutateAsync({ status, reason });
      return true;
    } catch {
      return false;
    }
  }

  async function resetAddValuesWithNextTransactionNo() {
    const nextValues = createRevolvingFundFormValues(undefined, "", transactionCurrency.baseCurrencyCode, taxCodes);
    if (activeParty?.partyCode && activeParty.partyName) {
      nextValues.partyCode = activeParty.partyCode;
      nextValues.partyName = activeParty.partyName;
    }

    try {
      const nextNo = await fetchNextRevolvingFundNo(activeBranchId ?? undefined);

      if (nextNo) {
        nextValues.transactionNo = nextNo;
      }
    } catch {
      // Keep the blank add form if the number endpoint is temporarily unavailable.
    }

    setValues(nextValues);
    setInitialValues(nextValues);
  }

  function discardDraft() {
    draft.clearDraft();

    if (mode === RevolvingFundActionModes.Add) {
      void resetAddValuesWithNextTransactionNo();
      return;
    }

    draft.discardDraft();
  }

  useCashProcessAssistantPrefill("RF", mode === RevolvingFundActionModes.Add, setValues, applyRevolvingFundTransactionPrefill);
  return {
    activeTab,
    addItem,
    addItems,
    applyCopyDocuments,
    closePreview: () => setIsPreviewOpen(false),
    currencyOptions: transactionCurrency.currencyOptions,
    discardDraft,
    draft,
    duplicateItem,
    errors,
    handleUpdateStatus,
    hasApprovalSetup,
    hasDiscardableChanges: isDirty,
    insertItem,
    isDirty,
    isExchangeRateLoading: transactionCurrency.isExchangeRateLoading,
    isLoading: recordQuery.isLoading,
    isPreviewOpen,
    isReadonly,
    isTransactionNumberReadonly: isReadonly || !isTransactionNumberManual,
    isRecordMissing: mode !== RevolvingFundActionModes.Add && !recordQuery.isLoading && !record,
    isRecordLoading: mode !== RevolvingFundActionModes.Add && recordQuery.isLoading,
    isSubmitting: saveMutation.isPending || updateStatusMutation.isPending,
    mode,
    moveItem,
    openPreview: () => setIsPreviewOpen(true),
    record,
    removeItem,
    save: submit,
    saveForWorkflow,
    saveDraft: draft.saveDraft,
    setActiveTab,
    setIsPreviewOpen,
    submit,
    totals: {
      ...totals,
      formattedAmount: formatRevolvingFundAmount(totals.disburseAmount),
      formattedEwtAmount: formatRevolvingFundAmount(totals.ewtAmount),
      formattedGrossAmount: formatRevolvingFundAmount(totals.grossAmount),
      formattedNetAmount: formatRevolvingFundAmount(totals.netAmount),
      formattedVatAmount: formatRevolvingFundAmount(totals.vatAmount),
    },
    updateCurrency,
    updateField,
    updateItem,
    updateItems,
    updateStatus: handleUpdateStatus,
    cashRelease: handleCashRelease,
    canReleaseCash,
    releaseCashForSaved,
    isCashReleasePending: cashReleaseMutation.isPending,
    validate: (status?: RevolvingFundStatus) => {
      const nextValues = status ? { ...values, status } : values;
      const errs = nextValues.status === "Draft" ? {} : validateRevolvingFundForm(nextValues);
      setErrors(errs);
      if (Object.keys(errs).length === 0) return true;
      toast.error("Please fill in all required fields correctly.");
      return false;
    },
    values,
  };
}

function shouldRevolvingFundParticularsFollowRemarks(particulars: string, previousRemarks: string) {
  const normalizedParticulars = particulars.trim();
  const normalizedRemarks = previousRemarks.trim();
  return normalizedParticulars === "" || (normalizedRemarks !== "" && normalizedParticulars === normalizedRemarks);
}
