"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { recordOwnApprovalAfterSave } from "@gr8books/frontend/products/books/hooks/approval-management/recordOwnApprovalAfterSave";
import { useWorkflowSaveConfirmation } from "@gr8books/frontend/products/books/hooks/approval-management/useWorkflowSaveConfirmation";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { applyRequestForPaymentAssistantPrefill } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentAssistantPrefillData";
import { TakeAiAssistantRequestForPaymentPrefill } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { getRequestForPaymentViewLink, RequestForPaymentModuleCode, RequestForPaymentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursement/request-for-payment/RequestForPaymentConstants";
import {
  calculateRequestForPaymentTotals,
  clearRequestForPaymentItems,
  createBlankRequestForPaymentItem,
  createRequestForPaymentFormValues,
  syncRequestForPaymentItemsWithPayee,
  syncRequestForPaymentItemsWithRemarks,
} from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentData";
import { getRequestForPaymentLineSupplierAutoFill } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentLineTaxData";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { useDisbursementLineLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/petty-cash-voucher/useDisbursementLineLookups";
import { applyRequestForPaymentCopyDocuments } from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentCopyFromData";
import {
  getRequestForPaymentPartyHeaderDefaults,
  type RequestForPaymentPartyDefaults,
} from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentPartyDefaultsData";
import { useBankMasterfileStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfile";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { usePartyLookup } from "@gr8books/frontend/products/books/hooks/party-management/usePartyLookup";
import {
  createRequestForPaymentTrackerSteps,
  createRequestForPaymentVoucherQuery,
  getRequestForPaymentAllowedVoucherTypes,
  getRequestForPaymentVoucherLabel,
  RequestForPaymentPaymentStepCode,
} from "@gr8books/frontend/products/books/data/cash-disbursement/request-for-payment/RequestForPaymentProcessData";
import { CashVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import { DisbursementVoucherAddLink } from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherConstants";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import type { ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import {
  createRequestForPaymentApi,
  fetchNextRequestForPaymentNumber,
  fetchRequestForPaymentById,
  RequestForPaymentQueryKeys,
  type RequestForPaymentCopyDocument,
  updateRequestForPaymentApi,
  updateRequestForPaymentStatusApi,
} from "@gr8books/frontend/products/books/services/cash-disbursement/request-for-payment/RequestForPaymentService";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import type {
  RequestForPaymentActionMode,
  RequestForPaymentFormErrors,
  RequestForPaymentFormValues,
  RequestForPaymentItem,
  RequestForPaymentRecord,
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
import { useTransactionNumberInputMode } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";

export function useRequestForPaymentActionPage(options: { mode: RequestForPaymentActionMode; onSaved?: () => void }) {
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { isManual: isTransactionNumberManual } = useTransactionNumberInputMode(RequestForPaymentModuleCode, activeBranchId);
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const transactionCurrency = useTransactionCurrency();
  const paymentTypeStore = usePaymentTypeStore();
  const queryClient = useQueryClient();
  const hasApprovalSetup = useHasActiveApprovalWorkflow(RequestForPaymentModuleCode);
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
  // Only a Draft is editable (backend rule); an /edit link to any other status opens read-only.
  const isReadonly = mode === "view" || (mode === "edit" && Boolean(record) && record?.status !== RequestForPaymentStatuses.draft);
  const [initialValues, setInitialValues] = useState(values);
  const isDirty = JSON.stringify(values) !== JSON.stringify(initialValues);
  const searchParams = useSearchParams();
  const isAssistantHandoff = searchParams.get("assistant") === "1";
  const assistantRequestId = searchParams.get("assistantRequest");

  const draft = useModuleDraft({
    // An assistant handoff is source-driven like Copy From: the user's own Add draft is neither restored over
    // the chat's values nor overwritten by them.
    enabled: !isReadonly && !(mode === "add" && isAssistantHandoff),
    initialValues,
    isDirty,
    key: createModuleDraftKey({ mode, moduleId: "cash-disbursement:request-for-payment", recordId: params.recordId }),
    setValues,
    values,
  });

  const activeParty = authProfileQuery.data?.activeCompanyId === activeCompanyId ? authProfileQuery.data?.activeParty : null;
  const paymentTypes = paymentTypeStore.paymentTypes;
  const banks = useBankMasterfileStore((state) => state.banks);
  const responsibilityCenterQuery = useResponsibilityCenterLookup({}, { enabled: !isReadonly });
  const partyLookupQuery = usePartyLookup({ detail: "complete" }, { enabled: mode === "add" });
  const lastRequestorRef = useRef<RequestForPaymentPartyDefaults | null>(null);
  const lineLookups = useDisbursementLineLookups({ items: values.items });
  const hasAppliedDefaultRequestorRef = useRef(false);

  /** Requestor picked or created: header Payment Method, Bank, Terms and Responsibility Center follow the party. */
  function selectRequestor(
    party: (RequestForPaymentPartyDefaults | PartyInformationRecord) & { partyCode: string; partyName: string },
  ) {
    if (isReadonly) return;
    const context = {
      paymentTypes,
      banks,
      responsibilityCenters: (responsibilityCenterQuery.data ?? []).map((center) => ({
        value: String(center.value),
        name: center.name,
        id: center.centerId,
      })),
      previousParty: lastRequestorRef.current,
    };
    // Lines that move to the new requestor also take its VAT/EWT defaults, as picking it on the line does.
    // A requestor outside the loaded vendor options still gives its defaults when it is a full party record (e.g. just created).
    const supplier =
      lineLookups.supplierOptions.find((option) => option.value === party.partyCode) ??
      ("partyCodeNo" in party ? party : undefined);
    setValues((current) => {
      const next = { ...current, partyCode: party.partyCode, partyName: party.partyName, ...getRequestForPaymentPartyHeaderDefaults(party, current, context) };
      const items = syncRequestForPaymentItemsWithPayee(current.items, current, next).map((item, index) =>
        supplier && !item.sourceModule && item.supplierCode === party.partyCode && current.items[index]?.supplierCode !== party.partyCode
          ? {
              ...item,
              ...getRequestForPaymentLineSupplierAutoFill(supplier, item, {
                responsibilityCenters: lineLookups.responsibilityCenterOptions,
                vatOptions: lineLookups.vatOptions,
                ewtOptions: lineLookups.ewtOptions,
                taxCodes: lineLookups.taxCodes,
              }),
            }
          : item,
      );
      return { ...next, items };
    });
    lastRequestorRef.current = party;
    setErrors((current) => ({ ...current, partyName: undefined, paymentTypeName: undefined, bankId: undefined, toBank: undefined, toAccountNo: undefined }));
  }

  // The signed-in user's party is the default requestor on a new request; apply its defaults once
  // the lookup has loaded, unless the user already filled the header.
  useEffect(() => {
    if (mode !== "add" || hasAppliedDefaultRequestorRef.current || !partyLookupQuery.data) return;
    const party = partyLookupQuery.data.find((option) => option.partyCode === values.partyCode);
    if (!party || !activeParty || party.partyCode !== activeParty.partyCode) return;
    hasAppliedDefaultRequestorRef.current = true;
    if (values.paymentTypeId || values.termId || values.responsibilityCenterCode) return;
    selectRequestor(party);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- applied once per new request
  }, [mode, partyLookupQuery.data, values.partyCode, activeParty?.partyCode]);
  useEffect(() => {
    if (mode !== "add" || !activeParty?.partyCode || !activeParty.partyName) return;
    const applyDefault = (current: RequestForPaymentFormValues) =>
      current.partyCode || current.partyName
        ? current
        : {
            ...current,
            partyCode: activeParty.partyCode,
            partyName: activeParty.partyName,
            items: syncRequestForPaymentItemsWithPayee(current.items, current, activeParty),
          };
    setValues(applyDefault);
    setInitialValues(applyDefault);
  }, [mode, activeParty?.partyCode, activeParty?.partyName]);

  // Guided chat handoff (`?assistant=1`): Requestor (with its header defaults), Payment Method, Project,
  // Responsibility Center and lines. Taken once the party and Responsibility Center lookups have loaded.
  const appliedAssistantRequestRef = useRef<string | null>(null);
  const isAssistantLookupReady = Boolean(partyLookupQuery.data) && !responsibilityCenterQuery.isLoading;
  useEffect(() => {
    if (mode !== "add" || !isAssistantHandoff || !isAssistantLookupReady) return;
    if (appliedAssistantRequestRef.current === (assistantRequestId ?? "")) return;
    appliedAssistantRequestRef.current = assistantRequestId ?? "";
    const prefill = TakeAiAssistantRequestForPaymentPrefill();
    if (!prefill) return;
    hasAppliedDefaultRequestorRef.current = true;
    const party = partyLookupQuery.data?.find((option) => option.partyCode === prefill.partyCode);
    selectRequestor(party ?? { partyCode: prefill.partyCode, partyName: prefill.partyName });
    const paymentMethod = prefill.paymentMethod?.trim().toLocaleLowerCase();
    const paymentType = paymentMethod ? paymentTypes.find((type) => type.paymentType.trim().toLocaleLowerCase() === paymentMethod) : undefined;
    setValues((current) =>
      applyRequestForPaymentAssistantPrefill(current, prefill, {
        paymentType,
        disbursementTypeOptions: lineLookups.disbursementTypeOptions,
        responsibilityCenters: (responsibilityCenterQuery.data ?? []).map((center) => ({
          value: String(center.value),
          name: center.name,
          id: center.centerId,
        })),
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- applied once per assistant request
  }, [mode, isAssistantHandoff, assistantRequestId, isAssistantLookupReady]);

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
    setValues((current) => {
      const next = { ...current, [field]: value };
      // Lines default to the header payee and Remarks, so a change carries over to them.
      if (field === "partyCode" || field === "partyName") return { ...next, items: syncRequestForPaymentItemsWithPayee(current.items, current, next) };
      if (field === "remarks") return { ...next, items: syncRequestForPaymentItemsWithRemarks(current.items, current.remarks, String(value ?? "")) };
      return next;
    });
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updateItems(items: RequestForPaymentItem[]) {
    updateField("items", items);
  }

  function updateItem(rowId: string, updates: Partial<RequestForPaymentItem>) {
    if (isReadonly) return;
    setValues((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === rowId ? { ...item, ...updates } : item)),
    }));
    setErrors((current) => ({ ...current, items: undefined }));
  }

  const headerPayee = { partyCode: values.partyCode, partyName: values.partyName, remarks: values.remarks };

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
      toast.error(getApiErrorMessage(caughtError, "Unable to load exchange rate."));
    }
  }

  function addItems(count = 1) {
    if (isReadonly) return;
    updateItems([...values.items, ...Array.from({ length: count }, () => createBlankRequestForPaymentItem(headerPayee))]);
  }

  function insertItem(rowId: string, position: "above" | "below" = "below") {
    const index = values.items.findIndex((item) => item.id === rowId);
    if (isReadonly || index === -1) return;
    const next = [...values.items];
    next.splice(position === "above" ? index : index + 1, 0, createBlankRequestForPaymentItem(headerPayee));
    updateItems(next);
  }

  /** A duplicate is a manual line: it drops the copied source so the source line is not claimed twice. */
  function duplicateItem(rowId: string) {
    const target = values.items.find((item) => item.id === rowId);
    if (isReadonly || !target) return;
    updateItems([
      ...values.items,
      {
        ...target,
        id: createBlankRequestForPaymentItem().id,
        sourceModule: undefined,
        sourceRecordId: undefined,
        sourceDetailId: undefined,
        sourceTransactionNoSnapshot: undefined,
        sourcePartyCodeSnapshot: undefined,
        sourcePartyNameSnapshot: undefined,
        sourceCurrencyCodeSnapshot: undefined,
        sourceAmountSnapshot: undefined,
      },
    ]);
  }

  function moveItem(fromRowId: string, toRowId: string) {
    const fromIndex = values.items.findIndex((item) => item.id === fromRowId);
    const toIndex = values.items.findIndex((item) => item.id === toRowId);
    if (isReadonly || fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const next = [...values.items];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    updateItems(next);
  }

  function clearItem(rowId: string) {
    if (isReadonly) return;
    updateItems(values.items.map((item) => (item.id === rowId ? { ...createBlankRequestForPaymentItem(headerPayee), id: rowId } : item)));
  }

  function clearItems(action: ModuleDataEntryClearAction) {
    if (isReadonly) return;
    updateItems(clearRequestForPaymentItems(values.items, action, headerPayee));
  }

  function removeItem(rowId: string) {
    if (isReadonly) return;
    updateItems(
      values.items.length <= 1 ? [createBlankRequestForPaymentItem(headerPayee)] : values.items.filter((item) => item.id !== rowId),
    );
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

  async function submitRecord(
    status: RequestForPaymentStatus,
    submitOptions: { skipOnSaved?: boolean } = {},
  ): Promise<RequestForPaymentRecord | undefined> {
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
      // The saving user who is the current approver records that approval now.
      const savedRecord = await recordOwnApprovalAfterSave(
        record ? await updateRequestForPaymentApi(record.id, values, status) : await createRequestForPaymentApi(values, status),
        RequestForPaymentModuleCode, fetchRequestForPaymentById, activeBranchId,
      );
      setRecord(savedRecord);
      setValues(savedRecord.formValues ?? values);
      setInitialValues(savedRecord.formValues ?? values);
      draft.discardDraft();
      await queryClient.invalidateQueries({ queryKey: RequestForPaymentQueryKeys.all });

      const isApproved = savedRecord?.status === RequestForPaymentStatuses.approved;
      const actionVerb = mode === "edit" ? "updated" : isApproved ? "created" : "submitted";
      toast.success(
        status === RequestForPaymentStatuses.draft
          ? "Request for Payment saved as draft."
          : `Request for Payment ${actionVerb} successfully.`,
      );

      if (!submitOptions.skipOnSaved) options.onSaved?.();
      return savedRecord;
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Unable to save the Request for Payment."));
    } finally {
      releaseLock();
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  async function updateStatus(status: RequestForPaymentStatus, reason?: string) {
    if (!record || isSubmittingRef.current) return;
    const releaseLock = acquireModuleActionLock("cash-disbursement:request-for-payment");
    if (!releaseLock) {
      toast.error("Another action is currently in progress. Please wait.");
      return;
    }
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
      releaseLock();
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  function applyCopyDocuments(documents: RequestForPaymentCopyDocument[]) {
    if (isReadonly) return;
    setValues((current) => applyRequestForPaymentCopyDocuments(current, documents));
  }

  // Process flow: Request for Payment -> Cash or Disbursement Voucher.
  const router = useRouter();
  useEffect(() => {
    if (mode === "edit" && record && record.status !== RequestForPaymentStatuses.draft) router.replace(getRequestForPaymentViewLink(record.id));
  }, [mode, record, router]);
  const currentPaymentClassification = paymentTypeStore.paymentTypes.find((type) => type.id === values.paymentTypeId)?.type ?? null;
  const allowedVoucherTypes = getRequestForPaymentAllowedVoucherTypes({
    allowPartialPayments: values.allowPartialPayments,
    paymentClassification: currentPaymentClassification,
  });
  const trackerSteps: ModuleTransactionTrackerStep[] = createRequestForPaymentTrackerSteps({
    documentNo: values.transactionNo,
    allowedVoucherTypes: isDirty || !record?.allowedVoucherTypes ? allowedVoucherTypes : record.allowedVoucherTypes,
    record,
    addLinks: { CV: CashVoucherAddLink, DV: DisbursementVoucherAddLink },
  });

  const workflowSaveConfirmation = useWorkflowSaveConfirmation({
    moduleCode: RequestForPaymentModuleCode, amount: totals.totalAmount, documentLabel: "request for payment", completedVerb: "approve",
  });
  const isWorkflowSaveNeeded = () => !(isReadonly || (record && !isDirty && record.status !== RequestForPaymentStatuses.draft));

  /** Saves (submitting for approval) unless the request is already saved and unchanged. */
  async function saveForWorkflow() {
    if (!isWorkflowSaveNeeded()) return record;
    return submitRecord(RequestForPaymentStatuses.forApproval, { skipOnSaved: true });
  }

  async function handleTrackerStepClick(step: ModuleTransactionTrackerStep) {
    // A Payment step that is already a voucher opens it.
    if (step.code === RequestForPaymentPaymentStepCode && step.href) {
      router.push(step.href);
      return;
    }
    if (step.code !== "CV" && step.code !== "DV") return;
    const voucherType = step.code;
    if (isWorkflowSaveNeeded() && !(await workflowSaveConfirmation.confirm())) return;
    const didSave = isWorkflowSaveNeeded();
    const saved = await saveForWorkflow();
    if (!saved) {
      if (isReadonly) toast.error("Save this Request for Payment before creating a voucher.");
      return;
    }
    // The step saved from Add/Edit: leave the form for the saved record, as Cash and Disbursement Vouchers do.
    if (didSave && mode !== "view") router.replace(getRequestForPaymentViewLink(saved.id));
    if (saved.status === RequestForPaymentStatuses.draft) {
      toast.error(`Submit Request for Payment ${saved.transactionNo} before creating a voucher.`);
      return;
    }
    if (saved.status === RequestForPaymentStatuses.cancelled || saved.status === RequestForPaymentStatuses.disapproved) {
      toast.error(`Request for Payment ${saved.transactionNo} is ${saved.status} and cannot be paid.`);
      return;
    }
    const voucherLabel = getRequestForPaymentVoucherLabel(voucherType);
    if (saved.status === RequestForPaymentStatuses.closed || (saved.balanceAmount !== undefined && saved.amount > 0 && saved.balanceAmount <= 0)) {
      toast.error(`Request for Payment ${saved.transactionNo} is already fully paid.`);
      return;
    }
    if (saved.allowedVoucherTypes && !saved.allowedVoucherTypes.includes(voucherType)) {
      toast.error(`Request for Payment ${saved.transactionNo} is not paid by a ${voucherLabel}.`);
      return;
    }
    const target = `${voucherType === "CV" ? CashVoucherAddLink : DisbursementVoucherAddLink}?${createRequestForPaymentVoucherQuery(saved)}`;
    // Approved (no approval rule approves it on save): continue straight to the voucher.
    if (saved.status === RequestForPaymentStatuses.approved) {
      router.push(target);
      return;
    }
    showApprovalRequiredToast({
      moduleCode: RequestForPaymentModuleCode,
      moduleLabel: "Request for Payment",
      documentNo: saved.transactionNo,
      referenceId: saved.id,
      returnTo: target,
      navigate: router.push,
    });
  }

  return {
    addItems,
    handleTrackerStepClick,
    workflowSaveDialog: workflowSaveConfirmation.dialog,
    trackerSteps,
    applyCopyDocuments,
    clearItem,
    clearItems,
    currencyOptions: transactionCurrency.currencyOptions,
    discardDraft: draft.discardDraft,
    errors,
    hasApprovalSetup,
    hasDiscardableChanges: isDirty,
    isExchangeRateLoading: transactionCurrency.isExchangeRateLoading,
    isPreviewOpen,
    isReadonly,
    isTransactionNumberReadonly: isReadonly || !isTransactionNumberManual,
    isRecordMissing: mode !== "add" && !recordQuery.isLoading && !record,
    isSubmitting,
    mode,
    record,
    duplicateItem,
    insertItem,
    moveItem,
    removeItem,
    saveDraft: draft.saveDraft,
    setIsPreviewOpen,
    submitRecord,
    totals,
    updateCurrency,
    selectRequestor,
    updateField,
    updateItem,
    updateStatus,
    validate,
    values,
  };
}
