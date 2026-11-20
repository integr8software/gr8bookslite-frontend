"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { SalesQuotationHref } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import { AiAssistantSalesQuotationPrefillStorageKey } from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import {
  createSalesQuotationFormValues,
  createSalesQuotationId,
  createSalesQuotationRecord,
  emptySalesQuotationItem,
  recalculateSalesQuotationItem,
} from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { FormatTinNumber } from "@gr8books/frontend/shared/data/tax/TaxData";
import type {
  SalesQuotationFormErrors,
  SalesQuotationFormValues,
  SalesQuotationItem,
  SalesQuotationFormMode,
} from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import type { AiAssistantSalesQuotationPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import { validateSalesQuotationForm } from "@gr8books/frontend/products/books/validations/sales/sales-quotation/SalesQuotationValidation";
import { useSalesQuotationStore } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation/useSalesQuotation";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { getPurchaseTransactionNumberSetup } from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";

const SalesQuotationAddMode = "add";

export function useSalesQuotationActionPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const { addRequest, isLoading, requests, updateRequest } = useSalesQuotationStore();
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const mode = getSalesQuotationFormMode(pathname);
  const isReadonly = mode === "view";
  const existingRequest = requests.find((request) => request.id === params.recordId);
  const initialEditValues = useMemo(
    () => existingRequest ? createSalesQuotationFormValues(existingRequest) : undefined,
    [existingRequest],
  );
  const parties = usePartyManagementStore((state) => state.records);
  const cwtTaxGroups = useTaxDefaultAccountOptionGroups("sales-cwt");
  const salesQuotationNumberSetup = useMemo(
    () => getPurchaseTransactionNumberSetup(transactionNumberSetup.setups, "SQ", activeBranchId),
    [activeBranchId, transactionNumberSetup.setups],
  );
  const isTransactionNumberReadonly = mode !== SalesQuotationAddMode || salesQuotationNumberSetup?.inputMode === "Auto";
  const temporaryTransactionNumberPreview = salesQuotationNumberSetup
    ? `${salesQuotationNumberSetup.prefix}TMP-${String(salesQuotationNumberSetup.temporaryCurrentNumber ?? salesQuotationNumberSetup.startingNumber).padStart(salesQuotationNumberSetup.padding, "0")}${salesQuotationNumberSetup.suffix}`
    : "";
  const assistantRequest = searchParams.get("assistantRequest");
  const assistantPrefill = mode === SalesQuotationAddMode && searchParams.get("assistant") === "1" ? loadAssistantSalesQuotationPrefill() : null;
  const [values, setValues] = useState<SalesQuotationFormValues>(() => {
    const initialValues = createSalesQuotationFormValues(existingRequest);

    if (!assistantPrefill) {
      return initialValues;
    }

    return applyAssistantSalesQuotationPrefill(initialValues, assistantPrefill);
  });
  const [cwtEnabled, setCwtEnabledState] = useState(() => Boolean(existingRequest?.items.some((item) => Number(item.ewtRate) > 0)));
  const cwtVisibilityChangedRef = useRef(false);
  const [errors, setErrors] = useState<SalesQuotationFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const loadedRequestIdRef = useRef<string | null>(null);
  const [showPreview, setShowPreview] = useState(searchParams.get("preview") === "1");
  const partyCwtSourceKey = parties.find((party) => party.partyCodeNo === values.partyCode)?.defaultSalesCwtTaxSourceKey;
  const partyCwtRate = useMemo(() => {
    if (!partyCwtSourceKey) return undefined;
    const tax = cwtTaxGroups.data?.flatMap((group) => group.options).find((option) => option.sourceKey === partyCwtSourceKey && option.status === "ACTIVE");
    const rate = Number(tax?.taxRate?.trim().replace(/%$/, ""));
    return tax && Number.isFinite(rate) && rate >= 0 ? rate : undefined;
  }, [cwtTaxGroups.data, partyCwtSourceKey]);
  const effectiveItems = useMemo(
    () => !cwtEnabled
      ? values.items.map((item) => recalculateSalesQuotationItem({ ...item, ewtRate: 0, ewtAmount: 0 }))
      : partyCwtRate === undefined
        ? values.items
        : values.items.map((item) => recalculateSalesQuotationItem({ ...item, ewtRate: partyCwtRate })),
    [cwtEnabled, partyCwtRate, values.items],
  );

  useEffect(() => {
    if (!cwtVisibilityChangedRef.current && values.items.some((item) => Number(item.ewtRate) > 0)) {
      setCwtEnabledState(true);
    }
  }, [values.items]);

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
    if (!cwtVisibilityChangedRef.current) {
      setCwtEnabledState(existingRequest.items.some((item) => Number(item.ewtRate) > 0));
    }
  }, [existingRequest, mode]);

  useEffect(() => {
    if (mode !== SalesQuotationAddMode || searchParams.get("assistant") !== "1") {
      return;
    }

    const latestPrefill = loadAssistantSalesQuotationPrefill();
    if (latestPrefill) {
      setValues((current) => applyAssistantSalesQuotationPrefill(current, latestPrefill));
      clearAssistantSalesQuotationPrefill();
    } else if (assistantPrefill) {
      clearAssistantSalesQuotationPrefill();
    }
  }, [assistantPrefill, assistantRequest, mode, searchParams]);

  const previewRecord = useMemo(() => createSalesQuotationRecord({ ...values, items: effectiveItems }, params.recordId ?? "preview"), [effectiveItems, params.recordId, values]);
  const draft = useModuleDraft({
    enabled: !isReadonly && (mode === SalesQuotationAddMode || Boolean(initialEditValues)),
    restoreOnMount: !assistantPrefill && searchParams.get("assistant") !== "1",
    initialValues: initialEditValues,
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

    setValues((current) => ({
      ...current,
      items: !cwtEnabled || partyCwtRate === undefined ? items : items.map((item) => recalculateSalesQuotationItem({
        ...item,
        ewtRate: current.items.find((original) => original.id === item.id)?.ewtRate ?? 0,
      })),
    }));
    setErrors((current) => ({ ...current, items: undefined }));
  }

  function setCwtEnabled(enabled: boolean) {
    if (isReadonly) return;
    cwtVisibilityChangedRef.current = true;
    setCwtEnabledState(enabled);
    if (!enabled) {
      setValues((current) => ({
        ...current,
        items: current.items.map((item) => recalculateSalesQuotationItem({ ...item, ewtRate: 0, ewtAmount: 0 })),
      }));
    }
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

    if (mode === "edit" && existingRequest && initialEditValues && JSON.stringify({ ...values, items: effectiveItems }) === JSON.stringify(initialEditValues)) {
      draft.clearDraft();
      toast.success("No changes to save.");
      if (navigateAfterSave) router.push(`${SalesQuotationHref}/view/${existingRequest.id}`);
      return existingRequest;
    }

    if (cwtEnabled && partyCwtSourceKey && partyCwtRate === undefined) {
      toast.error("The Party CWT tax is unavailable. Check the Party tax setup before saving.");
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
      toast.error(Object.values(nextErrors).find((message) => typeof message === "string") ?? "Please complete the required sales quotation fields.");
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

      let nextRequest = createSalesQuotationRecord({ ...values, items: effectiveItems }, params.recordId);

      if (mode === "edit") {
        nextRequest = await updateRequest(nextRequest, branchUnitId);
        toast.success("Sales quotation updated.");
      } else {
        nextRequest = await addRequest(nextRequest, branchUnitId);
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
    cwtEnabled,
    errors,
    existingRequest,
    effectiveItems,
    handleSubmit,
    isSubmitting,
    isReadonly,
    isTransactionNumberReadonly,
    isCwtRateFromParty: cwtEnabled && partyCwtRate !== undefined,
    isLoading,
    mode,
    needsRecord: mode === "edit" || mode === "view",
    previewRecord,
    removeItem,
    setCwtEnabled,
    setShowPreview,
    showPreview,
    updateField,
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
      ? prefill.items.map((item) =>
          recalculateSalesQuotationItem({
            ...emptySalesQuotationItem,
            id: createSalesQuotationId("item"),
            itemId: item.itemId ?? "",
            itemCode: item.itemCode ?? "",
            barcode: item.barcode ?? "",
            itemCategory: item.itemCategory ?? "",
            itemName: item.description ?? "",
            quantity: Number(item.quantity) || 1,
            uom: item.uom || "PC",
            itemPrice: Number(item.itemPrice) || 0,
            vatInclusive: values.vatInclusiveMode === "VAT Inc" ? "True" : "False",
          }),
        )
      : values.items;

  return {
    ...values,
    partyCode: prefill.partyCode || values.partyCode,
    partyName: prefill.partyName || values.partyName,
    partyAddress: prefill.partyAddress || values.partyAddress,
    forDepartment: prefill.department || values.forDepartment,
    remarks: prefill.remarks || values.remarks,
    items,
  };
}
