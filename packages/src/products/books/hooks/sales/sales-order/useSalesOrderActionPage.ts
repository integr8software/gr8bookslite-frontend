"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import toast from "react-hot-toast";
import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { AiAssistantSalesOrderPrefillStorageKey } from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { createSalesOrderFormValues, createSalesOrderRecord } from "@gr8books/frontend/products/books/data/sales/sales-order/SalesOrderData";
import {
  createSalesQuotationFormValues,
  createSalesQuotationId,
  emptySalesQuotationItem,
  recalculateSalesQuotationItem,
} from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useSalesOrderStore } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrder";
import { useSalesQuotationStore } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation/useSalesQuotation";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { getPurchaseTransactionNumberSetup } from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import type { AiAssistantSalesOrderPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import type { SalesQuotationRecord } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import { compareSalesFlowSources, earlierOpenSource } from "@gr8books/frontend/products/books/data/sales/SalesFlowFifo";
import type { SalesOrderFormErrors, SalesOrderFormMode, SalesOrderFormValues, SalesOrderRecord } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";
import { validateSalesQuotationForm } from "@gr8books/frontend/products/books/validations/sales/sales-quotation/SalesQuotationValidation";

const SalesOrderAddMode = "add";

const ApprovedQuotationStatus = "Approved";

