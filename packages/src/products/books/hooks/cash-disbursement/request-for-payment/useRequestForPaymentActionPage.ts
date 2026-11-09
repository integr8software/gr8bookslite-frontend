"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { RequestForPaymentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import {
  calculateRequestForPaymentTotals,
  createBlankRequestForPaymentItem,
  createRequestForPaymentFormValues,
} from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentData";
import { applyRequestForPaymentCopyDocuments } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentCopyFromData";
import {
  createRequestForPaymentApi,
  fetchNextRequestForPaymentNumber,
  fetchRequestForPaymentById,
  RequestForPaymentQueryKeys,
  type RequestForPaymentCopyDocument,
  updateRequestForPaymentApi,
  updateRequestForPaymentStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursement/request-for-payment/RequestForPaymentService";
import type {
  RequestForPaymentActionMode,
  RequestForPaymentFormErrors,
  RequestForPaymentFormValues,
  RequestForPaymentItem,
  RequestForPaymentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import { validateRequestForPaymentForm } from "@gr8books/frontend/products/books/validations/cash-disbursement/request-for-payment/RequestForPaymentValidation";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { useHasActiveApprovalWorkflow } from "@gr8books/frontend/shared/hooks/approval-management/useHasActiveApprovalWorkflow";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/payment-type/usePaymentType";

export function useRequestForPaymentActionPage(options: { mode: RequestForPaymentActionMode; onSaved?: () => void }) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const transactionCurrency = useTransactionCurrency();
  const paymentTypeStore = usePaymentTypeStore();
  const queryClient = useQueryClient();
  const hasApprovalSetup = useHasActiveApprovalWorkflow("RFP");
  const params = useParams<{ recordId?: string }>();
  const { mode } = options;
  const recordQuery = useQuery({
    queryKey: RequestForPaymentQueryKeys.record(params.recordId),
    queryFn: () => fetchRequestForPaymentById(params.recordId!),
    enabled: mode !== "add" && Boolean(params.recordId),
  });
  const [record, setRecord] = useState(recordQuery.data);
  const [values, setValues] = useState<RequestForPaymentFormValues>(() =>
    createRequestForPaymentFormValues(undefined, "", transactionCurrency.baseCurrencyCode),
  );
  const [errors, setErrors] = useState<RequestForPaymentFormErrors>({});
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const hasEditedCurrencyRef = useRef(false);
  const isSubmittingRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isReadonly = mode === "view";
  const [initialValues, setInitialValues] = useState(values);
  const isDirty = JSON.stringify(values) !== JSON.stringify(initialValues);

  const draft = useModuleDraft({
    enabled: !isReadonly,
    initialValues,
    isDirty,
    key: createModuleDraftKey({ mode, moduleId: "cash-disbursement:request-for-payment", recordId: params.recordId }),
    setValues,
    values,
  });

  const activeParty = authProfileQuery.data?.activeCompanyId === activeCompanyId ? authProfileQuery.data?.activeParty : null;
  useEffect(() => {
    if (mode !== "add" || !activeParty?.partyCode || !activeParty.partyName) return;
    const applyDefault = (current: RequestForPaymentFormValues) =>
      current.partyCode || current.partyName
        ? current
        : { ...current, partyCode: activeParty.partyCode, partyName: activeParty.partyName };
    setValues(applyDefault);
    setInitialValues(applyDefault);
  }, [mode, activeParty?.partyCode, activeParty?.partyName]);

  const totals = useMemo(() => calculateRequestForPaymentTotals(values.items), [values.items]);

  useEffect(() => {
    if (!recordQuery.data) return;
    const nextValues = createRequestForPaymentFormValues(recordQuery.data, recordQuery.data.transactionNo, recordQuery.data.currency);
    queueMicrotask(() => {
      setRecord(recordQuery.data);
      setValues(nextValues);
      setInitialValues(nextValues);
    });
  }, [recordQuery.data]);

  useEffect(() => {
    if (mode !== "add") return;
    void fetchNextRequestForPaymentNumber(activeBranchId ?? undefined)
      .then((transactionNo) => {
        setValues((current) => ({ ...current, transactionNo }));
        setInitialValues((current) => ({ ...current, transactionNo }));
        setErrors((current) => ({ ...current, transactionNo: undefined }));
      })
      .catch(() => {
        toast.error("Unable to generate the RFP number. Check the backend connection and transaction number setup.");
      });
  }, [activeBranchId, mode]);

  useEffect(() => {
    if (mode !== "add" || !transactionCurrency.isBaseCurrencyResolved || hasEditedCurrencyRef.current) {
      return;
    }

    setValues((current) => ({
      ...current,
      currency: transactionCurrency.baseCurrencyCode,
      exchangeRate: "1.00",
    }));
  }, [mode, transactionCurrency.baseCurrencyCode, transactionCurrency.isBaseCurrencyResolved]);

  function updateField<TKey extends keyof RequestForPaymentFormValues>(field: TKey, value: RequestForPaymentFormValues[TKey]) {
    if (isReadonly) return;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updateItem(rowId: string, updates: Partial<RequestForPaymentItem>) {
    if (isReadonly) return;
    updateField(
      "items",
      values.items.map((item) => (item.id === rowId ? { ...item, ...updates } : item)),
    );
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
    } catch {
      toast.error("Unable to load exchange rate.");
    }
  }

  function addItem() {
    if (isReadonly) return;
    updateField("items", [...values.items, createBlankRequestForPaymentItem()]);
  }

  function removeItem(rowId: string) {
    if (isReadonly || values.items.length <= 1) return;
    updateField(
      "items",
      values.items.filter((item) => item.id !== rowId),
    );
  }

  function reorderItems(reordered: RequestForPaymentItem[]) {
    if (isReadonly) return;
    updateField("items", reordered);
  }

  function validate(targetStatus?: RequestForPaymentStatus) {
    const paymentClassification = paymentTypeStore.paymentTypes.find((type) => type.id === values.paymentTypeId)?.type;
    const nextErrors = validateRequestForPaymentForm(values, paymentClassification);
    if (targetStatus === RequestForPaymentStatuses.draft) {
      delete nextErrors.items;
      delete nextErrors.dateNeeded;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function submitRecord(status: RequestForPaymentStatus) {
    if (isReadonly || isSubmittingRef.current) return;
    if (!validate(status)) {
      toast.error("Please resolve form errors before saving.");
      return;
    }

    const releaseLock = acquireModuleActionLock("cash-disbursement:request-for-payment");
    if (!releaseLock) {
      toast.error("Another action is currently in progress. Please wait.");
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      const savedRecord = record
        ? await updateRequestForPaymentApi(record.id, values, status)
        : await createRequestForPaymentApi(values, status);
      setRecord(savedRecord);
      setValues(savedRecord.formValues ?? values);
      setInitialValues(savedRecord.formValues ?? values);
      draft.discardDraft();
      await queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });

      const isApproved = savedRecord?.status === RequestForPaymentStatuses.approved;
      const actionVerb = mode === "edit" ? "updated" : isApproved ? "saved" : "submitted";
      toast.success(
        status === RequestForPaymentStatuses.draft
          ? "Request for Payment saved as draft."
          : `Request for Payment ${actionVerb} successfully.`,
      );

      options.onSaved?.();
    } catch {
      toast.error("Unable to save the Request for Payment.");
    } finally {
      releaseLock();
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  async function updateStatus(status: RequestForPaymentStatus, reason?: string) {
    if (!record || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setIsSubmitting(true);
    try {
      const savedRecord = await updateRequestForPaymentStatusApi(record.id, status, reason);
      setRecord(savedRecord);
      setValues(savedRecord.formValues ?? values);
      setInitialValues(savedRecord.formValues ?? values);
      await queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });
      toast.success(`Request for Payment marked as ${savedRecord?.status ?? status}.`);
    } catch (error: unknown) {
      toast.error(getApiErrorMessage(error, "Unable to update the Request for Payment status."));
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  function applyCopyDocuments(documents: RequestForPaymentCopyDocument[]) {
    if (isReadonly) return;
    setValues((current) => applyRequestForPaymentCopyDocuments(current, documents));
  }

  return {
    addItem,
    applyCopyDocuments,
    currencyOptions: transactionCurrency.currencyOptions,
    discardDraft: draft.discardDraft,
    errors,
    hasApprovalSetup,
    hasDiscardableChanges: isDirty,
    isExchangeRateLoading: transactionCurrency.isExchangeRateLoading,
    isPreviewOpen,
    isReadonly,
    isRecordMissing: mode !== "add" && !recordQuery.isLoading && !record,
    isSubmitting,
    mode,
    record,
    removeItem,
    reorderItems,
    saveDraft: draft.saveDraft,
    setIsPreviewOpen,
    submitRecord,
    totals,
    updateCurrency,
    updateField,
    updateItem,
    updateStatus,
    validate,
    values,
  };
}
