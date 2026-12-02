"use client";

import { formatPurchaseTypesFromSelection, parsePurchaseTypesToSelection } from "@gr8books/frontend/products/books/data/party-management/PartyPurchaseTypeData";
import { isAxiosError } from "axios";
import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { PurchaseOrderHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { AiAssistantPurchaseOrderPrefillStorageKey } from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import {
  getCanvassFormTotal,
  getSelectedSupplierCost,
  loadCanvassForms,
} from "@gr8books/frontend/products/books/data/purchasing/canvass-form/CanvassFormData";
import {
  formatPurchaseRequestCurrency,
  getPurchaseRequestTotal,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import {
  createBlankPurchaseOrderItem,
  createPurchaseOrderId,
  createPurchaseOrderFormValues,
  createPurchaseOrderRecord,
  formatPartyAddress,
  generateDefaultPaymentSchedule,
  getPurchaseOrderPartyAddress,
  getPurchaseOrderTotals,
  hasPartyTaxInformation,
  recalculatePurchaseOrderItem,
  getPurchaseOrderUsedSourceNos,
  getPurchaseRequestLineRemainingQuantity,
  getPurchaseRequestOrderedQuantities,
  isCopyablePurchaseRequest,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermDropdownOptions";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { getPartyDefaultEwtCode } from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import { getEwtPercentFromCode } from "@gr8books/frontend/shared/data/tax/TaxData";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { usePurchaseOrderStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrder";
import { createPurchaseOrder, fetchPurchaseOrder, mapPurchaseOrderResponse, updatePurchaseOrder } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderApi";
import { PurchaseOrderQueryKeys } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderQueryKeys";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";
import { usePurchaseRequestStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-request/usePurchaseRequest";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import type {
  PurchaseOrderFormErrors,
  PurchaseOrderAccountingEntry,
  PurchaseOrderFormMode,
  PurchaseOrderFormValues,
  PurchaseOrderItem,
  PurchaseOrderRecord,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { AiAssistantPurchaseOrderPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import type { CanvassFormItem, CanvassFormRecord } from "@gr8books/frontend/products/books/types/purchasing/canvass-form/CanvassFormTypes";
import type { PurchaseRequestItem, PurchaseRequestRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { fetchServicesMaintenanceOptions } from "@gr8books/frontend/products/books/services/financial-maintenance/services-maintenance/ServicesMaintenanceApi";
import { ServicesMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-maintenance/services-maintenance/ServicesMaintenanceQueryKeys";
import { validatePurchaseOrderForm } from "@gr8books/frontend/products/books/validations/purchasing/purchase-order/PurchaseOrderValidation";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import {
  getNextPurchaseTransactionNumberPreview,
  getPurchaseTransactionNumberSetup,
} from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";

const PurchaseOrderAddMode = "add";

export function usePurchaseOrderFormPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const searchParams = useSearchParams();
  const { orders, isLoading: ordersLoading } = usePurchaseOrderStore();
  const itemDescriptionOptions = useItemManagementStore(selectPurchasableItemOptions);
  const accessToken = useAppStore((state) => state.accessToken);
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const companyId = authProfileQuery.data?.activeCompanyId ?? null;
  const queryClient = useQueryClient();
  const { requests: purchaseRequests, isLoading: purchaseRequestsLoading, isRefreshing: purchaseRequestsRefreshing } = usePurchaseRequestStore();
  const { records: partyRecords } = usePartyManagementStore();
  const { terms: termRecords } = useTermDropdownOptions();
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const canvassForms = useMemo(() => loadCanvassForms(), []);
  const mode = getPurchaseOrderFormMode(pathname);
  const isReadonly = mode === "view";
  const listOrder = findPurchaseOrderByRouteId(orders, params.recordId);
  const detailQuery = useQuery({
    queryKey: PurchaseOrderQueryKeys.record(params.recordId),
    queryFn: () => fetchPurchaseOrder(params.recordId as string),
    enabled: Boolean(params.recordId) && (mode === "edit" || mode === "view") && !listOrder,
    retry: false,
  });
  const existingOrder = listOrder ?? detailQuery.data;
  const initialValues = useMemo(() => createPurchaseOrderFormValues(existingOrder), [existingOrder]);
  const [values, setValues] = useState<PurchaseOrderFormValues>(initialValues);
  const purchaseOrderNumberSetup = useMemo(
    () => getPurchaseTransactionNumberSetup(transactionNumberSetup.setups, "PO", activeBranchId),
    [activeBranchId, transactionNumberSetup.setups],
  );
  const isTransactionNumberReadonly = mode === PurchaseOrderAddMode;
  const transactionNumberPreview = getNextPurchaseTransactionNumberPreview(purchaseOrderNumberSetup);
  useEffect(() => {
    if (mode !== PurchaseOrderAddMode || !isTransactionNumberReadonly || !transactionNumberPreview) return;
    setValues((current) => ({ ...current, transNo: transactionNumberPreview }));
  }, [isTransactionNumberReadonly, mode, transactionNumberPreview]);
  const [errors, setErrors] = useState<PurchaseOrderFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const [showPreview, setShowPreview] = useState(searchParams.get("preview") === "1");
  const sourcePurchaseRequestId = searchParams.get("sourcePurchaseRequestId") ?? "";
  const autoCopiedPurchaseRequestIdRef = useRef<string | null>(null);
  const assistantPurchaseOrderPrefillAppliedRef = useRef(false);
  const serviceOptionsQuery = useQuery({
    queryKey: ServicesMaintenanceQueryKeys.options(companyId),
    queryFn: () => fetchServicesMaintenanceOptions("Purchases"),
    enabled: Boolean(companyId),
    retry: false,
  });
  const copyFromRecords = useMemo<AppCopyFromRecord[]>(
    () => {
      const currentPartyName = values.vceName.trim().toLowerCase();
      // Collect PR and Canvass numbers already stated on the Purchase Orders list
      const { usedCanvassNos } = getPurchaseOrderUsedSourceNos(orders, params.recordId);
      // A PR stays available until every line is fully ordered, so one PR can be split across Purchase Orders.
      const orderedByEntryId = getPurchaseRequestOrderedQuantities(orders, params.recordId);
      const usedPrNos = new Set<string>();

      // Also collect PR and Canvass numbers from current form entries
      values.items.forEach((item) => {
        if (item.linePrNo?.trim()) usedPrNos.add(item.linePrNo.trim().toLowerCase());
        if (item.canvassNo?.trim()) usedCanvassNos.add(item.canvassNo.trim().toLowerCase());
      });

      const prRecords: AppCopyFromRecord[] = purchaseRequests
        .filter(isCopyablePurchaseRequest)
        .filter((record) => !usedPrNos.has(record.transNo.trim().toLowerCase()))
        .filter((record) => record.items.some((item) => getPurchaseRequestLineRemainingQuantity(item, orderedByEntryId) > 0))
        .map((record) => {
          const isDifferentParty = Boolean(currentPartyName && record.vceName.trim().toLowerCase() !== currentPartyName);

          return {
            amount: formatPurchaseRequestCurrency(getPurchaseRequestTotal(record)),
            documentDate: record.prDate,
            id: record.id,
            partyName: record.vceName,
            remarks: record.remarks,
            source: "Purchase Request",
            sourceNo: record.transNo,
            disabled: isDifferentParty,
            disabledReason: isDifferentParty ? `Different party (${record.vceName})` : "",
          };
        });

      const canvassRecords: AppCopyFromRecord[] = canvassForms
        .filter((record) => !usedCanvassNos.has(record.transNo.trim().toLowerCase()))
        .map((record) => {
          const canvassSupplier = getCanvassSelectedSupplierName(record);
          const isDifferentParty = Boolean(currentPartyName && canvassSupplier.trim().toLowerCase() !== currentPartyName);

          return {
            amount: String(getCanvassFormTotal(record)),
            documentDate: record.documentDate,
            id: record.id,
            partyName: canvassSupplier,
            remarks: record.remarks,
            source: "Canvass",
            sourceNo: record.transNo,
            disabled: isDifferentParty,
            disabledReason: isDifferentParty ? `Different party (${canvassSupplier})` : "",
          };
        });

      return [...prRecords, ...canvassRecords];
    },
    [canvassForms, orders, params.recordId, purchaseRequests, values.items, values.vceName],
  );
  const previewRecord = useMemo(() => createPurchaseOrderRecord(values, params.recordId ?? "preview"), [params.recordId, values]);
  const draft = useModuleDraft({
    enabled: !isReadonly && mode !== PurchaseOrderAddMode,
    initialValues,
    key: createModuleDraftKey({
      mode,
      moduleId: "purchasing:purchase-order",
      recordId: params.recordId,
    }),
    restoreOnMount: mode !== PurchaseOrderAddMode,
    setValues,
    values,
  });

  useEffect(() => {
    if (mode === PurchaseOrderAddMode && typeof window !== "undefined") {
      try {
        const toRemove: string[] = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const storageKey = window.localStorage.key(i);
          if (storageKey && storageKey.includes("purchasing:purchase-order") && storageKey.includes(PurchaseOrderAddMode)) {
            toRemove.push(storageKey);
          }
        }
        toRemove.forEach((k) => window.localStorage.removeItem(k));
      } catch {
        // Ignore localStorage cleanup error
      }
    }
  }, [mode]);

  useEffect(() => {
    if (
      mode !== PurchaseOrderAddMode ||
      searchParams.get("assistant") !== "1" ||
      assistantPurchaseOrderPrefillAppliedRef.current
    ) {
      return;
    }

    assistantPurchaseOrderPrefillAppliedRef.current = true;
    const prefill = loadAssistantPurchaseOrderPrefill();
    if (prefill) {
      setValues((current) => applyAssistantPurchaseOrderPrefill(current, prefill));
    }
    clearAssistantPurchaseOrderPrefill();
  }, [mode, searchParams]);

  useEffect(() => {
    if (existingOrder && (mode === "edit" || mode === "view")) {
      setValues(createPurchaseOrderFormValues(existingOrder));
    }
  }, [existingOrder, mode]);

  useEffect(() => {
    const linkedPurchaseRequestId =
      sourcePurchaseRequestId || existingOrder?.purchaseRequestId || values.purchaseRequestId;
    const referencedPurchaseRequests = purchaseRequests.filter((request) =>
      request.id === linkedPurchaseRequestId ||
      values.prNo.split(/[;,]/).some((number) => number.trim() === request.transNo.trim()) ||
      values.items.some((item) => item.linePrNo.trim() === request.transNo.trim()),
    );
    const linkedPurchaseRequest = referencedPurchaseRequests.find((request) => request.id === linkedPurchaseRequestId)
      ?? referencedPurchaseRequests[0];
    if (!linkedPurchaseRequest || linkedPurchaseRequest.status !== "Closed" || /TMP-/i.test(linkedPurchaseRequest.transNo)) {
      return;
    }

    const replaceTemporaryPurchaseRequestNumbers = (value: string) =>
      value
        .split(/([;,])/g)
        .map((reference) => (/^\s*PR.*TMP-/i.test(reference) ? reference.replace(/^\s*.*$/, linkedPurchaseRequest.transNo) : reference))
        .join("");

    setValues((current) => {
      const projectPurchaseRequest = referencedPurchaseRequests.find((request) =>
        current.projectCode ? request.projectCode === current.projectCode :
        current.projectName ? request.projectName === current.projectName :
        Boolean(request.projectCode || request.projectName),
      );
      const nextPrNo = replaceTemporaryPurchaseRequestNumbers(current.prNo);
      const nextItems = current.items.map((item) => ({
        ...item,
        linePrNo: /^PR.*TMP-/i.test(item.linePrNo) ? linkedPurchaseRequest.transNo : item.linePrNo,
      }));
      const nextProjectCode = current.projectCode || projectPurchaseRequest?.projectCode || "";
      const nextProjectName = current.projectName || projectPurchaseRequest?.projectName || "";
      const nextProjectResponsibilityCenterId = current.projectResponsibilityCenterId || projectPurchaseRequest?.projectResponsibilityCenterId || "";
      if (
        nextPrNo === current.prNo &&
        nextItems.every((item, index) => item.linePrNo === current.items[index]?.linePrNo) &&
        nextProjectCode === current.projectCode &&
        nextProjectName === current.projectName &&
        nextProjectResponsibilityCenterId === current.projectResponsibilityCenterId
      ) {
        return current;
      }

      return {
        ...current,
        prNo: nextPrNo,
        items: nextItems,
        projectCode: nextProjectCode,
        projectName: nextProjectName,
        projectResponsibilityCenterId: nextProjectResponsibilityCenterId,
      };
    });
  }, [existingOrder?.purchaseRequestId, mode, purchaseRequests, sourcePurchaseRequestId, values.purchaseRequestId, values.prNo, values.items]);

  function updateField<TKey extends keyof PurchaseOrderFormValues>(field: TKey, value: PurchaseOrderFormValues[TKey]) {
    if (isReadonly || (field === "transNo" && isTransactionNumberReadonly)) return;

    setValues((current) => {
      if (field === "purchaseType" && value !== current.purchaseType) {
        return {
          ...current,
          purchaseType: String(value),
          items: current.items.map((item) => {
            const selectedTypes = parsePurchaseTypesToSelection(String(value));
            if (item.serviceMaintenanceId ? selectedTypes.includes("Services") : selectedTypes.some((type) => type === "Goods" || type === "Assets")) return item;
            return ({
            ...item,
            itemId: "",
            serviceMaintenanceId: "",
            itemCode: "",
            barcode: "",
            itemName: "",
            uom: "",
          }); }),
        };
      }

      return { ...current, [field]: value };
    });
    setErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === "purchaseType" ? { items: undefined } : {}),
    }));
  }

  function updateItems(items: PurchaseOrderItem[]) {
    if (isReadonly) return;

    setValues((current) => ({ ...current, items }));
    setErrors((current) => ({ ...current, items: undefined }));
  }

  function updateAccountingEntries(accountingEntries: PurchaseOrderAccountingEntry[]) {
    if (isReadonly) return;

    setValues((current) => ({ ...current, accountingEntries }));
  }

  function findVendorParty(partyCode: string, partyName: string) {
    const normalizedCode = partyCode.trim().toLowerCase();
    const normalizedName = partyName.trim().toLowerCase();

    return partyRecords.find((party) => {
      if (
        party.status !== "Active" ||
        !party.partyTypes.some((partyType) => partyType.trim().toUpperCase() === "VENDOR")
      ) {
        return false;
      }

      return Boolean(
        (normalizedCode && party.partyCodeNo.trim().toLowerCase() === normalizedCode) ||
          (normalizedName && [party.partyName, party.tradeName, getPartyDisplayName(party)]
            .some((name) => name.trim().toLowerCase() === normalizedName)),
      );
    });
  }

  function copyFromSourceRecords(recordIds: string[]) {
    if (isReadonly) return;

    const selectedPurchaseRequests = purchaseRequests.filter((record) => recordIds.includes(record.id));
    const selectedCanvassForms = canvassForms.filter((record) => recordIds.includes(record.id));

    if (selectedPurchaseRequests.length === 0 && selectedCanvassForms.length === 0) {
      toast.error("Select at least one source transaction to copy.");
      return;
    }

    const unapprovedRequest = selectedPurchaseRequests.find((record) => !isCopyablePurchaseRequest(record));
    if (unapprovedRequest) {
      toast.error(`${unapprovedRequest.transNo} is not approved yet. Only approved Purchase Requests can be copied.`);
      return;
    }

    // Validate: all selected PRs must be from the same party
    const prPartyNames = [...new Set(selectedPurchaseRequests
      .map((record) => {
        const vendor = findVendorParty(record.vceCode, record.vceName);
        return vendor ? getPartyDisplayName(vendor).trim().toLowerCase() : "";
      })
      .filter(Boolean))];
    const canvassPartyNames = [...new Set(selectedCanvassForms.map((record) => getCanvassSelectedSupplierName(record).trim().toLowerCase()).filter(Boolean))];
    const allSourcePartyNames = [...new Set([...prPartyNames, ...canvassPartyNames])];

    if (allSourcePartyNames.length > 1) {
      toast.error("Cannot copy from different party names. Please select transactions from the same party.");
      return;
    }

    // Validate: selected party must match the PO's current party (if already set)
    const currentPartyName = values.vceName.trim().toLowerCase();

    if (currentPartyName && allSourcePartyNames.length === 1 && allSourcePartyNames[0] !== currentPartyName) {
      toast.error("Selected transactions must match the current party name on this purchase order.");
      return;
    }

    // Re-copying a PR already on this PO refreshes its lines: drop the old lines (matched by PR line id or PR No.)
    // and copy the PR's current lines, so edits to the PR replace the stale items instead of stacking on them.
    const isLineFromPurchaseRequest = (item: PurchaseOrderItem, record: PurchaseRequestRecord) =>
      (Boolean(item.purchaseRequestEntryId) && record.items.some((entry) => entry.id === item.purchaseRequestEntryId)) ||
      (Boolean(item.linePrNo.trim()) && item.linePrNo.trim() === record.transNo.trim());
    const newPurchaseRequests = selectedPurchaseRequests;
    const isRefreshingPurchaseRequest = selectedPurchaseRequests.some((record) => values.items.some((item) => isLineFromPurchaseRequest(item, record)));
    const existingCanvassNos = new Set(values.items.map((item) => item.canvassNo.trim()).filter(Boolean));
    const newCanvassForms = selectedCanvassForms.filter((record) => !existingCanvassNos.has(record.transNo.trim()));
    const isCopyingPurchaseRequest = newPurchaseRequests.length > 0;

    if (newPurchaseRequests.length === 0 && newCanvassForms.length === 0) {
      toast.error("The selected transactions have already been copied to this purchase order.");
      return;
    }

    const orderedByEntryId = getPurchaseRequestOrderedQuantities(orders, params.recordId);
    const copiedItems = [
      ...newPurchaseRequests.flatMap((record) => createItemsFromPurchaseRequest(record, orderedByEntryId)),
      ...newCanvassForms.flatMap(createItemsFromCanvassForm),
    ];
    const firstPurchaseRequest = newPurchaseRequests[0] ?? selectedPurchaseRequests[0];
    const projectPurchaseRequest = newPurchaseRequests.find((record) => record.projectCode || record.projectName)
      ?? selectedPurchaseRequests.find((record) => record.projectCode || record.projectName);
    const firstCanvassForm = newCanvassForms[0] ?? selectedCanvassForms[0];

    const sourcePartyCode = firstPurchaseRequest?.vceCode.trim() ?? "";
    const sourcePartyName = firstPurchaseRequest?.vceName.trim() || getCanvassSelectedSupplierName(firstCanvassForm);
    const matchedParty = findVendorParty(sourcePartyCode, sourcePartyName);
    const sourceVceCode = matchedParty?.partyCodeNo || "";
    const sourceVceName = firstPurchaseRequest
      ? (matchedParty ? getPartyDisplayName(matchedParty) : sourcePartyName)
      : (matchedParty ? getPartyDisplayName(matchedParty) : getCanvassSelectedSupplierName(firstCanvassForm));

    let copiedTerms = firstCanvassForm?.termsOfPayment || matchedParty?.termName || "";
    let copiedTermId = matchedParty?.termId || "";

    if (copiedTerms && !copiedTermId) {
      const matchedTerm = termRecords.find(
        (t) => t.name.trim().toLowerCase() === copiedTerms.trim().toLowerCase() || t.id === copiedTerms,
      );
      if (matchedTerm) {
        copiedTermId = matchedTerm.id;
        copiedTerms = matchedTerm.name;
      }
    } else if (copiedTermId && !copiedTerms) {
      const matchedTerm = termRecords.find((t) => t.id === copiedTermId);
      if (matchedTerm) {
        copiedTerms = matchedTerm.name;
      }
    }

    const partyAtcCode = matchedParty?.atcCode || getPartyDefaultEwtCode(matchedParty, taxCodes) || "";
    const partyEwtRate = partyAtcCode ? getEwtPercentFromCode(partyAtcCode, taxCodes) : 0;
    const partyEwtStr = partyAtcCode && partyEwtRate ? `${partyEwtRate}%` : "";

    const hasPartyTaxInfo = Boolean(
      hasPartyTaxInformation(matchedParty) || partyAtcCode || partyEwtStr,
    );

    const nextVatMode: "VAT Inc" | "VAT Ex" = firstPurchaseRequest
      ? (firstPurchaseRequest.vatInclusive ? "VAT Inc" : "VAT Ex")
      : hasPartyTaxInfo
        ? "VAT Inc"
        : (matchedParty ? "VAT Ex" : (values.vatInclusiveMode ?? "VAT Inc"));
    const purchaseRequestVatByNo = new Map(
      selectedPurchaseRequests.map((record) => [record.transNo.trim(), record.vatInclusive]),
    );
    const recalculatedCopiedItems = copiedItems.map((item) => {
      const itemAtcCode = item.atcCode || partyAtcCode;
      const itemEwt = item.ewt || partyEwtStr;
      const isVatable = Boolean(hasPartyTaxInfo || itemAtcCode || itemEwt);
      const itemVatInclusive = purchaseRequestVatByNo.get(item.linePrNo.trim()) ?? (nextVatMode === "VAT Inc");

      return recalculatePurchaseOrderItem({
        ...item,
        vatable: isVatable ? "True" : "False",
        vatInclusive: itemVatInclusive ? "True" : "False",
        atcCode: itemAtcCode,
        ewt: itemEwt,
      });
    });

    const prNos = [
      ...newPurchaseRequests.map((record) => record.transNo),
      ...newCanvassForms.flatMap((record) => [record.prNo, ...record.items.map((item) => item.prNo)]),
    ].filter(Boolean);
    const remarks = [...newPurchaseRequests.map((record) => record.remarks), ...newCanvassForms.map((record) => record.remarks)]
      .filter(Boolean)
      .join("; ");

    setValues((current) => {
      const keptItems = current.items.filter((item) => !selectedPurchaseRequests.some((record) => isLineFromPurchaseRequest(item, record)));
      const finalItems = keptItems.some(purchaseOrderItemHasData)
        ? [...keptItems, ...recalculatedCopiedItems]
        : recalculatedCopiedItems;
      const finalNetAmount = getPurchaseOrderTotals({ items: finalItems }).netAmount;
      const finalTerms = copiedTerms || current.termsOfPayment;
      const finalTermId = copiedTermId || current.termId;
      const finalSchedules = generateDefaultPaymentSchedule(
        current.documentDate,
        finalTermId || finalTerms,
        finalNetAmount,
        termRecords,
      );

      return {
        ...current,
        partyId: matchedParty?.id || current.partyId,
        vceCode: matchedParty?.partyCodeNo || sourceVceCode || current.vceCode,
        vceName: matchedParty ? getPartyDisplayName(matchedParty) : (sourceVceName || current.vceName),
        currency: firstPurchaseRequest?.currency || firstCanvassForm?.currency || current.currency,
        exchangeRate: firstPurchaseRequest?.exchangeRate || firstCanvassForm?.exchangeRate || current.exchangeRate,
        address: matchedParty ? formatPartyAddress(getPurchaseOrderPartyAddress(matchedParty)) : (firstPurchaseRequest?.vendorAddress || current.address),
        deliveryAddress: firstPurchaseRequest?.deliveryAddress ?? current.deliveryAddress,
        deliveryLocation: firstPurchaseRequest?.deliveryLocation ?? current.deliveryLocation,
        partialDelivery: firstPurchaseRequest?.partialDelivery ?? current.partialDelivery,
        // PRs do not store supplier contact details. Keep the PO's current values
        // instead of silently filling them from the matched Party master record.
        emailAddress: isCopyingPurchaseRequest ? current.emailAddress : (matchedParty?.email || current.emailAddress),
        contactNo: isCopyingPurchaseRequest ? current.contactNo : (matchedParty?.contactNo || current.contactNo),
        contactPerson: isCopyingPurchaseRequest ? current.contactPerson : (matchedParty?.contactPerson || current.contactPerson),
        deliveryDate: firstCanvassForm?.requiredBefore || current.deliveryDate,
        prNo: mergeUniqueTextValues(current.prNo, prNos),
        purchaseRequestId: new Set(finalItems.map((item) => item.linePrNo).filter(Boolean)).size === 1 ? (firstPurchaseRequest?.id ?? current.purchaseRequestId) : "",
        copyFromSource: newPurchaseRequests.length > 0 ? "Purchase Request" : "Canvass",
        purchaseType: formatPurchaseTypesFromSelection([
          ...(current.items.some(purchaseOrderItemHasData) ? parsePurchaseTypesToSelection(current.purchaseType) : []),
          ...newPurchaseRequests.flatMap((record) => parsePurchaseTypesToSelection(record.purchaseType)),
          ...newCanvassForms.flatMap((record) => parsePurchaseTypesToSelection(record.purchaseType)),
        ]),
        projectCode: projectPurchaseRequest?.projectCode || current.projectCode,
        projectName: projectPurchaseRequest?.projectName || current.projectName,
        projectResponsibilityCenterId: projectPurchaseRequest?.projectResponsibilityCenterId || current.projectResponsibilityCenterId,
        termId: finalTermId,
        termsOfPayment: finalTerms,
        paymentSchedules: finalSchedules,
        vatInclusiveMode: nextVatMode,
        remarks: current.remarks || remarks,
        items: finalItems,
      };
    });
    setErrors((current) => ({ ...current, items: undefined, prNo: undefined }));
    toast.success(isRefreshingPurchaseRequest ? "Purchase order lines refreshed from the source Purchase Request." : "Source transaction copied to purchase order.");
  }

  useEffect(() => {
    if (
      mode !== PurchaseOrderAddMode ||
      !sourcePurchaseRequestId ||
      autoCopiedPurchaseRequestIdRef.current === sourcePurchaseRequestId ||
      ordersLoading ||
      // Wait for the fresh PR list: the cached copy can still show a just-approved PR as For Approval.
      purchaseRequestsLoading ||
      purchaseRequestsRefreshing ||
      !purchaseRequests.some((record) => record.id === sourcePurchaseRequestId)
    ) {
      return;
    }

    autoCopiedPurchaseRequestIdRef.current = sourcePurchaseRequestId;
    // A PR can be copied into only one Purchase Order, even from a saved link or the AI assistant.
    const sourceRequest = purchaseRequests.find((record) => record.id === sourcePurchaseRequestId);
    if (sourceRequest && !isCopyablePurchaseRequest(sourceRequest)) {
      toast.error(`${sourceRequest.transNo} is not approved yet. Only approved Purchase Requests can be copied.`);
      return;
    }
    const orderedByEntryId = getPurchaseRequestOrderedQuantities(orders);
    if (sourceRequest && !sourceRequest.items.some((item) => getPurchaseRequestLineRemainingQuantity(item, orderedByEntryId) > 0)) {
      toast.error(`${sourceRequest.transNo} is already fully ordered on Purchase Orders.`);
      return;
    }
    copyFromSourceRecords([sourcePurchaseRequestId]);
  }, [mode, orders, ordersLoading, purchaseRequests, purchaseRequestsLoading, purchaseRequestsRefreshing, sourcePurchaseRequestId, copyFromSourceRecords]);

  async function handleSubmit(navigateAfterSave = true, saveAsDraft = false): Promise<string | undefined> {
    if (isReadonly || isSubmittingRef.current) return undefined;

    const releaseSubmitLock = acquireModuleActionLock(`purchasing:purchase-order:submit:${mode}:${params.recordId ?? values.transNo}`);

    if (!releaseSubmitLock) return undefined;

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    const nextErrors = validatePurchaseOrderForm(values, saveAsDraft);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please complete the required purchase order fields.");
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      return undefined;
    }

    setErrors({});
    try {
      const response = mode === "edit" && params.recordId
        ? await updatePurchaseOrder(params.recordId, values, activeBranchId, saveAsDraft)
        : await createPurchaseOrder(values, activeBranchId, saveAsDraft);
      const nextOrder = mapPurchaseOrderResponse(response.purchaseOrder);
      await queryClient.invalidateQueries({ queryKey: PurchaseOrderQueryKeys.orders() });
      toast.success(saveAsDraft
        ? (mode === "edit" ? "Purchase order saved as draft." : "Purchase order created as draft.")
        : nextOrder.status === "For Approval"
          ? (mode === "edit" ? "Purchase order updated and submitted for approval." : "Purchase order submitted for approval.")
          : nextOrder.status === "Closed"
            ? (mode === "edit" ? "Purchase order updated and approved." : "Purchase order approved.")
            : "Purchase order saved as draft because no active PO approval workflow is configured.");

      draft.clearDraft();
      if (navigateAfterSave) {
        router.push(`${PurchaseOrderHref}/view/${nextOrder.id}`);
      }
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      return nextOrder.id;
    } catch (error) {
      const responseMessage: unknown = isAxiosError<{ message?: unknown }>(error) ? error.response?.data?.message : undefined;
      toast.error(typeof responseMessage === "string" ? responseMessage : "Could not save the purchase order. Please try again.");
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      return undefined;
    }
  }

  function applyOcrValues(updater: (current: PurchaseOrderFormValues) => PurchaseOrderFormValues) {
    if (isReadonly) return;
    setValues((current) => updater(current));
  }

  return {
    applyOcrValues,
    errors,
    existingOrder,
    handleSubmit,
    itemDescriptionOptions,
    isSubmitting,
    isReadonly,
    isRecordLoading: detailQuery.isLoading || detailQuery.isFetching,
    isTransactionNumberReadonly,
    mode,
    needsRecord: mode === "edit" || mode === "view",
    sourcePurchaseRequestId,
    previewRecord,
    purchaseRequests,
    orders,
    copyFromRecords,
    recordId: params.recordId,
    setShowPreview,
    showPreview,
    serviceDescriptionOptions: serviceOptionsQuery.data ?? [],
    copyFromSourceRecords,
    updateField,
    updateAccountingEntries,
    updateItems,
    values,
  };
}

