"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { SalesQuotationHref } from "@gr8books/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { AiAssistantSalesQuotationPrefillStorageKey } from "@gr8books/shared/constants/ai-assistant/AiAssistantConstants";
import {
  createSalesQuotationFormValues,
  createSalesQuotationId,
  createSalesQuotationRecord,
  emptySalesQuotationItem,
  recalculateSalesQuotationItem,
} from "@gr8books/books/data/sales/sales-quotation/SalesQuotationData";
import { FormatTinNumber } from "@gr8books/shared/data/tax/TaxData";
import type {
  SalesQuotationFormErrors,
  SalesQuotationFormValues,
  SalesQuotationItem,
  SalesQuotationFormMode,
} from "@gr8books/books/types/sales/sales-quotation/SalesQuotationTypes";
import type { AiAssistantSalesQuotationPrefill } from "@gr8books/shared/types/ai-assistant/AiAssistantTypes";
import { validateSalesQuotationForm } from "@gr8books/books/validations/sales/sales-quotation/SalesQuotationValidation";
import { useSalesQuotationStore } from "@gr8books/books/hooks/sales/sales-quotation/useSalesQuotation";
import { useTransactionNumberSetupStore } from "@gr8books/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { useAppStore } from "@gr8books/platform/hooks/app-shell/app/useAppStore";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/shared/hooks/module/useModuleDraft";
import { acquireModuleActionLock } from "@gr8books/shared/hooks/module/ModuleActionLock";
import { recordSalesQuotationAuditLog } from "@gr8books/books/services/sales/sales-quotation/SalesQuotationAuditLog";
import { getPurchaseTransactionNumberSetup } from "@gr8books/books/services/purchasing/PurchaseTransactionNumbering";

const SalesQuotationAddMode = "add";

