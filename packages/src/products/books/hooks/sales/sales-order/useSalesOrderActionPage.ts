"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { SalesOrderHref } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import { showApprovalRequiredToast } from "@gr8books/frontend/products/books/ui/transaction-screen/ApprovalRequiredToast";
import { createSalesOrderFormValues, createSalesOrderRecord } from "@gr8books/frontend/products/books/data/sales/sales-order/SalesOrderData";
import { createSalesQuotationFormValues, recalculateSalesQuotationItem } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import { useSalesOrderStore } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrder";
import { useSalesQuotationStore } from "@gr8books/frontend/products/books/hooks/sales/sales-quotation/useSalesQuotation";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { getPurchaseTransactionNumberSetup } from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import type { SalesQuotationItem, SalesQuotationRecord } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import type { SalesOrderFormErrors, SalesOrderFormMode, SalesOrderFormValues } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";
import { validateSalesQuotationForm } from "@gr8books/frontend/products/books/validations/sales/sales-quotation/SalesQuotationValidation";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";

const SalesOrderAddMode = "add";

const ApprovedQuotationStatus = "Approved";

export function useSalesOrderActionPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const mode = getMode(pathname);
  const isReadonly = mode === "view";
  const { addOrder, isFetching: ordersAreFetching, isLoading: ordersAreLoading, orders, updateOrder } = useSalesOrderStore();
  const { isFetching: quotationsAreFetching, requests: quotations } = useSalesQuotationStore();
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const parties = usePartyManagementStore((state) => state.records);
  const cwtTaxGroups = useTaxDefaultAccountOptionGroups("sales-cwt");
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
  const [cwtEnabled, setCwtEnabledState] = useState(() => Boolean(existingOrder?.items.some((item) => Number(item.ewtRate) > 0)));
  const [errors, setErrors] = useState<SalesOrderFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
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
  const previewRecord = useMemo(() => createSalesOrderRecord({ ...values, items: effectiveItems }, params.recordId ?? "preview"), [effectiveItems, params.recordId, values]);

  useEffect(() => {
    setSourceSalesQuotationId(new URLSearchParams(window.location.search).get("sourceSalesQuotationId"));
  }, []);

  useEffect(() => {
    if (mode !== SalesOrderAddMode || !temporaryNumberPreview) return;
    setValues((current) => ({ ...current, transNo: temporaryNumberPreview }));
  }, [mode, temporaryNumberPreview]);

  useEffect(() => {
    if (mode === SalesOrderAddMode || !existingOrder || loadedOrderRef.current === existingOrder.id) return;
    loadedOrderRef.current = existingOrder.id;
    setValues(createSalesOrderFormValues(existingOrder));
    setCwtEnabledState(existingOrder.items.some((item) => Number(item.ewtRate) > 0));
  }, [existingOrder, mode]);

  useEffect(() => {
    if (mode !== SalesOrderAddMode || !sourceSalesQuotationId || quotationsAreFetching || appliedSourceQuotationRef.current === sourceSalesQuotationId) return;
    const quotation = quotations.find((record) => record.id === sourceSalesQuotationId);
    if (!quotation) return;
    appliedSourceQuotationRef.current = sourceSalesQuotationId;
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
    setValues((current) => ({
      ...current,
      ...createSalesQuotationFormValues(quotation),
      status: current.status,
      transNo: current.transNo,
      items: quotation.items.map((item) => ({ ...item })),
      referenceNo: quotation.transNo,
    }));
    setCwtEnabledState(quotation.items.some((item) => Number(item.ewtRate) > 0));
    setErrors({});
  }, [mode, quotations, quotationsAreFetching, sourceSalesQuotationId]);

  function updateField<TKey extends keyof SalesOrderFormValues>(field: TKey, value: SalesOrderFormValues[TKey]) {
    if (!isReadonly) setValues((current) => ({ ...current, [field]: value }));
  }

  function updateItems(items: SalesQuotationItem[]) {
    if (isReadonly) return;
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
    setCwtEnabledState(enabled);
    if (!enabled) {
      setValues((current) => ({
        ...current,
        items: current.items.map((item) => recalculateSalesQuotationItem({ ...item, ewtRate: 0, ewtAmount: 0 })),
      }));
    }
  }

  function copyFromQuotation(quotation: SalesQuotationRecord) {
    if (isReadonly) return;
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
    setValues((current) => ({
      ...current,
      ...createSalesQuotationFormValues(quotation),
      status: current.status,
      transNo: current.transNo,
      items: quotation.items.map((item) => ({ ...item })),
      referenceNo: quotation.transNo,
    }));
    setCwtEnabledState(quotation.items.some((item) => Number(item.ewtRate) > 0));
    setErrors({});
    toast.success(`Sales quotation ${quotation.transNo} copied.`);
  }

  async function save(navigateAfterSave = true) {
    if (isReadonly || isSubmitting) return undefined;
    const nextValues = { ...values, items: effectiveItems };
    if (mode === "edit" && existingOrder && initialEditValues &&
      (activeBranchId ?? existingOrder.branchUnitId) === existingOrder.branchUnitId &&
      JSON.stringify(nextValues) === JSON.stringify(initialEditValues)) {
      toast.success("No changes to save.");
      if (navigateAfterSave) router.push(`${SalesOrderHref}/view/${existingOrder.id}`);
      return existingOrder;
    }
    if (cwtEnabled && partyCwtSourceKey && partyCwtRate === undefined) {
      toast.error("The Party CWT tax is unavailable. Check the Party tax setup before saving.");
      return undefined;
    }
    const nextErrors = validateSalesQuotationForm(nextValues);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please complete the required sales order fields.");
      return undefined;
    }
    const branchUnitId = activeBranchId ?? existingOrder?.branchUnitId;
    if (branchUnitId == null) {
      toast.error("Select an active branch before saving a Sales Order.");
      return undefined;
    }

    setIsSubmitting(true);
    try {
      const nextOrder = createSalesOrderRecord(nextValues, params.recordId);
      const savedOrder = mode === "edit" ? await updateOrder(nextOrder, branchUnitId) : await addOrder(nextOrder, branchUnitId);
      setValues((current) => ({ ...current, transNo: savedOrder.transNo, status: savedOrder.status }));
      toast.success(mode === "edit" ? "Sales order updated." : "Sales order created.");
      if (navigateAfterSave) router.push(`${SalesOrderHref}/view/${savedOrder.id}`);
      return savedOrder;
    } catch {
      toast.error("Could not save the sales order. Please try again.");
      return undefined;
    } finally {
      setIsSubmitting(false);
    }
  }

  return {
    cwtEnabled,
    copyFromQuotation,
    effectiveItems,
    errors,
    existingOrder,
    isLoading: ordersAreLoading || ordersAreFetching,
    isReadonly,
    isCwtRateFromParty: cwtEnabled && partyCwtRate !== undefined,
    isSubmitting,
    mode,
    needsRecord: mode !== SalesOrderAddMode,
    previewRecord,
    allQuotations: quotations,
    quotations: quotations.filter((quotation) => quotation.status === "Open" || quotation.status === ApprovedQuotationStatus),
    save,
    setCwtEnabled,
    updateField,
    updateItems,
    values,
  };
}

function getMode(pathname: string): SalesOrderFormMode {
  if (pathname.includes("/edit/")) return "edit";
  if (pathname.includes("/view/")) return "view";
  return SalesOrderAddMode;
}