function selectPurchasableItemOptions({ items }: { items: ItemRecord[] }) {
  return items.filter((item) => item.status === "Active" && item.purchasable && !item.service);
}

/** Copies only the quantity still open on each PR line; fully ordered lines are skipped. */
function createItemsFromPurchaseRequest(record: PurchaseRequestRecord, orderedByEntryId: ReadonlyMap<string, number>) {
  return record.items.flatMap((item) => {
    const remainingQuantity = getPurchaseRequestLineRemainingQuantity(item, orderedByEntryId);
    return remainingQuantity > 0 ? [createPurchaseOrderItemFromPurchaseRequestItem(record, item, remainingQuantity)] : [];
  });
}

function createPurchaseOrderItemFromPurchaseRequestItem(record: PurchaseRequestRecord, item: PurchaseRequestItem, quantity: number): PurchaseOrderItem {
  return {
    ...createBlankPurchaseOrderItem(),
    id: createPurchaseOrderId("item"),
    purchaseRequestEntryId: item.id,
    itemId: item.itemId,
    serviceMaintenanceId: item.serviceMaintenanceId,
    itemCode: item.itemCode,
    barcode: item.barcode,
    itemName: item.description,
    lotNo: item.lotNo,
    prQuantity: Number(item.quantity) || 0,
    quantity,
    uom: item.serviceMaintenanceId ? "" : item.uom || "PC",
    cost: Number(item.cost) || 0,
    responsibilityCenterId: item.responsibilityCenterId,
    responsibilityCenter: item.responsibilityCenter,
    linePrNo: record.transNo,
    canvassNo: "",
    vatInclusive: item.vatInclusive ? "True" : "False",
  };
}