export function useSalesQuotationActionPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const { addRequest, isLoading, requests, updateRequest } = useSalesQuotationStore();
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeBranchName = useAppStore((state) => state.activeBranchName);
  const mode = getSalesQuotationFormMode(pathname);
  const isReadonly = mode === "view";
  const existingRequest = requests.find((request) => request.id === params.recordId);
  const salesQuotationNumberSetup = useMemo(
    () => getPurchaseTransactionNumberSetup(transactionNumberSetup.setups, "SQ", activeBranchId),
    [activeBranchId, transactionNumberSetup.setups],
  );
  const isTransactionNumberReadonly = mode === SalesQuotationAddMode && salesQuotationNumberSetup?.inputMode === "Auto";
  const temporaryTransactionNumberPreview = salesQuotationNumberSetup
    ? `${salesQuotationNumberSetup.prefix}TMP-${String(salesQuotationNumberSetup.temporaryCurrentNumber ?? salesQuotationNumberSetup.startingNumber).padStart(salesQuotationNumberSetup.padding, "0")}${salesQuotationNumberSetup.suffix}`
    : "";
  const assistantPrefill = mode === SalesQuotationAddMode && searchParams.get("assistant") === "1" ? loadAssistantSalesQuotationPrefill() : null;
  const [values, setValues] = useState<SalesQuotationFormValues>(() => {
    const initialValues = createSalesQuotationFormValues(existingRequest);

    if (!assistantPrefill) {
      return initialValues;
    }

    return applyAssistantSalesQuotationPrefill(initialValues, assistantPrefill);
  });
  const [errors, setErrors] = useState<SalesQuotationFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const loadedRequestIdRef = useRef<string | null>(null);
  const [showPreview, setShowPreview] = useState(searchParams.get("preview") === "1");

  useEffect(() => {
    if (mode !== SalesQuotationAddMode || !temporaryTransactionNumberPreview) {
      return;
    }

    setValues((current) => ({ ...current, transNo: temporaryTransactionNumberPreview }));
  }, [mode, temporaryTransactionNumberPreview]);

  useEffect(() => {
    if (mode === SalesQuotationAddMode || !existingRequest || loadedRequestIdRef.current === existingRequest.id) {
      return;
    }

    loadedRequestIdRef.current = existingRequest.id;
    setValues(createSalesQuotationFormValues(existingRequest));
  }, [existingRequest, mode]);

  useEffect(() => {
    if (!assistantPrefill) {
      return;
    }

    clearAssistantSalesQuotationPrefill();
  }, [assistantPrefill]);

  const previewRecord = useMemo(() => createSalesQuotationRecord(values, params.recordId ?? "preview"), [params.recordId, values]);
  const draft = useModuleDraft({
    enabled: !isReadonly,
    key: createModuleDraftKey({
      mode,
      moduleId: "sales:sales-quotation",
      recordId: params.recordId,
    }),
    setValues,
    values,
  });

  function updateField<TKey extends keyof SalesQuotationFormValues>(field: TKey, value: SalesQuotationFormValues[TKey]) {
    if (isReadonly || (field === "transNo" && isTransactionNumberReadonly)) {
      return;
    }

    const nextValue = field === "vatRegTin" && typeof value === "string" ? FormatTinNumber(value) : value;

    setValues((current) => {
      return { ...current, [field]: nextValue };
    });
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function updateItem(itemId: string, field: keyof SalesQuotationItem, value: string | number) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({
      ...current,
      items: current.items.map((item) => (item.id === itemId ? { ...item, [field]: value } : item)),
    }));
    setErrors((current) => ({ ...current, items: undefined }));
  }

  function updateItems(items: SalesQuotationItem[]) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({ ...current, items }));
    setErrors((current) => ({ ...current, items: undefined }));
  }

  function updateAccountingEntries(accountingEntries: NonNullable<SalesQuotationFormValues["accountingEntries"]>) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({ ...current, accountingEntries }));
  }

  function addItem() {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({
      ...current,
      items: [
        ...current.items,
        recalculateSalesQuotationItem({
          ...emptySalesQuotationItem,
          id: createSalesQuotationId("item"),
          vatInclusive: current.vatInclusiveMode === "VAT Inc" ? "True" : "False",
        }),
      ],
    }));
    setErrors((current) => ({ ...current, items: undefined }));
  }

  function removeItem(itemId: string) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({
      ...current,
      items: current.items.length > 1 ? current.items.filter((item) => item.id !== itemId) : current.items,
    }));
    setErrors((current) => ({ ...current, items: undefined }));
  }

  async function handleSubmit(navigateAfterSave = true) {
    if (isReadonly || isSubmittingRef.current) {
      return undefined;
    }

    const releaseSubmitLock = acquireModuleActionLock(`sales:sales-quotation:submit:${mode}:${params.recordId ?? values.transNo}`);

    if (!releaseSubmitLock) {
      return undefined;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    const nextErrors = validateSalesQuotationForm(values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please complete the required sales quotation fields.");
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      return undefined;
    }

    try {
      const branchUnitId = activeBranchId ?? existingRequest?.branchUnitId;
      if (branchUnitId == null) {
        throw new Error("Select an active branch before saving a Sales Quotation.");
      }

      let nextRequest = createSalesQuotationRecord(values, params.recordId);

      if (mode === "edit") {
        nextRequest = await updateRequest(nextRequest, branchUnitId);
        recordSalesQuotationAuditLog("UPDATE", nextRequest, {
          branchId: activeBranchId,
          branchName: activeBranchName,
        });
        toast.success("Sales quotation updated.");
      } else {
        nextRequest = await addRequest(nextRequest, branchUnitId);
        recordSalesQuotationAuditLog("CREATE", nextRequest, {
          branchId: activeBranchId,
          branchName: activeBranchName,
        });
        toast.success("Sales quotation created.");
      }

      setValues((current) => ({ ...current, transNo: nextRequest.transNo, status: nextRequest.status }));
      draft.clearDraft();
      if (navigateAfterSave) {
        router.push(`${SalesQuotationHref}/view/${nextRequest.id}`);
      }
      return nextRequest;
    } catch {
      toast.error("Could not save the sales quotation. Please try again.");
      return undefined;
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
    }
  }

  return {
    addItem,
    errors,
    existingRequest,
    handleSubmit,
    isSubmitting,
    isReadonly,
    isTransactionNumberReadonly,
    isLoading,
    mode,
    needsRecord: mode === "edit" || mode === "view",
    previewRecord,
    removeItem,
    setShowPreview,
    showPreview,
    updateField,
    updateAccountingEntries,
    updateItem,
    updateItems,
    values,
  };
}

function getSalesQuotationFormMode(pathname: string): SalesQuotationFormMode {
  if (pathname.includes("/edit/")) {
    return "edit";
  }

  if (pathname.includes("/view/")) {
    return "view";
  }

  return SalesQuotationAddMode;
}

function loadAssistantSalesQuotationPrefill() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = window.localStorage.getItem(AiAssistantSalesQuotationPrefillStorageKey);

    if (!stored) {
      return null;
    }

    return JSON.parse(stored) as AiAssistantSalesQuotationPrefill;
  } catch {
    return null;
  }
}

function clearAssistantSalesQuotationPrefill() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AiAssistantSalesQuotationPrefillStorageKey);
}

function applyAssistantSalesQuotationPrefill(
  values: SalesQuotationFormValues,
  prefill: AiAssistantSalesQuotationPrefill,
): SalesQuotationFormValues {
  const items =
    prefill.items && prefill.items.length > 0
      ? prefill.items.map((item) => ({
          ...emptySalesQuotationItem,
          id: createSalesQuotationId("item"),
          itemName: item.description ?? "",
          quantity: Number(item.quantity) || 1,
          uom: item.uom || "PC",
          itemPrice: Number(item.itemPrice) || 0,
        }))
      : values.items;

  return {
    ...values,
    partyName: prefill.partyName || values.partyName,
    forDepartment: prefill.department || values.forDepartment,
    remarks: prefill.remarks || values.remarks,
    items,
  };
}
