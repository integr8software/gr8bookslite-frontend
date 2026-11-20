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
import { createDeliveryReceiptFormValuesFromRecord } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import { earlierOpenSource, hasReceiptBalance } from "@gr8books/frontend/products/books/data/sales/SalesFlowFifo";
import { useDeliveryReceiptStore } from "@gr8books/frontend/products/books/hooks/inventory/delivery-receipt/useDeliveryReceipt";
import { useSalesOrderStore } from "@gr8books/frontend/products/books/hooks/sales/sales-order/useSalesOrder";
import { getSalesQuotationItemDiscountAmount } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import {
  calculateSalesInvoiceDueDate,
  createBlankSalesInvoiceLineItem,
  createSalesInvoiceAccountContext,
  createSalesInvoiceAccountingEntries,
  createSalesInvoiceFormValues,
  createSalesInvoiceFormValuesFromRecord,
  resolveSalesInvoiceAccountEntries,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";
import { useItemCategoryStore } from "@gr8books/frontend/products/books/hooks/item-management/item-category/useItemCategory";
import { useDiscountMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/discount-maintenance/useDiscountMaintenance";
import { useTermsMaintenanceStore } from "@gr8books/frontend/products/books/hooks/financial-maintenance/terms-maintenance/useTermsMaintenance";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import { calculateSalesInvoiceTotals, recalculateSalesInvoiceLineItem } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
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
} from "@gr8books/frontend/products/books/services/sales/sales-invoice/SalesInvoiceApi";
import { SalesInvoiceStatusFilters } from "@gr8books/frontend/products/books/constants/sales/sales-invoice/SalesInvoiceConstants";
import { AiAssistantSalesInvoicePrefillStorageKey } from "@gr8books/frontend/shared/constants/ai-assistant/AiAssistantConstants";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { AiAssistantSalesInvoicePrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import type {
  SalesInvoiceActionMode,
  SalesInvoiceFormValues,
  SalesInvoiceRecord,
  SalesInvoiceStatus,
} from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import { validateSalesInvoiceForm } from "@gr8books/frontend/products/books/validations/sales/sales-invoice/SalesInvoiceValidation";
import type { AmountRangeValue } from "@gr8books/frontend/shared/data/amount-range-picker/AmountRangeData";
import type { DateRangeValue } from "@gr8books/frontend/shared/ui/date-range-picker/DateRangePicker";

type SalesInvoiceStoreState = {
  invoices: SalesInvoiceRecord[];
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt: number;
  refreshRecords: () => void;
  updateInvoiceStatus: (invoice: SalesInvoiceRecord, status: SalesInvoiceStatus) => void;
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
    } catch {
      toast.error("Could not update sales invoice status.");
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
    }),
    [invoices, isLoading, isRefreshing, lastSyncedAt, refreshRecords, updateInvoiceStatus],
  );

  return selector ? selector(state) : (state as TSelected);
}