function createItemsFromCanvassForm(record: CanvassFormRecord) {
  return record.items.map((item) => createPurchaseOrderItemFromCanvassItem(record, item));
}

function createPurchaseOrderItemFromCanvassItem(record: CanvassFormRecord, item: CanvassFormItem): PurchaseOrderItem {
  return {
    ...createBlankPurchaseOrderItem(),
    id: createPurchaseOrderId("item"),
    itemCode: item.itemCode,
    barcode: item.barcode,
    itemName: item.description,
    prQuantity: Number(item.quantity) || 0,
    quantity: Number(item.minimumOrderQuantity || item.quantity) || 0,
    uom: item.uom || "PC",
    cost: getSelectedSupplierCost(item),
    vatInclusive: item.vatInclusive,
    vatable: item.vatExclusive === "True" || item.vatInclusive === "True" ? "True" : "False",
    responsibilityCenter: item.responsibilityCenter,
    linePrNo: item.prNo || record.prNo,
    canvassNo: record.transNo,
  };
}

function getCanvassSelectedSupplierName(record: CanvassFormRecord | undefined) {
  if (!record) return "";

  return (
    record.items.find((item) => item.selectedSupplier.trim())?.selectedSupplier ??
    record.items.find((item) => item.supplierName1.trim())?.supplierName1 ??
    ""
  );
}

