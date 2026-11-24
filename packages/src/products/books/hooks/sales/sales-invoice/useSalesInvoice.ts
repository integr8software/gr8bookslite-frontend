"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import {
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type SortingState,
  type VisibilityState,
} from "@tanstack/react-table";
import toast from "react-hot-toast";
import { useQuery } from "@tanstack/react-query";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { createDeliveryReceiptFormValuesFromRecord } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import { earlierOpenSource, hasReceiptBalance } from "@gr8books/frontend/products/books/data/sales/SalesFlowFifo";
import { useDeliveryReceiptStore } from "@gr8books/frontend/products/books/hooks/inventory/delivery-receipt/useDeliveryReceipt";
import { useSalesOrderStore } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrder";
import { getSalesQuotationItemDiscountAmount } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import {
  calculateSalesInvoiceDueDate,
  calculateSalesInvoiceReceiptLineBalances,
  createBlankSalesInvoiceLineItem,
  createSalesInvoiceAccountContext,
  createSalesInvoiceLineFromDeliveryReceipt,
  resolveSalesInvoiceReceivableAccount,
  resolveSalesInvoiceItemVatClass,
  resolveSalesInvoiceLineCwt,
  resolveSalesInvoiceLineVat,
  type SalesInvoiceVatContext,
  createSalesInvoiceAccountingEntries,
  createSalesInvoiceFormValues,
  createSalesInvoiceFormValuesFromRecord,
  resolveSalesInvoiceAccountEntries,
  resolveSalesInvoiceDefaultTerms,
  sumInvoicedDeliveryReceiptLineQuantity,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";
import { fetchItemCategoryOptions } from "@gr8books/frontend/products/books/services/item-management/item-category/ItemCategoryApi";
import { ItemManagementQueryKeys } from "@gr8books/frontend/products/books/services/item-management/items/ItemManagementQueryKeys";
import { useDiscountMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/discount-maintenance/useDiscountMaintenance";
import { useTermsMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermsMaintenance";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { useTaxDefinitionOptions } from "@gr8books/frontend/shared/hooks/tax/useTaxDefinitionOptions";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import { calculateSalesInvoiceTotals, recalculateSalesInvoiceLineItem } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import {
  DefaultSalesInvoiceSettings,
  fetchModuleSettings,
} from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { ModuleSettingsQueryKeys } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsQueryKeys";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import {
  getNextPurchaseTransactionNumberPreview,
  getPurchaseTransactionNumberSetup,
} from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import {
  fetchSalesInvoice,
  fetchSalesInvoices,
  saveSalesInvoice,
  updateSalesInvoiceStatus,
  voidSalesInvoice,
} from "@gr8books/frontend/products/books/services/sales/sales-invoice/SalesInvoiceApi";
import { SalesInvoiceStatusFilters } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  SalesInvoiceActionMode,
  SalesInvoiceFormValues,
  SalesInvoiceRecord,
  SalesInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import {
  validateSalesInvoiceForm,
  validateSalesInvoiceAccountEntries,
  validateSalesInvoiceDiscounts,
  validateSalesInvoiceReceiptQuantities,
} from "@gr8books/frontend/products/books/validations/sales/sales-invoice/SalesInvoiceValidation";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

type SalesInvoiceStoreState = {
  invoices: SalesInvoiceRecord[];
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  refreshRecords: () => void;
  updateInvoiceStatus: (invoice: SalesInvoiceRecord, status: SalesInvoiceStatus) => void;
  voidInvoice: (invoice: SalesInvoiceRecord, reason: string) => Promise<boolean>;
};

export function useSalesInvoiceStore<TSelected = SalesInvoiceStoreState>(selector?: (state: SalesInvoiceStoreState) => TSelected) {
  const [invoices, setInvoices] = useState<SalesInvoiceRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(() => Date.now());
  const [reloadKey, setReloadKey] = useState(0);
  const refreshRecords = useCallback(() => {
    setIsRefreshing(true);
    setReloadKey((current) => current + 1);
  }, []);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  useEffect(() => {
    let cancelled = false;
    if (activeCompanyId === null) {
      setInvoices([]);
      setIsLoading(false);
      setIsRefreshing(false);
      return;
    }
    if (reloadKey === 0) setIsLoading(true);
    void fetchSalesInvoices()
      .then((records) => {
        if (!cancelled) {
          setInvoices(records);
          setLastSyncedAt(Date.now());
        }
      })
      .catch(() => {
        if (!cancelled) toast.error("Could not load sales invoices.");
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [activeCompanyId, reloadKey]);
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const updateInvoiceStatus = useCallback(async (invoice: SalesInvoiceRecord, status: SalesInvoiceStatus) => {
    try {
      const saved = await updateSalesInvoiceStatus(invoice.id, status);
      setInvoices((current) => current.map((item) => (item.id === saved.id ? saved : item)));
      toast.success(`Sales invoice marked as ${status}.`);
    } catch (error) {
      // Show the backend reason, e.g. reactivating an invoice whose DR qty was invoiced elsewhere.
      toast.error(getApiErrorMessage(error, "Could not update sales invoice status."));
    }
  }, []);

  const voidInvoice = useCallback(async (invoice: SalesInvoiceRecord, reason: string) => {
    try {
      const saved = await voidSalesInvoice(invoice.id, reason);
      setInvoices((current) => current.map((item) => (item.id === saved.id ? saved : item)));
      toast.success(`${invoice.invoiceNo} voided.`);
      return true;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not void the sales invoice."));
      return false;
    }
  }, []);

  const state = useMemo<SalesInvoiceStoreState>(
    () => ({
      invoices,
      isLoading,
      isRefreshing,
      lastSyncedAt,
      refreshRecords,
      updateInvoiceStatus,
      voidInvoice,
    }),
    [invoices, isLoading, isRefreshing, lastSyncedAt, refreshRecords, updateInvoiceStatus, voidInvoice],
  );

  return selector ? selector(state) : (state as TSelected);
}

export function useSalesInvoiceActionForm(mode: SalesInvoiceActionMode, recordId?: string, onSaved?: (record: SalesInvoiceRecord) => void) {
  const deliveryReceiptStore = useDeliveryReceiptStore();
  const invoiceStore = useSalesInvoiceStore();
  const salesOrderStore = useSalesOrderStore();
  const postingAccountsQuery = usePostingAccountLookup();
  const accountItems = useItemManagementStore(selectSalesInvoiceAccountItems);
  // Category options carry the effective (inherited) Sales account; the category list does not.
  const accountCategoryCompanyId = useAppStore((state) => state.activeCompanyId);
  const accountCategoriesQuery = useQuery({
    queryKey: [...ItemManagementQueryKeys.itemCategoryOptions(), accountCategoryCompanyId],
    queryFn: fetchItemCategoryOptions,
    enabled: accountCategoryCompanyId !== null,
    retry: false,
  });
  const accountCategories = useMemo(() => accountCategoriesQuery.data ?? [], [accountCategoriesQuery.data]);
  const accountDiscounts = useDiscountMaintenanceStore((state) => state.discounts);
  const terms = useTermsMaintenanceStore((state) => state.terms);
  const partyRecords = usePartyManagementStore((state) => state.records);
  const outputVatAccountGroups = useTaxDefaultAccountOptionGroups("output-sales");
  const cwtAccountGroups = useTaxDefaultAccountOptionGroups("sales-cwt");
  const baseAccountContext = useMemo(
    () => createSalesInvoiceAccountContext({
      items: accountItems,
      categories: accountCategories,
      discounts: accountDiscounts,
      outputVatOptions: outputVatAccountGroups.data?.flatMap((group) => group.options) ?? [],
      cwtOptions: cwtAccountGroups.data?.flatMap((group) => group.options) ?? [],
      postingAccounts: postingAccountsQuery.data ?? [],
    }),
    [accountCategories, accountDiscounts, accountItems, cwtAccountGroups.data, outputVatAccountGroups.data, postingAccountsQuery.data],
  );
  // Account context for a customer: adds its receivable account for the AR entry.
  const accountContextFor = useCallback(
    (partyCode: string) => ({
      ...baseAccountContext,
      accountsReceivable: resolveSalesInvoiceReceivableAccount(
        partyRecords.find((party) => party.partyCodeNo === partyCode)?.defaultReceivableAccount,
        postingAccountsQuery.data ?? [],
      ),
    }),
    [baseAccountContext, partyRecords, postingAccountsQuery.data],
  );
  const transactionNumberState = useTransactionNumberSetupStore();
  const branchUnitId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const moduleSettingsQuery = useQuery({
    queryKey: ModuleSettingsQueryKeys.settings(activeCompanyId, branchUnitId),
    queryFn: () => fetchModuleSettings(branchUnitId),
    enabled: activeCompanyId !== null && mode !== "view",
  });
  // Payment terms follow the linked DR or customer unless Module Settings allow an override.
  const canEditTerms = (moduleSettingsQuery.data?.salesInvoice ?? DefaultSalesInvoiceSettings).allowTermsOverride;
  const salesInvoiceSettings = moduleSettingsQuery.data?.salesInvoice ?? DefaultSalesInvoiceSettings;
  const discountControls = useMemo(
    () => ({ allowManual: salesInvoiceSettings.allowManualDiscounts, maxPercent: salesInvoiceSettings.maxLineDiscountPercent }),
    [salesInvoiceSettings.allowManualDiscounts, salesInvoiceSettings.maxLineDiscountPercent],
  );
  const taxDefinitions = useTaxDefinitionOptions().taxes;
  // VAT inputs: company VAT status and default inclusive flag (SI settings), customer tax defaults, Tax Maintenance.
  const createVatContext = useCallback(
    (partyCode: string): SalesInvoiceVatContext => {
      const party = partyRecords.find((record) => record.partyCodeNo === partyCode);
      const outputVat = party?.defaultSalesOutputVatTaxSourceKey
        ? outputVatAccountGroups.data?.flatMap((group) => group.options).find((option) => option.sourceKey === party.defaultSalesOutputVatTaxSourceKey)
        : undefined;
      return {
        vatRegistered: salesInvoiceSettings.vatRegistered,
        pricesVatInclusive: salesInvoiceSettings.pricesVatInclusive,
        customerTreatment: party?.defaultTaxTreatment,
        customerOutputVat: outputVat ? { taxRate: outputVat.taxRate, taxExempt: outputVat.taxExempt } : null,
        cwtRate: party?.defaultSalesCwtTaxSourceKey
          ? Number(cwtAccountGroups.data?.flatMap((group) => group.options).find((option) => option.sourceKey === party.defaultSalesCwtTaxSourceKey)?.taxRate ?? 0)
          : 0,
        taxDefinitions,
      };
    },
    [cwtAccountGroups.data, outputVatAccountGroups.data, partyRecords, salesInvoiceSettings.pricesVatInclusive, salesInvoiceSettings.vatRegistered, taxDefinitions],
  );
  // Re-resolves VAT on lines not copied from a Delivery Receipt (those keep the Sales Order VAT).
  const applyLineVat = useCallback(
    (lineItems: SalesInvoiceFormValues["lineItems"], context: SalesInvoiceVatContext) =>
      lineItems.map((line) => {
        if (line.sourceDeliveryReceiptLineId) return line;
        const item = accountItems.find((record) => (line.itemId && record.id === line.itemId) || (line.itemCode && record.code === line.itemCode));
        if (!item) return line;
        return recalculateSalesInvoiceLineItem({
          ...line,
          ...resolveSalesInvoiceLineVat(context, resolveSalesInvoiceItemVatClass(item.taxTreatment, context.taxDefinitions)),
          ...resolveSalesInvoiceLineCwt(context),
        });
      }),
    [accountItems],
  );
  const salesInvoiceNumberSetup = useMemo(
    () => getPurchaseTransactionNumberSetup(transactionNumberState.setups, "SI", branchUnitId),
    [branchUnitId, transactionNumberState.setups],
  );
  const temporaryTransactionNumberPreview = getNextPurchaseTransactionNumberPreview(salesInvoiceNumberSetup);
  const isTransactionNumberReadonly = mode !== "add" || salesInvoiceNumberSetup?.inputMode === "Auto";
  const lastAppliedTemporaryNumberRef = useRef(temporaryTransactionNumberPreview);
  const initialRecord = null;
  const [loadedRecord, setLoadedRecord] = useState<SalesInvoiceRecord | null>(initialRecord);
  const [isRecordMissing, setIsRecordMissing] = useState(false);
  const [values, setValues] = useState<SalesInvoiceFormValues>(() =>
    initialRecord
      ? createSalesInvoiceFormValuesFromRecord(initialRecord)
      : createSalesInvoiceFormValues(temporaryTransactionNumberPreview),
  );
  const accountContext = useMemo(() => accountContextFor(values.vceCode), [accountContextFor, values.vceCode]);
  const vatContext = useMemo(() => createVatContext(values.vceCode), [createVatContext, values.vceCode]);
  // DR Qty and Unserved DR Qty for lines copied from a Delivery Receipt.
  const receiptLineBalances = useMemo(() => {
    const referencedNumbers = new Set(values.lineItems.map((item) => item.refNo.trim()).filter(Boolean));
    const referencedReceipts = deliveryReceiptStore.receipts
      .filter((receipt) => referencedNumbers.has(receipt.transactionNo))
      .map(createDeliveryReceiptFormValuesFromRecord);
    return calculateSalesInvoiceReceiptLineBalances(values.lineItems, referencedReceipts, invoiceStore.invoices, recordId);
  }, [deliveryReceiptStore.receipts, invoiceStore.invoices, recordId, values.lineItems]);
  useEffect(() => {
    if (!postingAccountsQuery.data) return;
    setValues((current) => {
      const accountEntries = resolveSalesInvoiceAccountEntries(current.accountEntries, postingAccountsQuery.data);
      return accountEntries.some((entry, index) => entry !== current.accountEntries[index])
        ? { ...current, accountEntries }
        : current;
    });
  }, [postingAccountsQuery.data, values.accountEntries]);
  const isAccountSyncLocked = mode === "view" || SalesInvoiceAccountSyncLockedStatuses.has(values.status);
  useEffect(() => {
    // Configured accounts can load after the entries were built; fill the blank codes once they arrive.
    if (isAccountSyncLocked) return;
    setValues((current) => {
      const accountEntries = createSalesInvoiceAccountingEntries(current.lineItems, current.accountEntries, accountContext);
      return JSON.stringify(accountEntries) === JSON.stringify(current.accountEntries) ? current : { ...current, accountEntries };
    });
  }, [accountContext, isAccountSyncLocked]);
  useEffect(() => {
    if (mode === "add" || !recordId) return;
    let cancelled = false;
    void fetchSalesInvoice(recordId)
      .then((record) => {
        if (!cancelled) {
          setLoadedRecord(record);
          setValues(createSalesInvoiceFormValuesFromRecord(record));
        }
      })
      .catch(() => {
        if (!cancelled) setIsRecordMissing(true);
      });
    return () => {
      cancelled = true;
    };
  }, [mode, recordId]);

  useEffect(() => {
    if (mode !== "add") return;

    setValues((current) => {
      const previousPreview = lastAppliedTemporaryNumberRef.current;
      if (current.transNo && current.transNo !== previousPreview && salesInvoiceNumberSetup?.inputMode !== "Auto") {
        return current;
      }

      lastAppliedTemporaryNumberRef.current = temporaryTransactionNumberPreview;
      if (current.transNo === temporaryTransactionNumberPreview) return current;

      return {
        ...current,
        invoiceNo: temporaryTransactionNumberPreview,
        transNo: temporaryTransactionNumberPreview,
      };
    });
  }, [mode, salesInvoiceNumberSetup?.inputMode, temporaryTransactionNumberPreview]);

  function updateField<Key extends keyof SalesInvoiceFormValues>(key: Key, value: SalesInvoiceFormValues[Key]) {
    if (key === "transNo" && isTransactionNumberReadonly) return;
    if (key === "transNo") {
      setValues((current) => ({ ...current, invoiceNo: String(value), transNo: String(value) }));
      return;
    }
    if (key === "lineItems") {
      const lineItems = value as SalesInvoiceFormValues["lineItems"];
      setValues((current) => ({
        ...current,
        lineItems,
        accountEntries: createSalesInvoiceAccountingEntries(lineItems, current.accountEntries, accountContext),
      }));
      return;
    }
    if (key === "terms" && !canEditTerms) return;
    // Due Date = SI Date + terms; it is typed by hand only when no term is set.
    if (key === "dueDate" && values.terms.trim()) return;
    if (key === "documentDate" || key === "terms") {
      setValues((current) => {
        const next = { ...current, [key]: value };
        return { ...next, dueDate: calculateSalesInvoiceDueDate(next, terms) };
      });
      return;
    }
    if (key === "vceCode") {
      setValues((current) => {
        if (current.vceCode === value) return current;
        // The customer's tax defaults change the VAT of lines not copied from a Delivery Receipt.
        const lineItems = applyLineVat(current.lineItems, createVatContext(String(value)));
        const withVat = {
          ...current,
          vceCode: String(value),
          lineItems,
          accountEntries: createSalesInvoiceAccountingEntries(lineItems, current.accountEntries, accountContextFor(String(value))),
        };
        // Linked Delivery Receipts keep their terms; otherwise default from the customer master.
        if (current.drNo.trim()) return withVat;
        const partyTermName = partyRecords.find((party) => party.partyCodeNo === value)?.termName;
        const next = { ...withVat, terms: resolveSalesInvoiceDefaultTerms({ partyTermName }, terms) };
        return { ...next, dueDate: calculateSalesInvoiceDueDate(next, terms) };
      });
      return;
    }
    setValues((current) => ({ ...current, [key]: value }));
  }

  // A party created from the drawer is not in the cached party list yet, so its terms are passed in directly.
  function applyCustomerDefaultTerms(partyTermName: string | null | undefined) {
    setValues((current) => {
      if (current.drNo.trim()) return current;
      const next = { ...current, terms: resolveSalesInvoiceDefaultTerms({ partyTermName }, terms) };
      return { ...next, dueDate: calculateSalesInvoiceDueDate(next, terms) };
    });
  }

  function copyFromDeliveryReceipts(recordIds: string[]) {
    if (invoiceStore.isLoading) {
      toast.error("Wait for existing Sales Invoices to load before copying.");
      return;
    }
    const selectedReceipts = deliveryReceiptStore.receipts.filter((receipt) => recordIds.includes(receipt.id));

    if (selectedReceipts.length === 0) {
      toast.error("Select at least one delivery receipt to copy.");
      return;
    }

    if (selectedReceipts.some((receipt) => receipt.status !== "Posted")) {
      toast.error("Approve all selected Delivery Receipts before creating a Sales Invoice.");
      return;
    }

    for (const receipt of selectedReceipts) {
      const olderReceipt = earlierOpenSource(deliveryReceiptStore.receipts.filter((candidate) => candidate.status === "Posted"), receipt,
        (candidate) => hasReceiptBalance(candidate, invoiceStore.invoices));
      if (olderReceipt && !selectedReceipts.some((selected) => selected.id === olderReceipt.id)) {
        toast.error(`Complete older Delivery Receipt ${olderReceipt.transactionNo} first (FIFO).`);
        return;
      }
    }

    const receiptValues = selectedReceipts.map(createDeliveryReceiptFormValuesFromRecord);
    const copyVatContext = createVatContext(receiptValues[0]?.vceCode || values.vceCode);
    const receiptLines = receiptValues.flatMap((receipt) =>
      receipt.lineEntries
        .filter(
          (lineEntry) => lineEntry.itemCode.trim() || lineEntry.name.trim() || lineEntry.description.trim() || lineEntry.particulars.trim(),
        )
        .flatMap((lineEntry) => {
          // The invoice being edited is excluded so its own lines do not reduce what it can take.
          const invoiced = sumInvoicedDeliveryReceiptLineQuantity(receipt, lineEntry.id, invoiceStore.invoices, recordId);
          const remaining = Math.round((parseMoneyNumberInput(lineEntry.quantity) - invoiced) * 1e6) / 1e6;
          return remaining > 0 ? [{ lineEntry, quantity: remaining, receiptNo: receipt.transactionNo, soNo: receipt.soNo }] : [];
        }),
    );
    if (!receiptLines.length) {
      toast.error("The selected Delivery Receipt has no remaining quantity to invoice.");
      return;
    }
    const firstReceipt = receiptValues[0];
    const deliveryReceiptNos = receiptValues.map((receipt) => receipt.transactionNo).filter(Boolean);
    const salesOrderNos = receiptValues.map((receipt) => receipt.soNo).filter(Boolean);
    const purchaseOrderNos = receiptValues.map((receipt) => receipt.poNo).filter(Boolean);

    setValues((current) => {
      const lineItems = receiptLines.length > 0
        ? receiptLines.map(({ lineEntry, quantity, receiptNo, soNo }) =>
            createSalesInvoiceLineFromDeliveryReceipt({
              lineEntry,
              quantity,
              receiptNo,
              salesOrderItem: salesOrderStore.orders
                .find((order) => order.transNo === soNo)
                ?.items.find(
                  (item) =>
                    item.id === lineEntry.sourceSalesOrderEntryId ||
                    (item.itemCode === lineEntry.itemCode && item.itemName === lineEntry.name),
                ),
              // DR without a Sales Order line: price from the item master.
              itemRecord: accountItems.find((item) => (lineEntry.itemId && item.id === lineEntry.itemId) || item.code === lineEntry.itemCode),
              vatContext: copyVatContext,
            }),
          )
        : current.lineItems;
      const copiedCustomerCode = firstReceipt.vceCode || current.vceCode;
      const copiedTerms = resolveSalesInvoiceDefaultTerms(
        {
          receiptTerms: firstReceipt.terms,
          partyTermName: partyRecords.find((party) => party.partyCodeNo === copiedCustomerCode)?.termName,
        },
        terms,
      );

      return {
        ...current,
        // SI is a billing document: prefer the DR Billing Address; older DRs only have the ship-to `address`.
        address: firstReceipt.billingAddress || firstReceipt.address || current.address,
        billToCode: firstReceipt.billToCode || firstReceipt.vceCode || current.billToCode,
        billToName: firstReceipt.billToName || firstReceipt.vceName || current.billToName,
        branch: firstReceipt.branch || current.branch,
        contactNo: firstReceipt.contactNo || current.contactNo,
        contactPerson: firstReceipt.contactPerson || current.contactPerson,
        currency: firstReceipt.currency || current.currency,
        drNo: joinUniqueValues(deliveryReceiptNos) || current.drNo,
        dueDate: calculateSalesInvoiceDueDate({ documentDate: current.documentDate, terms: copiedTerms }, terms),
        exchangeRate: firstReceipt.exchangeRate || current.exchangeRate,
        poNo: joinUniqueValues(purchaseOrderNos) || current.poNo,
        projectName: firstReceipt.projectName || current.projectName,
        projectRef: firstReceipt.projectRef || current.projectRef,
        referenceNo: joinUniqueValues(deliveryReceiptNos) || firstReceipt.soNo || firstReceipt.poNo || current.referenceNo,
        remarks: firstReceipt.remarks || current.remarks,
        resCenter: firstReceipt.resCenter || current.resCenter,
        soDate: firstReceipt.soDate || current.soDate,
        soNo: joinUniqueValues(salesOrderNos) || current.soNo,
        terms: copiedTerms,
        vceCode: firstReceipt.vceCode || current.vceCode,
        vceName: firstReceipt.vceName || current.vceName,
        lineItems,
        accountEntries: createSalesInvoiceAccountingEntries(lineItems, current.accountEntries, accountContextFor(copiedCustomerCode)),
      };
    });
    toast.success("Delivery receipt details copied. Review item prices and taxes before saving.");
  }

  async function saveInvoice(asDraft = false) {
    if (mode === "edit" && (!recordId || !loadedRecord)) {
      toast.error("Wait for the sales invoice to load before saving.");
      return;
    }
    const lineItems = values.lineItems.map(recalculateSalesInvoiceLineItem);
    const discountCheck = validateSalesInvoiceDiscounts(lineItems, discountControls, loadedRecord?.formValues?.lineItems ?? []);
    if (!discountCheck.isValid) {
      toast.error(discountCheck.message ?? "Review the line discounts.");
      return;
    }
    const quantityCheck = validateSalesInvoiceReceiptQuantities(lineItems, receiptLineBalances);
    if (!quantityCheck.isValid) {
      toast.error(quantityCheck.message ?? "Review the invoiced quantities.");
      return;
    }
    const totals = calculateSalesInvoiceTotals(lineItems);
    const valuesToSave: SalesInvoiceFormValues = {
      ...values,
      amountDue: totals.netAmount.toFixed(2),
      discount: totals.discount.toFixed(2),
      ewtAmount: totals.ewtAmount.toFixed(2),
      invoiceNo: values.transNo,
      lineItems,
      status: asDraft ? "Draft" : values.status,
      totalSales: totals.grossAmount.toFixed(2),
      vatAmount: totals.vatAmount.toFixed(2),
    };
    if (!asDraft) {
      // Submitting posts the journal: block unbalanced entries or entries without account codes.
      const entriesCheck = validateSalesInvoiceAccountEntries(valuesToSave.accountEntries, valuesToSave.lineItems);
      if (!entriesCheck.isValid) {
        toast.error(entriesCheck.message ?? "Balance the accounting entries before submitting the sales invoice.");
        return;
      }

      const validation = validateSalesInvoiceForm(valuesToSave);
      if (!validation.isValid) {
        toast.error(validation.message ?? "Review the sales invoice details.");
        return;
      }
    }

    if (!branchUnitId) {
      toast.error("Select an active branch before saving.");
      return;
    }
    try {
      const saved = await saveSalesInvoice(valuesToSave, branchUnitId, mode === "edit" ? recordId : undefined);
      setLoadedRecord(saved);
      toast.success(asDraft ? "Sales invoice draft saved." : mode === "edit" ? "Sales invoice updated." : "Sales invoice saved.");
      onSaved?.(saved);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not save sales invoice."));
    }
  }

  const submitInvoice = () => saveInvoice();
  const saveAsDraft = () => saveInvoice(true);

  return {
    applyCustomerDefaultTerms,
    canEditTerms,
    copyFromDeliveryReceipts,
    deliveryReceipts: deliveryReceiptStore.receipts,
    invoices: invoiceStore.invoices,
    isDeliveryReceiptsLoading: deliveryReceiptStore.isLoading,
    isInvoicesLoading: invoiceStore.isLoading,
    receiptLineBalances,
    vatContext,
    discountControls,
    salesOrders: salesOrderStore.orders,
    isRecordMissing,
    isTransactionNumberReadonly,
    isLoading: mode !== "add" && !loadedRecord && !isRecordMissing,
    submitInvoice,
    saveAsDraft,
    updateField,
    values,
  };
}

export function useSalesInvoiceTable(invoices: SalesInvoiceRecord[]) {
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({
    referenceNo: false,
    dueDate: false,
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
  const [sorting, setSorting] = useState<SortingState>([{ id: "invoiceDate", desc: true }]);
  const [statusFilter, setStatusFilterState] = useState<(typeof SalesInvoiceStatusFilters)[number]>("all");
  const deferredQuery = useDeferredValue(query);
  const filteredRows = useMemo(
    () =>
      invoices.filter((invoice) => {
        const searchable = [invoice.invoiceNo, invoice.referenceNo, invoice.customerName, invoice.status].join(" ").toLowerCase();

        return (
          searchable.includes(deferredQuery.toLowerCase()) &&
          (statusFilter === "all" || invoice.status === statusFilter) &&
          isDateInRange(invoice.invoiceDate, dateRange) &&
          isAmountInRange(invoice.amount, amountRange)
        );
      }),
    [amountRange, dateRange, deferredQuery, invoices, statusFilter],
  );
  const columns = useMemo<ColumnDef<SalesInvoiceRecord>[]>(
    () => [
      createColumn("invoiceNo", "Invoice No.", "w-[12rem]"),
      createColumn("invoiceDate", "Invoice Date", "w-[10rem]", "datetime"),
      createColumn("customerName", "Customer", "w-[18rem]"),
      createColumn("referenceNo", "Reference No.", "w-[12rem]"),
      createColumn("dueDate", "Due Date", "w-[10rem]", "datetime"),
      {
        id: "amount",
        accessorKey: "amount",
        header: "Amount",
        sortingFn: "basic",
        meta: { className: "w-[11rem]" },
      },
      createColumn("status", "Status", "w-[10rem]"),
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        meta: { className: "w-[12rem] text-center" },
      },
    ],
    [],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table owns the table state lifecycle.
  const table = useReactTable({
    data: filteredRows,
    columns,
    initialState: { columnVisibility },
    state: {
      columnVisibility,
      pagination,
      sorting,
    },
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

  function setStatusFilter(value: (typeof SalesInvoiceStatusFilters)[number]) {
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

function createColumn(
  key: keyof SalesInvoiceRecord,
  header: string,
  className: string,
  sortingFn: "alphanumeric" | "datetime" = "alphanumeric",
): ColumnDef<SalesInvoiceRecord> {
  return {
    id: key,
    accessorKey: key,
    header,
    sortingFn,
    meta: { className },
  };
}

function joinUniqueValues(values: string[]) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean))).join(", ");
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

const SalesInvoiceAccountSyncLockedStatuses = new Set(["Approved", "Posted", "Closed", "Cancelled"]);

function selectSalesInvoiceAccountItems({ items }: { items: ItemRecord[] }) {
  return items;
}