export function useSalesOrderActionPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const mode = getMode(pathname);
  const isReadonly = mode === "view";
  const { addOrder, canCreateDiscount, canEditDiscount, isFetching: ordersAreFetching, isLoading: ordersAreLoading, orders, updateOrder } = useSalesOrderStore();
  const { isFetching: quotationsAreFetching, requests: quotations } = useSalesQuotationStore();
  const parties = usePartyManagementStore((state) => state.records);
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const [sourceSalesQuotationId, setSourceSalesQuotationId] = useState<string | null>(null);
  const appliedSourceQuotationRef = useRef<string | null>(null);
  const loadedOrderRef = useRef<string | null>(null);
  const existingOrder = orders.find((order) => order.id === params.recordId);
  const initialEditValues = useMemo(
    () => existingOrder ? createSalesOrderFormValues(existingOrder) : undefined,
    [existingOrder],
  );
  const orderNumberSetup = useMemo(
    () => getPurchaseTransactionNumberSetup(transactionNumberSetup.setups, "SO", activeBranchId),
    [activeBranchId, transactionNumberSetup.setups],
  );
  const temporaryNumberPreview = orderNumberSetup
    ? `${orderNumberSetup.prefix}TMP-${String(orderNumberSetup.temporaryCurrentNumber ?? orderNumberSetup.startingNumber).padStart(orderNumberSetup.padding, "0")}${orderNumberSetup.suffix}`
    : "";
  const [values, setValues] = useState<SalesOrderFormValues>(() => createSalesOrderFormValues(existingOrder));
  const [copiedItems, setCopiedItems] = useState<SalesOrderFormValues["items"]>([]);
  const [errors, setErrors] = useState<SalesOrderFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const previewRecord = useMemo(() => createSalesOrderRecord(values, params.recordId ?? "preview"), [params.recordId, values]);

  useEffect(() => {
    appliedSourceQuotationRef.current = null;
  }, [activeBranchId]);

  const applyQuotation = useCallback((quotation: SalesQuotationRecord) => {
    if (quotation.branchUnitId !== activeBranchId) {
      toast.error("Select the branch of this Sales Quotation before copying it.");
      return false;
    }
    const olderQuotation = earlierOpenSource(quotations.filter((candidate) => candidate.status === ApprovedQuotationStatus), quotation,
      (candidate) => hasQuotationBalance(candidate, orders));
    if (olderQuotation) {
      toast.error(`Complete older Sales Quotation ${olderQuotation.transNo} first (FIFO).`);
      return false;
    }
    const linkedOrders = orders.filter((order) =>
      order.id !== existingOrder?.id && order.status !== "Cancelled" &&
      (order.sourceQuotationId === quotation.id || (!order.sourceQuotationId && order.referenceNo === quotation.transNo && order.branchUnitId === quotation.branchUnitId)),
    );
    const allocatedLines = linkedOrders.flatMap((order) => order.items);
    const items = quotation.items.flatMap((item) => {
      const allocated = allocatedLines.reduce((sum, line) =>
        (line.sourceQuotationEntryId ? line.sourceQuotationEntryId === item.id :
          line.itemId === item.itemId && line.itemCode === item.itemCode && line.uom === item.uom) ? sum + Number(line.quantity) : sum, 0);
      const quantity = Math.round((Number(item.quantity) - allocated) * 1e6) / 1e6;
      return quantity > 0 ? [recalculateSalesQuotationItem({ ...item, id: createSalesQuotationId("item"), quantity, sourceQuotationEntryId: item.id })] : [];
    });
    if (!items.length) {
      toast.error("This Sales Quotation has no remaining quantity to order.");
      return false;
    }
    const party = parties.find((record) => record.partyCodeNo === quotation.partyCode);
    setValues((current) => ({
      ...current,
      ...createSalesQuotationFormValues(quotation),
      status: current.status,
      transNo: current.transNo,
      prDate: current.prDate,
      contactPerson: party?.contactPerson ?? "",
      contactNo: party?.contactNo ?? "",
      items,
      referenceNo: quotation.transNo,
      sourceQuotationId: quotation.id,
    }));
    setCopiedItems(items);
    setErrors({});
    return true;
  }, [activeBranchId, existingOrder?.id, orders, parties, quotations]);

  useEffect(() => {
    const search = new URLSearchParams(window.location.search);
    setSourceSalesQuotationId(search.get("sourceSalesQuotationId"));

    if (mode === SalesOrderAddMode && search.get("assistant") === "1") {
      const prefill = loadAssistantSalesOrderPrefill();
      if (prefill) {
        setValues((current) => applyAssistantSalesOrderPrefill(current, prefill));
        clearAssistantSalesOrderPrefill();
      }
    }
  }, [mode]);

  useEffect(() => {
    if (mode !== SalesOrderAddMode || !temporaryNumberPreview) return;
    setValues((current) => ({ ...current, transNo: temporaryNumberPreview }));
  }, [mode, temporaryNumberPreview]);

  useEffect(() => {
    if (mode === SalesOrderAddMode || !existingOrder || loadedOrderRef.current === existingOrder.id) return;
    loadedOrderRef.current = existingOrder.id;
    setValues(createSalesOrderFormValues(existingOrder));
  }, [existingOrder, mode]);

  useEffect(() => {
    if (mode !== SalesOrderAddMode || !sourceSalesQuotationId || quotationsAreFetching || ordersAreFetching || ordersAreLoading || appliedSourceQuotationRef.current === sourceSalesQuotationId) return;
    const quotation = quotations.find((record) => record.id === sourceSalesQuotationId);
    if (!quotation) return;
    if (quotation.status !== ApprovedQuotationStatus) {
      appliedSourceQuotationRef.current = sourceSalesQuotationId;
      showApprovalRequiredToast({
        moduleCode: "SQ",
        moduleLabel: "Sales Quotation",
        documentNo: quotation.transNo,
        referenceId: quotation.id,
        returnTo: `${SalesOrderHref}/add?sourceSalesQuotationId=${encodeURIComponent(quotation.id)}`,
        navigate: router.push,
      });
      return;
    }
    applyQuotation(quotation);
    appliedSourceQuotationRef.current = sourceSalesQuotationId;
  }, [applyQuotation, mode, ordersAreFetching, ordersAreLoading, quotations, quotationsAreFetching, router, sourceSalesQuotationId]);

  function updateField<TKey extends keyof SalesOrderFormValues>(field: TKey, value: SalesOrderFormValues[TKey]) {
    if (!isReadonly) setValues((current) => ({ ...current, [field]: value }));
  }

  function copyFromQuotation(quotation: SalesQuotationRecord) {
    if (isReadonly || values.referenceNo) return;
    if (quotation.status !== ApprovedQuotationStatus) {
      showApprovalRequiredToast({
        moduleCode: "SQ",
        moduleLabel: "Sales Quotation",
        documentNo: quotation.transNo,
        referenceId: quotation.id,
        returnTo: `${SalesOrderHref}/add?sourceSalesQuotationId=${encodeURIComponent(quotation.id)}`,
        navigate: router.push,
      });
      return;
    }
    if (!applyQuotation(quotation)) return;
    toast.success(`Sales quotation ${quotation.transNo} copied.`);
  }

  async function save(navigateAfterSave = true) {
    if (isReadonly || isSubmitting) return undefined;
    if (mode === "edit" && existingOrder && initialEditValues &&
      (activeBranchId ?? existingOrder.branchUnitId) === existingOrder.branchUnitId &&
      JSON.stringify(values) === JSON.stringify(initialEditValues)) {
      toast.success("No changes to save.");
      if (navigateAfterSave) router.push(`${SalesOrderHref}/view/${existingOrder.id}`);
      return existingOrder;
    }
    const nextErrors = validateSalesQuotationForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please complete the required sales order fields.");
      return undefined;
    }
    const branchUnitId = (values.referenceNo ? existingOrder?.branchUnitId : undefined) ?? activeBranchId ?? existingOrder?.branchUnitId;
    if (branchUnitId == null) {
      toast.error("Select an active branch before saving a Sales Order.");
      return undefined;
    }

    setIsSubmitting(true);
    try {
      const nextOrder = createSalesOrderRecord(values, params.recordId);
      const savedOrder = mode === "edit" ? await updateOrder(nextOrder, branchUnitId) : await addOrder(nextOrder, branchUnitId);
      setValues(createSalesOrderFormValues(savedOrder));
      toast.success(mode === "edit" ? "Sales order updated." : "Sales order created.");
      if (navigateAfterSave) router.push(`${SalesOrderHref}/view/${savedOrder.id}`);
      return savedOrder;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save the sales order. Please try again."));
      return undefined;
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    canEditDiscount: (mode === "add" ? canCreateDiscount : canEditDiscount) && values.status !== "Approved",
    copiedItems,
    copyFromQuotation,
    errors,
    existingOrder,
    orders,
    isLoading: ordersAreLoading || ordersAreFetching,
    isReadonly,
    isSubmitting,
    mode,
    needsRecord: mode !== SalesOrderAddMode,
    previewRecord,
    allQuotations: quotations,
    quotations: quotations.filter((quotation) => quotation.status === ApprovedQuotationStatus && quotation.branchUnitId === activeBranchId &&
      !earlierOpenSource(quotations, quotation, (candidate) => candidate.status === ApprovedQuotationStatus && hasQuotationBalance(candidate, orders)))
      .sort(compareSalesFlowSources),
    save,
    updateField,
    values,
  };
}