function loadAssistantPurchaseOrderPrefill(): AiAssistantPurchaseOrderPrefill | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = window.localStorage.getItem(AiAssistantPurchaseOrderPrefillStorageKey);
    return stored ? (JSON.parse(stored) as AiAssistantPurchaseOrderPrefill) : null;
  } catch {
    return null;
  }
}

function clearAssistantPurchaseOrderPrefill() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(AiAssistantPurchaseOrderPrefillStorageKey);
  }
}

function applyAssistantPurchaseOrderPrefill(
  values: PurchaseOrderFormValues,
  prefill: AiAssistantPurchaseOrderPrefill,
): PurchaseOrderFormValues {
  const items = (prefill.items ?? [])
    .filter((item) => item.description?.trim())
    .map((item) => createBlankPurchaseOrderItem({
      itemId: item.itemId,
      itemCode: item.itemCode ?? "",
      barcode: item.barcode ?? "",
      itemName: item.description ?? "",
      quantity: Number(item.quantity) || 1,
      uom: item.uom || "PC",
      cost: Number(item.cost) || 0,
      // A Purchase Order keeps the Responsibility Center on each line.
      ...(prefill.responsibilityCenterId
        ? { responsibilityCenterId: prefill.responsibilityCenterId, responsibilityCenter: prefill.responsibilityCenterName ?? "" }
        : {}),
    }));

  return {
    ...values,
    purchaseType: prefill.purchaseType || values.purchaseType,
    remarks: prefill.remarks || values.remarks,
    partyId: prefill.partyId || values.partyId,
    vceCode: prefill.partyCode || values.vceCode,
    vceName: prefill.partyName || values.vceName,
    projectResponsibilityCenterId: prefill.projectId || values.projectResponsibilityCenterId,
    projectCode: prefill.projectCode || values.projectCode,
    projectName: prefill.projectName || values.projectName,
    items: items.length > 0 ? items : values.items,
  };
}