export function useSalesInvoiceActionForm(mode: SalesInvoiceActionMode, recordId?: string, onSaved?: (record: SalesInvoiceRecord) => void) {
  const deliveryReceiptStore = useDeliveryReceiptStore();
  const invoiceStore = useSalesInvoiceStore();
  const salesOrderStore = useSalesOrderStore();
  const postingAccountsQuery = usePostingAccountLookup();
  const accountItems = useItemManagementStore(selectSalesInvoiceAccountItems);
  const accountCategories = useItemCategoryStore((state) => state.categories);
  const accountDiscounts = useDiscountMaintenanceStore((state) => state.discounts);
  const terms = useTermsMaintenanceStore((state) => state.terms);
  const outputVatAccountGroups = useTaxDefaultAccountOptionGroups("output-sales");
  const cwtAccountGroups = useTaxDefaultAccountOptionGroups("sales-cwt");
  const accountContext = useMemo(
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
  const transactionNumberState = useTransactionNumberSetupStore();
  const branchUnitId = useAppStore((state) => state.activeBranchId);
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

  useEffect(() => {
    if (mode !== "add" || typeof window === "undefined") return;
    const search = new URLSearchParams(window.location.search);
    if (search.get("assistant") !== "1") return;
    try {
      const stored = window.localStorage.getItem(AiAssistantSalesInvoicePrefillStorageKey);
      if (!stored) return;
      const prefill = JSON.parse(stored) as AiAssistantSalesInvoicePrefill;
      window.localStorage.removeItem(AiAssistantSalesInvoicePrefillStorageKey);
      setValues((current) => {
        const lineItems =
          prefill.items && prefill.items.length > 0
            ? prefill.items.map((item) => {
                const quantity = Number(item.quantity) || 1;
                const price = Number(item.itemPrice) || 0;
                const gross = quantity * price;
                return recalculateSalesInvoiceLineItem(
                  createBlankSalesInvoiceLineItem({
                    itemId: item.itemId ?? "",
                    itemCode: item.itemCode ?? "",
                    barcode: item.barcode ?? "",
                    name: item.description ?? "",
                    quantity: quantity.toFixed(4),
                    uom: item.uom || "PC",
                    price: price.toFixed(4),
                    totalSales: gross.toFixed(2),
                    amountDue: gross.toFixed(2),
                    refNo: prefill.drNo || prefill.soNo || prefill.sourceReferenceNo || "",
                  }),
                );
              })
            : current.lineItems;

        return {
          ...current,
          vceCode: prefill.partyCode || current.vceCode,
          vceName: prefill.partyName || current.vceName,
          billToCode: prefill.partyCode || current.billToCode,
          billToName: prefill.partyName || current.billToName,
          address: prefill.partyAddress || current.address,
          contactPerson: prefill.contactPerson || current.contactPerson,
          contactNo: prefill.contactNo || current.contactNo,
          soNo: prefill.soNo || current.soNo,
          drNo: prefill.drNo || current.drNo,
          referenceNo: prefill.sourceReferenceNo || prefill.drNo || prefill.soNo || current.referenceNo,
          remarks: prefill.remarks || current.remarks,
          lineItems,
          accountEntries: createSalesInvoiceAccountingEntries(lineItems, current.accountEntries),
        };
      });
    } catch {
      window.localStorage.removeItem(AiAssistantSalesInvoicePrefillStorageKey);
    }
  }, [mode]);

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
    if (key === "documentDate" || key === "terms") {
      setValues((current) => {
        const next = { ...current, [key]: value };
        return { ...next, dueDate: calculateSalesInvoiceDueDate(next, terms) };
      });
      return;
    }
    setValues((current) => ({ ...current, [key]: value }));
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
    const receiptLines = receiptValues.flatMap((receipt) =>
      receipt.lineEntries
        .filter(
          (lineEntry) => lineEntry.itemCode.trim() || lineEntry.name.trim() || lineEntry.description.trim() || lineEntry.particulars.trim(),
        )
        .flatMap((lineEntry) => {
          const invoiced = invoiceStore.invoices
            .filter((invoice) => invoice.status === "Posted" || invoice.status === "Closed")
            .flatMap((invoice) => invoice.formValues?.lineItems ?? [])
            .filter((item) => item.sourceDeliveryReceiptLineId === lineEntry.id ||
              (!item.sourceDeliveryReceiptLineId && item.refNo === receipt.transactionNo && item.itemCode === lineEntry.itemCode && item.uom === lineEntry.uom &&
                receipt.lineEntries.filter((source) => source.itemCode === item.itemCode && source.uom === item.uom).length === 1))
            .reduce((sum, item) => sum + parseMoneyNumberInput(item.quantity), 0);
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
        ? receiptLines.map(({ lineEntry, quantity, receiptNo, soNo }) => {
            const sourceItem = salesOrderStore.orders
              .find((order) => order.transNo === soNo)
              ?.items.find(
                (item) =>
                  item.id === lineEntry.sourceSalesOrderEntryId ||
                  (item.itemCode === lineEntry.itemCode && item.itemName === lineEntry.name),
              );
            const sourceQuantity = sourceItem?.quantity ?? 0;
            const sourceGross = sourceQuantity * (sourceItem?.itemPrice ?? 0);
            const deliveredGross = quantity * (sourceItem?.itemPrice ?? 0);
            const sourceDiscount = sourceItem ? getSalesQuotationItemDiscountAmount(sourceItem) : 0;
            const proratedDiscount = sourceGross > 0 ? (sourceDiscount * deliveredGross) / sourceGross : 0;
            const ewtRate = sourceItem?.ewtRate ?? 0;

            return recalculateSalesInvoiceLineItem(
              createBlankSalesInvoiceLineItem({
                barcode: lineEntry.barcode,
                itemId: sourceItem?.itemId || lineEntry.itemId || "",
                discountMaintenanceId: sourceItem?.discountMaintenanceId ?? "",
                discount: proratedDiscount.toFixed(2),
                ewtType: ewtRate.toFixed(2),
                itemCode: lineEntry.itemCode,
                name: lineEntry.name || lineEntry.description,
                price: sourceItem ? sourceItem.itemPrice.toFixed(4) : "0.0000",
                quantity: String(quantity),
                refNo: receiptNo,
                sourceDeliveryReceiptLineId: lineEntry.id,
                resCenter: lineEntry.responsibilityCenter,
                totalSales: deliveredGross.toFixed(2),
                uom: lineEntry.uom,
                vatInc: sourceItem?.vatInclusive ?? "False",
                vatType: sourceItem?.vatType ?? "",
                vatable: sourceItem?.vatable ?? "False",
                withEwt: ewtRate > 0 ? "True" : "False",
              }),
            );
          })
        : current.lineItems;
      const copiedTerms = firstReceipt.terms || current.terms;

      return {
        ...current,
        // SI is a billing document: prefer the DR Billing Address; older DRs only have the ship-to `address`.
        address: firstReceipt.billingAddress || firstReceipt.address || current.address,
        billToCode: firstReceipt.billToCode || firstReceipt.vceCode || current.billToCode,
        billToName: firstReceipt.billToName || firstReceipt.vceName || current.billToName,
        branch: firstReceipt.branch || current.branch,
        contactNo: firstReceipt.contactNo || current.contactNo,
        currency: firstReceipt.currency || current.currency,
        drNo: joinUniqueValues(deliveryReceiptNos) || current.drNo,
        dueDate: calculateSalesInvoiceDueDate({ documentDate: current.documentDate, terms: copiedTerms }, terms),
        exchangeRate: firstReceipt.exchangeRate || current.exchangeRate,
        poNo: joinUniqueValues(purchaseOrderNos) || current.poNo,
        projectRef: firstReceipt.projectRef || current.projectRef,
        referenceNo: joinUniqueValues(deliveryReceiptNos) || firstReceipt.soNo || firstReceipt.poNo || current.referenceNo,
        remarks: firstReceipt.remarks || current.remarks,
        soDate: firstReceipt.soDate || current.soDate,
        soNo: joinUniqueValues(salesOrderNos) || current.soNo,
        terms: copiedTerms,
        vceCode: firstReceipt.vceCode || current.vceCode,
        vceName: firstReceipt.vceName || current.vceName,
        lineItems,
        accountEntries: createSalesInvoiceAccountingEntries(lineItems, current.accountEntries, accountContext),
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
      const accountingTotals = valuesToSave.accountEntries.reduce(
        (summary, entry) => ({
          debit: summary.debit + parseMoneyNumberInput(entry.debit),
          credit: summary.credit + parseMoneyNumberInput(entry.credit),
        }),
        { debit: 0, credit: 0 },
      );
      if (Number((accountingTotals.debit - accountingTotals.credit).toFixed(2)) !== 0) {
        toast.error("Balance the accounting entries before submitting the sales invoice.");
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
    } catch {
      toast.error("Could not save sales invoice.");
    }
  }

  const submitInvoice = () => saveInvoice();
  const saveAsDraft = () => saveInvoice(true);

  return {
    copyFromDeliveryReceipts,
    deliveryReceipts: deliveryReceiptStore.receipts,
    invoices: invoiceStore.invoices,
    isDeliveryReceiptsLoading: deliveryReceiptStore.isLoading,
    isInvoicesLoading: invoiceStore.isLoading,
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
