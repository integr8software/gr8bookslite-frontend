"use client";
import { useCashProcessAssistantPrefill } from "@gr8books/frontend/products/books/hooks/ai-assistant/useCashProcessAssistantPrefill";
import { recordOwnApprovalAfterSave } from "@gr8books/frontend/products/books/hooks/approval-management/recordOwnApprovalAfterSave";
import { applyPettyCashVoucherTransactionPrefill } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData";

import {
  PettyCashVoucherFormModes,
  PettyCashVoucherStatuses,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import { canEditPettyCashVoucher } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData";
import { applyPettyCashVoucherCopyDocuments, type PettyCashVoucherCopyDocument } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherCopyFromData";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import {
  calculatePettyCashVoucherItemTaxFields,
  calculatePettyCashVoucherTotals,
  createBlankPettyCashVoucherItem,
  createPettyCashVoucherFormValues,
  formatPettyCashVoucherAmount,
  shouldPettyCashVoucherParticularsFollowRemarks,
} from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData";
import type {
  PettyCashVoucherFormMode,
  PettyCashVoucherFormErrors,
  PettyCashVoucherFormValues,
  PettyCashVoucherItem,
  PettyCashVoucherRecord,
  PettyCashVoucherStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import { validatePettyCashVoucherForm } from "@gr8books/frontend/products/books/validations/cash-disbursements/petty-cash-voucher/PettyCashVoucherValidation";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { hasModuleDraftChanges } from "@gr8books/frontend/shared/hooks/module/useModuleDraftChanges";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { GetAuthProfileAccess, ResolveAuthProfileEffectiveRole } from "@gr8books/frontend/platform/services/auth/AuthProfileAccess";
import { getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import { hasPettyCashVoucherReleaseAccess } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData";
import {
  createPettyCashVoucherApi,
  fetchNextPettyCashVoucherNo,
  fetchPettyCashVoucherById,
  updatePettyCashVoucherApi,
  updatePettyCashVoucherStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherApi";
import { PettyCashVoucherQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherQueryKeys";
import { FundsQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
import { releasePettyCashVoucherCashApi, undoPettyCashVoucherCashReleaseApi } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-voucher/PettyCashVoucherApi";
import { ApprovalManagementQueryKeys } from "@gr8books/frontend/products/books/services/approval-management/ApprovalManagementQueryKeys";
import { useTransactionNumberInputMode } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";

export function usePettyCashVoucherActionPage(options: { mode?: PettyCashVoucherFormMode; onSaved?: () => void } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { isManual: isTransactionNumberManual } = useTransactionNumberInputMode("PCV", activeBranchId);
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const transactionCurrency = useTransactionCurrency();
  const params = useParams<{ recordId?: string }>();
  const mode = options.mode ?? getPettyCashVoucherFormMode(pathname);

  const recordQuery = useQuery({
    queryKey: PettyCashVoucherQueryKeys.record(params.recordId),
    queryFn: () => fetchPettyCashVoucherById(params.recordId!),
    enabled: Boolean(params.recordId) && mode !== PettyCashVoucherFormModes.Add,
  });

  const record = recordQuery.data;
  const isReadonly =
    mode === PettyCashVoucherFormModes.View ||
    (mode === PettyCashVoucherFormModes.Edit && (!record || !canEditPettyCashVoucher(record.status)));
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);

  const [values, setValues] = useState<PettyCashVoucherFormValues>(() =>
    createPettyCashVoucherFormValues(record, "", transactionCurrency.baseCurrencyCode, taxCodes),
  );
  const [errors, setErrors] = useState<PettyCashVoucherFormErrors>({});
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const hasEditedCurrencyRef = useRef(false);
  const [initialValues, setInitialValues] = useState(values);
  const rawIsDirty = JSON.stringify(values) !== JSON.stringify(initialValues);
  const isDirty = mode === PettyCashVoucherFormModes.Add ? hasModuleDraftChanges(values, initialValues, ["transactionNo"]) : rawIsDirty;

  async function refreshNextTransactionNo() {
    try {
      const nextNo = await fetchNextPettyCashVoucherNo(activeBranchId ?? undefined);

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
      const formVals = createPettyCashVoucherFormValues(record, record.transactionNo, record.currency || "PHP", taxCodes);
      queueMicrotask(() => {
        setValues(formVals);
        setInitialValues(formVals);
      });
    }
  }, [record, taxCodes]);

  useEffect(() => {
    if (mode === PettyCashVoucherFormModes.Add) {
      queueMicrotask(() => void refreshNextTransactionNo());
    }
  }, [activeBranchId, mode]);

  const draft = useModuleDraft({
    enabled: !isReadonly,
    initialValues,
    isDirty,
    key: createModuleDraftKey({ mode, moduleId: "cash-disbursements:petty-cash-voucher", recordId: params.recordId }),
    setValues,
    values,
  });

  const activeParty = authProfileQuery.data?.activeCompanyId === activeCompanyId ? authProfileQuery.data?.activeParty : null;
  useEffect(() => {
    if (mode !== PettyCashVoucherFormModes.Add || !activeParty?.partyCode || !activeParty.partyName) return;
    const applyDefault = (current: PettyCashVoucherFormValues) =>
      current.partyCode || current.partyName
        ? current
        : { ...current, partyCode: activeParty.partyCode, partyName: activeParty.partyName };
    setValues(applyDefault);
    setInitialValues(applyDefault);
  }, [mode, activeParty?.partyCode, activeParty?.partyName]);

  const totals = useMemo(() => calculatePettyCashVoucherTotals(values.items), [values.items]);

  useEffect(() => {
    if (mode !== PettyCashVoucherFormModes.Add || !transactionCurrency.isBaseCurrencyResolved || hasEditedCurrencyRef.current) {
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

  function updateField<TKey extends keyof PettyCashVoucherFormValues>(field: TKey, value: PettyCashVoucherFormValues[TKey]) {
    if (isReadonly) return;
    if (field === "remarks") {
      const nextRemarks = String(value);
      setValues((current) => ({
        ...current,
        remarks: nextRemarks,
        items: current.items.map((item) =>
          shouldPettyCashVoucherParticularsFollowRemarks(item.particulars, current.remarks) ? { ...item, particulars: nextRemarks } : item,
        ),
      }));
      setErrors((current) => ({ ...current, remarks: undefined }));
      return;
    }
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function calculateItem(item: PettyCashVoucherItem): PettyCashVoucherItem {
    const taxFields = calculatePettyCashVoucherItemTaxFields(item.amount, item.vatType, item.atcCode, taxCodes, item.atcTreatment);
    return { ...item, ...taxFields };
  }

  function updateItem(rowId: string, updates: Partial<PettyCashVoucherItem>) {
    if (isReadonly) return;
    updateItems(values.items.map((item) => (item.id === rowId ? calculateItem({ ...item, ...updates }) : item)));
  }

  function updateItems(items: PettyCashVoucherItem[]) {
    if (isReadonly) return;
    setValues((current) => ({ ...current, items }));
    setErrors((current) => {
      if (!current.items) return current;
      const itemError = validatePettyCashVoucherForm({
        ...values,
        items,
        status: PettyCashVoucherStatuses.ForApproval,
      }).items;
      return { ...current, items: itemError };
    });
  }

  function applyCopyDocuments(documents: PettyCashVoucherCopyDocument[]) {
    if (isReadonly || mode !== PettyCashVoucherFormModes.Add) return;
    setValues((current) => applyPettyCashVoucherCopyDocuments(current, documents, taxCodes));
    setErrors((current) => ({ ...current, items: undefined, partyCode: undefined, partyName: undefined }));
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
    updateField("items", [...values.items, createBlankPettyCashVoucherItem(values.remarks)]);
  }

  function addItems(count: number) {
    updateItems([...values.items, ...Array.from({ length: count }, () => createBlankPettyCashVoucherItem(values.remarks))]);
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
    next.splice(position === "above" ? index : index + 1, 0, createBlankPettyCashVoucherItem(values.remarks));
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
      updateField("items", [createBlankPettyCashVoucherItem(values.remarks)]);
      return;
    }
    updateField(
      "items",
      values.items.filter((item) => item.id !== rowId),
    );
  }

  const saveMutation = useMutation({
    mutationFn: async ({ submitValues }: { submitValues: PettyCashVoucherFormValues; navigate: boolean }) => {
      const savedRecord = mode === PettyCashVoucherFormModes.Add ? await createPettyCashVoucherApi(submitValues, taxCodes) : await updatePettyCashVoucherApi(params.recordId!, submitValues, taxCodes);
      // The saving user who is the current approver records that approval now.
      return recordOwnApprovalAfterSave(savedRecord, "PCV", fetchPettyCashVoucherById, activeBranchId);
    },
    onSuccess: (savedRecord, { navigate }) => {
      queryClient.invalidateQueries({ queryKey: PettyCashVoucherQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      draft.clearDraft();
      toast.success(`Petty Cash Voucher ${mode === PettyCashVoucherFormModes.Add ? "created" : "updated"} successfully.`);
      if (!navigate) return;
      if (options.onSaved) {
        options.onSaved();
      } else {
        router.push("/books/cash-disbursements/petty-cash-voucher");
      }
    },
    onError: (err: unknown) => {
      const msg = getApiErrorMessage(err, "Failed to save Petty Cash Voucher.");
      toast.error(msg);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ status, reason }: { status: PettyCashVoucherStatus; reason?: string }) => {
      return await updatePettyCashVoucherStatusApi(params.recordId!, status, reason);
    },
    onSuccess: (updatedRecord, { status }) => {
      queryClient.invalidateQueries({ queryKey: PettyCashVoucherQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      const finalStatus = updatedRecord.status ?? status;
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactions(activeCompanyId) });
      queryClient.invalidateQueries({ queryKey: ApprovalManagementQueryKeys.transactionHistory("PCV", params.recordId) });
      queryClient.setQueryData(PettyCashVoucherQueryKeys.record(params.recordId), updatedRecord);
      setValues((cur) => ({ ...cur, status: finalStatus }));
      toast.success(`Petty Cash Voucher marked as ${finalStatus}.`);
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not update status."));
    },
  });

  async function submit(status?: PettyCashVoucherStatus) {
    if (isReadonly) return false;
    const valuesToValidate = status ? { ...values, status } : values;
    const validationErrors = valuesToValidate.status === "Draft" ? {} : validatePettyCashVoucherForm(valuesToValidate);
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

  async function saveForWorkflow(status: PettyCashVoucherStatus) {
    if (isReadonly) return record;
    const submitValues = { ...values, status };
    const validationErrors = validatePettyCashVoucherForm(submitValues);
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
      action === "release" ? releasePettyCashVoucherCashApi(params.recordId!) : undoPettyCashVoucherCashReleaseApi(params.recordId!, reason ?? ""),
    onSuccess: (updatedRecord, { action }) => {
      queryClient.invalidateQueries({ queryKey: PettyCashVoucherQueryKeys.all });
      queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      queryClient.setQueryData(PettyCashVoucherQueryKeys.record(params.recordId), updatedRecord);
      toast.success(action === "release" ? "Cash released to the requestor." : "Cash release undone.");
    },
    onError: (error: unknown) => {
      toast.error(getApiErrorMessage(error, "Could not update the cash release."));
    },
  });

  // Release Cash needs Petty Cash Voucher update access (backend PCV UPDATE); Admin and Super Admin bypass it.
  const effectiveRole = ResolveAuthProfileEffectiveRole(authProfileQuery.data);
  const canReleaseCash =
    effectiveRole === "ADMIN" || effectiveRole === "SUPER_ADMIN" || hasPettyCashVoucherReleaseAccess(GetAuthProfileAccess(authProfileQuery.data)?.permissions);

  /** Releases the cash of a saved, approved voucher. Returns the released record, or undefined. */
  async function releaseCashForSaved(saved: PettyCashVoucherRecord) {
    try {
      const released = await releasePettyCashVoucherCashApi(saved.id);
      queryClient.setQueryData(PettyCashVoucherQueryKeys.record(saved.id), released);
      await queryClient.invalidateQueries({ queryKey: PettyCashVoucherQueryKeys.all });
      void queryClient.invalidateQueries({ queryKey: FundsQueryKeys.all });
      toast.success("Cash released to the requestor.");
      return released;
    } catch (error) {
      toast.error(getApiErrorMessage(error, `${saved.transactionNo} was saved, but its cash could not be released. Use Release Cash on the voucher.`));
      return undefined;
    }
  }

  /**
   * Saves the voucher, then releases its cash when the save leaves it Approved. A voucher that still
   * needs approval stays unreleased; Release Cash is offered on it once approved.
   */
  async function saveAndReleaseCash() {
    const saved = await saveForWorkflow(PettyCashVoucherStatuses.ForApproval);
    if (!saved) return false;
    if (saved.status !== PettyCashVoucherStatuses.Approved) {
      toast(`${saved.transactionNo} needs approval first. Release Cash once it is approved.`);
    } else {
      await releaseCashForSaved(saved);
    }
    router.replace(getPettyCashVoucherViewLink(saved.id));
    return true;
  }

  async function handleCashRelease(action: "release" | "undo", reason?: string) {
    try {
      await cashReleaseMutation.mutateAsync({ action, reason });
      return true;
    } catch {
      return false;
    }
  }

  async function handleUpdateStatus(status: PettyCashVoucherStatus, reason?: string) {
    try {
      await updateStatusMutation.mutateAsync({ status, reason });
      return true;
    } catch {
      return false;
    }
  }

  async function resetAddValuesWithNextTransactionNo() {
    const nextValues = createPettyCashVoucherFormValues(undefined, "", transactionCurrency.baseCurrencyCode, taxCodes);
    if (activeParty?.partyCode && activeParty.partyName) {
      nextValues.partyCode = activeParty.partyCode;
      nextValues.partyName = activeParty.partyName;
    }

    try {
      const nextNo = await fetchNextPettyCashVoucherNo(activeBranchId ?? undefined);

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

    if (mode === PettyCashVoucherFormModes.Add) {
      void resetAddValuesWithNextTransactionNo();
      return;
    }

    draft.discardDraft();
  }

  useCashProcessAssistantPrefill("PCV", mode === PettyCashVoucherFormModes.Add, setValues, applyPettyCashVoucherTransactionPrefill);
  return {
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
    hasDiscardableChanges: isDirty,
    insertItem,
    isDirty,
    isExchangeRateLoading: transactionCurrency.isExchangeRateLoading,
    isLoading: recordQuery.isLoading,
    isPreviewOpen,
    isReadonly,
    isTransactionNumberReadonly: isReadonly || !isTransactionNumberManual,
    isRecordMissing: mode !== PettyCashVoucherFormModes.Add && !recordQuery.isLoading && !record,
    isRecordLoading: mode !== PettyCashVoucherFormModes.Add && recordQuery.isLoading,
    isSubmitting: saveMutation.isPending || updateStatusMutation.isPending,
    mode,
    moveItem,
    openPreview: () => setIsPreviewOpen(true),
    record,
    removeItem,
    save: submit,
    saveForWorkflow,
    saveDraft: draft.saveDraft,
    setIsPreviewOpen,
    submit,
    totals: {
      ...totals,
      formattedAmount: formatPettyCashVoucherAmount(totals.disburseAmount),
      formattedEwtAmount: formatPettyCashVoucherAmount(totals.atcAmount),
      formattedGrossAmount: formatPettyCashVoucherAmount(totals.grossAmount),
      formattedNetAmount: formatPettyCashVoucherAmount(totals.netAmount),
      formattedVatAmount: formatPettyCashVoucherAmount(totals.vatAmount),
    },
    updateCurrency,
    updateField,
    updateItem,
    updateItems,
    updateStatus: handleUpdateStatus,
    cashRelease: handleCashRelease,
    canReleaseCash,
    releaseCashForSaved,
    saveAndReleaseCash,
    isCashReleasePending: cashReleaseMutation.isPending,
    validate: (status?: PettyCashVoucherStatus) => {
      const nextValues = status ? { ...values, status } : values;
      const errs = nextValues.status === "Draft" ? {} : validatePettyCashVoucherForm(nextValues);
      setErrors(errs);
      if (Object.keys(errs).length === 0) return true;
      toast.error("Please fill in all required fields correctly.");
      return false;
    },
    values,
  };
}

function getPettyCashVoucherFormMode(pathname?: string | null): PettyCashVoucherFormMode {
  if (!pathname) return PettyCashVoucherFormModes.Add;
  if (/\/view(?:\/|$)/.test(pathname)) return PettyCashVoucherFormModes.View;
  if (/\/edit(?:\/|$)/.test(pathname)) return PettyCashVoucherFormModes.Edit;
  return PettyCashVoucherFormModes.Add;
}