function purchaseOrderItemHasData(item: PurchaseOrderItem) {
  return Boolean(
    item.itemCode.trim() ||
    item.barcode.trim() ||
    item.itemName.trim() ||
    item.lotNo.trim() ||
    item.itemCategory.trim() ||
    item.color.trim() ||
    item.brand.trim() ||
    item.size.trim() ||
    item.model.trim() ||
    item.linePrNo.trim() ||
    item.canvassNo.trim() ||
    Number(item.quantity) ||
    Number(item.prQuantity) ||
    Number(item.cost),
  );
}

function mergeUniqueTextValues(currentValue: string, nextValues: string[]) {
  return Array.from(
    new Set([
      ...(currentValue ?? "")
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean),
      ...nextValues.map((value) => value.trim()).filter(Boolean),
    ]),
  ).join(", ");
}

function getPurchaseOrderFormMode(pathname: string): PurchaseOrderFormMode {
  if (pathname.includes("/edit/")) return "edit";
  if (pathname.includes("/view/")) return "view";

  return PurchaseOrderAddMode;
}

function findPurchaseOrderByRouteId(orders: PurchaseOrderRecord[], routeId?: string) {
  if (!routeId) {
    return undefined;
  }

  const normalizedRouteId = routeId.trim().toLowerCase();

  return orders.find((order) => {
    const normalizedId = order.id.trim().toLowerCase();
    const normalizedTransNo = order.transNo.trim().toLowerCase();

    return normalizedId === normalizedRouteId || normalizedTransNo === normalizedRouteId || `po-${normalizedTransNo}` === normalizedRouteId;
  });
}