function getMode(pathname: string): SalesOrderFormMode {
  if (pathname.includes("/edit/")) return "edit";
  if (pathname.includes("/view/")) return "view";
  return SalesOrderAddMode;
}

function hasQuotationBalance(quotation: SalesQuotationRecord, orders: SalesOrderRecord[]) {
  const allocated = orders
    .filter((order) => !["cancelled", "canceled"].includes(order.status.toLowerCase()) &&
      (order.sourceQuotationId === quotation.id || (!order.sourceQuotationId && order.referenceNo === quotation.transNo)))
    .flatMap((order) => order.items);
  return quotation.items.some((item) => Number(item.quantity) - allocated
    .filter((line) => line.sourceQuotationEntryId === item.id ||
      (!line.sourceQuotationEntryId && line.itemId === item.itemId && line.itemCode === item.itemCode && line.uom === item.uom))
    .reduce((total, line) => total + Number(line.quantity), 0) > 0.000001);
}

function loadAssistantSalesOrderPrefill() {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = window.localStorage.getItem(AiAssistantSalesOrderPrefillStorageKey);
    return stored ? (JSON.parse(stored) as AiAssistantSalesOrderPrefill) : null;
  } catch {
    return null;
  }
}

function clearAssistantSalesOrderPrefill() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(AiAssistantSalesOrderPrefillStorageKey);
}

function applyAssistantSalesOrderPrefill(
  values: SalesOrderFormValues,
  prefill: AiAssistantSalesOrderPrefill,
): SalesOrderFormValues {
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
    contactPerson: prefill.contactPerson || values.contactPerson,
    contactNo: prefill.contactNo || values.contactNo,
    referenceNo: prefill.sourceReferenceNo || values.referenceNo,
    forDepartment: prefill.department || values.forDepartment,
    remarks: prefill.remarks || values.remarks,
    items,
  };
}
