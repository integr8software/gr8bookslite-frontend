"use client";

import {
  AccountsPayableVoucherBaseCurrencyCode,
  AccountsPayableVoucherHref,
  AccountsPayableVoucherPurchaseTransactionType,
  AccountsPayableVoucherStatuses,
  canEditAccountsPayableVoucherStatus,
} from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import {
  accountsPayableVoucherExpenseLinesHaveItems,
  calculateAccountsPayableVoucherDueDate,
  createAccountsPayableVoucherAccountingEntry,
  createAccountsPayableVoucherExpenseLine,
  createAccountsPayableVoucherFormValues,
  getAccountsPayableVoucherAccountingTotals,
  getAccountsPayableVoucherExpenseTotals,
  renumberAccountsPayableVoucherAccountingEntries,
  renumberAccountsPayableVoucherExpenseLines,
  syncAccountsPayableVoucherExpenseTaxAmounts,
  updateAccountsPayableVoucherFromForm,
} from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import { createAccountsPayableVoucherAssistantExpenseLines } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherAssistantPrefillData";
import { TakeAiAssistantTransactionPrefill } from "@gr8books/frontend/shared/data/ai-assistant/AiAssistantData";
import {
  createAccountsPayableVoucherPurchaseOrderLines,
  createPurchaseOrderItemInventoryAccountResolver,
} from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherPurchaseOrderData";
import { fetchItemCategoryOptions } from "@gr8books/frontend/products/books/services/item-management/item-category/ItemCategoryApi";
import { fetchItems } from "@gr8books/frontend/products/books/services/item-management/items/ItemManagementApi";
import {
  buildJournalVoucherCopyFromRecords,
} from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherCopyFromData";
import { getPurchaseOrderTotals } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { fetchPurchaseOrder } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderApi";
import { PurchaseOrderStatuses } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { findModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import {
  createCurrencyCatalogFromReferencesAndRates,
  resolveFetchedExchangeRate,
} from "@gr8books/frontend/shared/data/currency/CurrencyOptionsData";
import { useAuthProfileQuery } from "@gr8books/frontend/platform/hooks/auth/useAuthProfileQuery";
import {
  useAccountsPayableVoucherPartyOptions,
  useAccountsPayableVoucherPayableAccountOptions,
  useAccountsPayableVoucherPostingAccountOptions,
  useAccountsPayableVoucherRecord,
  useAccountsPayableVoucherStore,
  useAccountsPayableVoucherTermOptions,
} from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import { useTransactionNumberSetupStore } from "@gr8books/frontend/products/books/hooks/system-administration/transaction-number-setup/useTransactionNumberSetup";
import { usePurchaseOrderStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-order/usePurchaseOrder";
import { useMultiCurrencySetupRates } from "@gr8books/frontend/products/books/hooks/system-administration/multi-currency-setup/useMultiCurrencySetupRates";
import { useOnboardingReferenceData } from "@gr8books/frontend/platform/hooks/onboarding/useOnboardingReferenceData";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useTaxDefaultAccountOptionGroups, useTaxes } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import { FetchMultiCurrencyRates } from "@gr8books/frontend/products/books/services/system-administration/multi-currency-setup/MultiCurrencySetupService";
import {
  fetchJournalVoucherCopyFromCandidates,
  type JournalVoucherCopyFromCandidate,
} from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import { JournalVoucherQueryKeys } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherQueryKeys";
import {
  getNextPurchaseTransactionNumberPreview,
  getPurchaseTransactionNumberSetup,
} from "@gr8books/frontend/products/books/services/purchasing/PurchaseTransactionNumbering";
import type {
  AccountsPayableVoucherAccountingEntryField,
  AccountsPayableVoucherExpenseLine,
  AccountsPayableVoucherExpenseLineField,
  AccountsPayableVoucherFormErrors,
  AccountsPayableVoucherFormValues,
  AccountsPayableVoucherRecord,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import {
  buildLinkedPurchaseRequestCopyRecords,
  findVoucherSourceDocuments,
  resolveLinkedPurchaseRequestSelection,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestCopyFromData";
import { usePurchaseRequestStore } from "@gr8books/frontend/products/books/hooks/purchasing/purchase-request/usePurchaseRequest";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { validateAccountsPayableVoucherForm } from "@gr8books/frontend/products/books/validations/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherValidation";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import { getEwtPercentFromCode } from "@gr8books/frontend/shared/data/tax/TaxData";

const PurchaseTaxCodeQuery = {
  transactionType: AccountsPayableVoucherPurchaseTransactionType,
} as const;

const AccountsPayableVoucherAddMode = "add" as const;
const AccountsPayableVoucherEditMode = "edit" as const;
const AccountsPayableVoucherViewMode = "view" as const;

import {
  accountingEntryHasTransactionData,
  createHeaderUpdatedVoucherValues,
  createInheritedAccountingEntryDefaults,
  createInheritedExpenseLineDefaults,
  getActionMode,
  getDefaultTaxAccount,
  getHeaderPartyPurchaseTaxDefaults,
  normalizeAccountingEntryUpdate,
  normalizeExchangeRate,
  normalizeExpenseLineUpdate,
  removeManualGeneratedTaxEntriesForSource,
  shouldClearAccountingEntry,
  shouldClearExpenseLine,
  shouldRefreshManualGeneratedTaxEntries,
  shouldSyncGeneratedAccountingForHeaderField,
  syncAccountsPayableVoucherWithGeneratedAccountingEntries,
} from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherFormStateData";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useAccountsPayableVoucherFormPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams<{ recordId?: string }>();
  const workflowDvId = searchParams.get("workflowDvId") ?? "";
  const workflowDvNo = searchParams.get("workflowDvNo") ?? "";
  const workflowPurchaseOrderNo = searchParams.get("workflowPurchaseOrderNo") ?? searchParams.get("sourcePurchaseOrderNo") ?? "";
  const workflowPurchaseOrderId = searchParams.get("workflowPurchaseOrderId") ?? "";
  const workflowPurchaseRequestId = searchParams.get("workflowPurchaseRequestId") ?? searchParams.get("sourcePurchaseRequestId") ?? "";
  const workflowPurchaseRequestNo = searchParams.get("workflowPurchaseRequestNo") ?? searchParams.get("sourcePurchaseRequestNo") ?? "";
  const recordId = params.recordId;
  const sourcePurchaseOrderId = searchParams.get("sourcePurchaseOrderId") ?? "";
  const autoCopiedPurchaseOrderIdRef = useRef<string | null>(null);
  const assistantRequestId = searchParams.get("assistantRequest");
  const appliedAssistantRequestIdRef = useRef<string | null>(null);
  // Party / Project chosen in the AI assistant; the form controller applies them through its own selection logic.
  const [assistantHeaderPrefill, setAssistantHeaderPrefill] = useState<{
    partyCode: string;
    partyName: string;
    projectCode: string;
    projectName: string;
  } | null>(null);
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const {
    addRecord,
    isLoading: isAccountsPayableVoucherRecordsLoading,
    isMutating,
    records,
    updateRecord,
    updateStatus,
  } = useAccountsPayableVoucherStore();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const transactionNumberSetup = useTransactionNumberSetupStore();
  const { orders: purchaseOrders, isFetching: isPurchaseOrdersFetching, refreshOrders } = usePurchaseOrderStore();
  const { requests: purchaseRequests, isLoading: isPurchaseRequestsLoading, isRefreshing: isPurchaseRequestsRefreshing, refreshRecords: refreshPurchaseRequests } = usePurchaseRequestStore();
  const partyOptionsQuery = useAccountsPayableVoucherPartyOptions();
  const termOptionsQuery = useAccountsPayableVoucherTermOptions();
  const payableAccountOptionsQuery = useAccountsPayableVoucherPayableAccountOptions();
  const postingAccountOptionsQuery = useAccountsPayableVoucherPostingAccountOptions();
  const inputVatAccountQuery = useTaxDefaultAccountOptionGroups("input-purchases");
  const ewtAccountQuery = useTaxDefaultAccountOptionGroups("purchase-ewt");
  const taxCodesQuery = useTaxes(PurchaseTaxCodeQuery);
  const partyRecords = useMemo(() => partyOptionsQuery.data ?? [], [partyOptionsQuery.data]);
  const termRecords = useMemo(() => termOptionsQuery.data ?? [], [termOptionsQuery.data]);
  const postingAccounts = useMemo(() => (postingAccountOptionsQuery.data ?? []) as unknown as import("@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData").ModuleChartAccount[], [postingAccountOptionsQuery.data]);
  const taxAccountingContext = useMemo(
    () => ({
      accountOptions: postingAccounts,
      defaultTaxAccounts: {
        ewt: getDefaultTaxAccount(ewtAccountQuery.data),
        inputVat: getDefaultTaxAccount(inputVatAccountQuery.data),
      },
      taxCodes: taxCodesQuery.data ?? [],
    }),
    [ewtAccountQuery.data, inputVatAccountQuery.data, postingAccounts, taxCodesQuery.data],
  );
  const mode = getActionMode(pathname);
  const activeCompanyId = authProfileQuery.data?.activeCompanyId ?? null;
  const apvNumberSetup = useMemo(
    () => getPurchaseTransactionNumberSetup(transactionNumberSetup.setups, "APV", activeBranchId),
    [activeBranchId, transactionNumberSetup.setups],
  );
  const temporaryTransactionNoPreview = getNextPurchaseTransactionNumberPreview(apvNumberSetup);
  const baseCurrencyCode =
    authProfileQuery.data?.companies
      ?.find((company) => company.companyId === activeCompanyId)
      ?.baseCurrencyCode?.trim()
      .toUpperCase() ?? AccountsPayableVoucherBaseCurrencyCode;
  const recordQuery = useAccountsPayableVoucherRecord(recordId);
  const existingRecord = recordQuery.data ?? records.find((record) => record.id === recordId);
  const referenceData = useOnboardingReferenceData();
  const ratesQuery = useMultiCurrencySetupRates(baseCurrencyCode);
  const currencyOptions = useMemo(
    () =>
      createCurrencyCatalogFromReferencesAndRates(referenceData.currencies, ratesQuery.data ?? [], baseCurrencyCode).map((currency) => ({
        label: currency.isDefault ? `${currency.name} | Default` : `${currency.code} - ${currency.name}`,
        name: currency.code,
        value: currency.code,
      })),
    [baseCurrencyCode, ratesQuery.data, referenceData.currencies],
  );
  const isReadonly =
    mode === AccountsPayableVoucherViewMode ||
    (mode === AccountsPayableVoucherEditMode && (!existingRecord || !canEditAccountsPayableVoucherStatus(existingRecord.status)));
  const [values, setValues] = useState<AccountsPayableVoucherFormValues>(() => {
    const initialValues = createAccountsPayableVoucherFormValues(existingRecord, baseCurrencyCode);
    return mode === AccountsPayableVoucherAddMode
      ? { ...initialValues, transactionNo: temporaryTransactionNoPreview }
      : initialValues;
  });
  const [errors, setErrors] = useState<AccountsPayableVoucherFormErrors>({});
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [pendingSaveValues, setPendingSaveValues] = useState<AccountsPayableVoucherFormValues | null>(null);
  const [isExchangeRateLoading, setIsExchangeRateLoading] = useState(false);
  const hasEditedCurrencyRef = useRef(false);
  const hasAppliedTemporaryNoPreviewRef = useRef(false);
  const hasAppliedBaseCurrencyRef = useRef(false);
  const hydratedExistingRecordRef = useRef<AccountsPayableVoucherRecord | undefined>(undefined);
  const healedEwtPercentRecordIdRef = useRef<string | null>(null);
  const exchangeRateRequestIdRef = useRef(0);
  const journalVoucherCopyFromCandidatesQuery = useQuery({
    queryKey: JournalVoucherQueryKeys.copyFromCandidates(
      "accounts-payable-voucher",
      activeCompanyId,
      activeBranchId,
      values.partyCode,
      values.partyName,
    ),
    queryFn: () =>
      fetchJournalVoucherCopyFromCandidates({
        branchUnitId: activeBranchId,
        partyCode: values.partyCode,
        partyName: values.partyName,
        target: "accounts-payable-voucher",
      }),
    enabled: activeBranchId !== null && !isReadonly,
  });
  const journalVoucherCopyRecords = useMemo(
    () => buildJournalVoucherCopyFromRecords(journalVoucherCopyFromCandidatesQuery.data ?? []),
    [journalVoucherCopyFromCandidatesQuery.data],
  );
  const usedByOtherPurchaseOrderAmounts = useMemo(() => {
    const usedByOtherVouchers = new Map<string, number>();
    records
      .filter(
        (voucher) =>
          voucher.id !== recordId &&
          voucher.status !== AccountsPayableVoucherStatuses.Cancelled &&
          voucher.status !== "Disapproved",
      )
      .forEach((voucher) => {
        let hasLineReferences = false;
        voucher.expenseLines?.forEach((line) => {
          const reference = normalizePurchaseOrderReference(line.referenceNo ?? "");
          if (reference) {
            hasLineReferences = true;
            usedByOtherVouchers.set(reference, (usedByOtherVouchers.get(reference) ?? 0) + Number(line.totalAmountDue || 0));
          }
        });
        if (!hasLineReferences) {
          const headerReferences = (voucher.referenceNo ?? "")
            .split(/[;,]/)
            .map(normalizePurchaseOrderReference)
            .filter(Boolean);
          const fallbackAmount = Number(voucher.amount || 0) / Math.max(1, headerReferences.length);
          headerReferences.forEach((reference) => {
            usedByOtherVouchers.set(reference, (usedByOtherVouchers.get(reference) ?? 0) + fallbackAmount);
          });
        }
      });

    return usedByOtherVouchers;
  }, [recordId, records]);
  const currentExpenseReferenceKey = JSON.stringify(values.expenseLines.map((line) => line.referenceNo ?? ""));
  const usedByCurrentPurchaseOrderReferences = useMemo(() => {
    const usedByCurrentVoucher = new Set<string>();
    const references = [values.referenceNo, ...(JSON.parse(currentExpenseReferenceKey) as string[])];
    references.forEach((referenceList) => {
      referenceList.split(/[;,]/).forEach((reference) => {
        const normalizedReference = normalizePurchaseOrderReference(reference);
        if (normalizedReference) usedByCurrentVoucher.add(normalizedReference);
      });
    });
    return usedByCurrentVoucher;
  }, [currentExpenseReferenceKey, values.referenceNo]);
  const purchaseOrderTotalsById = useMemo(
    () => new Map(purchaseOrders.map((order) => [order.id, getPurchaseOrderTotals(order).netAmount])),
    [purchaseOrders],
  );
  const purchaseOrderReferences = useMemo(
    () =>
      new Set(
        purchaseOrders.flatMap((order) => [normalizePurchaseOrderReference(order.transNo), normalizePurchaseOrderReference(order.id)]).filter(Boolean),
      ),
    [purchaseOrders],
  );
  // Lines copied from a Purchase Order keep the item's Inventory Account; users cannot change it.
  function isExpenseLineAccountLocked(line: AccountsPayableVoucherExpenseLine) {
    const reference = normalizePurchaseOrderReference(line.referenceNo ?? "");
    return Boolean(reference) && purchaseOrderReferences.has(reference);
  }
  // Copy From is hidden once the voucher references a Purchase Order (copied now or on the saved draft).
  const isCopyFromApplied = purchaseOrders.some(
    (order) =>
      usedByCurrentPurchaseOrderReferences.has(normalizePurchaseOrderReference(order.transNo)) ||
      usedByCurrentPurchaseOrderReferences.has(normalizePurchaseOrderReference(order.id)),
  );
  const currentPartyName = values.partyName.trim().toLowerCase();
  const purchaseOrderCopyRecords = useMemo<AppCopyFromRecord[]>(
    () =>
      purchaseOrders
        .filter((order) => order.status !== PurchaseOrderStatuses.Cancelled)
        .map((order) => {
          const totalPayable = purchaseOrderTotalsById.get(order.id) ?? 0;
          const consumedAmount = usedByOtherPurchaseOrderAmounts.get(normalizePurchaseOrderReference(order.transNo)) ?? 0;
          const remainingAmount = Math.max(0, Math.round((totalPayable - consumedAmount) * 100) / 100);
          const isAlreadyCopied =
            usedByCurrentPurchaseOrderReferences.has(normalizePurchaseOrderReference(order.transNo)) ||
            usedByCurrentPurchaseOrderReferences.has(normalizePurchaseOrderReference(order.id));
          const canRefreshCurrentOrder = mode === AccountsPayableVoucherEditMode && isAlreadyCopied &&
            values.expenseLines.every((line) => !line.referenceNo || normalizePurchaseOrderReference(line.referenceNo) === normalizePurchaseOrderReference(order.transNo)) &&
            values.referenceNo.split(/[;,]/).every((reference) => !reference.trim() || normalizePurchaseOrderReference(reference) === normalizePurchaseOrderReference(order.transNo));
          const needsApproval = order.status !== "Closed";
          const isDifferentParty = Boolean(
            currentPartyName && order.vceName.trim().toLowerCase() !== currentPartyName,
          );

          return {
            amount: String(remainingAmount),
            documentDate: order.documentDate,
            disabled: (isAlreadyCopied && !canRefreshCurrentOrder) || remainingAmount <= 0 || needsApproval || isDifferentParty,
            disabledReason: isAlreadyCopied && !canRefreshCurrentOrder
              ? "Already included in this APV"
              : remainingAmount <= 0
                ? "Fully billed"
                : needsApproval
                  ? "Approve the purchase order before copying it to an APV"
                  : isDifferentParty
                    ? `Different party (${order.vceName})`
                    : consumedAmount > 0
                      ? `Remaining to bill: ${order.currency} ${remainingAmount.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                      : "",
            id: order.id,
            partyName: order.vceName,
            remarks: order.remarks || order.prNo,
            source: "Purchase Order",
            sourceNo: order.transNo,
          };
        }),
    [
      currentPartyName,
      mode,
      purchaseOrderTotalsById,
      purchaseOrders,
      usedByCurrentPurchaseOrderReferences,
      usedByOtherPurchaseOrderAmounts,
      values.expenseLines,
      values.referenceNo,
    ],
  );
  const purchaseRequestCopyRecords = useMemo(
    () =>
      buildLinkedPurchaseRequestCopyRecords({
        currentPartyName: values.partyName,
        orderRecords: purchaseOrderCopyRecords,
        orders: purchaseOrders,
        requests: purchaseRequests,
      }),
    [purchaseOrderCopyRecords, purchaseOrders, purchaseRequests, values.partyName],
  );
  const copyFromRecords = useMemo(
    () => [...purchaseRequestCopyRecords, ...purchaseOrderCopyRecords, ...journalVoucherCopyRecords],
    [journalVoucherCopyRecords, purchaseOrderCopyRecords, purchaseRequestCopyRecords],
  );
  function refreshCopyFromRecords() {
    refreshPurchaseRequests();
    return refreshOrders();
  }

  useEffect(() => {
    hydratedExistingRecordRef.current = undefined;
  }, [recordId]);

  useEffect(() => {
    if (mode === AccountsPayableVoucherAddMode || !existingRecord || hydratedExistingRecordRef.current === existingRecord) {
      return;
    }
    // Read-only records may receive an official number after the list's cached temporary number.
    // Keep editable form changes intact, but refresh the view when the authoritative detail arrives.
    if (!isReadonly && hydratedExistingRecordRef.current) {
      return;
    }

    setValues(createAccountsPayableVoucherFormValues(existingRecord));
    setErrors({});
    hydratedExistingRecordRef.current = existingRecord;
  }, [existingRecord, isReadonly, mode]);

  // Self-heal lines saved with an impossible EWT % (e.g. 1202 for "W1202 (10%)"):
  // on edit, re-derive the rate from the EWT code so amounts and accounting entries rebalance.
  useEffect(() => {
    if (mode !== AccountsPayableVoucherEditMode || isReadonly || !existingRecord || !taxCodesQuery.isSuccess) return;
    if (hydratedExistingRecordRef.current !== existingRecord || healedEwtPercentRecordIdRef.current === existingRecord.id) return;
    healedEwtPercentRecordIdRef.current = existingRecord.id;

    const taxCodes = taxCodesQuery.data ?? [];
    const getCorrectedEwtPercent = (line: AccountsPayableVoucherRecord["expenseLines"][number]) => {
      if (!line.atc.trim() || Number(line.atcPercent || 0) <= 100) return null;
      const percent = getEwtPercentFromCode(line.atc, taxCodes);
      return percent > 0 ? percent : null;
    };
    const correctedLineCount = existingRecord.expenseLines.filter((line) => getCorrectedEwtPercent(line) !== null).length;
    if (correctedLineCount === 0) return;

    setValues((current) =>
      syncAccountsPayableVoucherWithGeneratedAccountingEntries(
        {
          ...current,
          expenseLines: current.expenseLines.map((line) => {
            const percent = getCorrectedEwtPercent(line);
            return percent === null ? line : normalizeExpenseLineUpdate(line, "atcPercent", percent);
          }),
        },
        taxAccountingContext,
      ),
    );
    toast(`EWT % corrected from the EWT code on ${correctedLineCount} line${correctedLineCount > 1 ? "s" : ""}. Review and save.`);
  }, [existingRecord, isReadonly, mode, taxAccountingContext, taxCodesQuery.data, taxCodesQuery.isSuccess]);

  useEffect(() => {
    hasEditedCurrencyRef.current = false;
    hasAppliedBaseCurrencyRef.current = false;
    hasAppliedTemporaryNoPreviewRef.current = false;
  }, [mode]);

  useEffect(() => {
    if (
      mode !== AccountsPayableVoucherAddMode ||
      !temporaryTransactionNoPreview ||
      hasAppliedTemporaryNoPreviewRef.current
    ) {
      return;
    }

    setValues((current) => ({ ...current, transactionNo: temporaryTransactionNoPreview }));
    hasAppliedTemporaryNoPreviewRef.current = true;
  }, [mode, temporaryTransactionNoPreview]);

  useEffect(() => {
    if (
      mode !== AccountsPayableVoucherAddMode ||
      activeCompanyId == null ||
      !authProfileQuery.data ||
      hasAppliedBaseCurrencyRef.current ||
      hasEditedCurrencyRef.current
    ) {
      return;
    }

    setValues((current) => ({
      ...current,
      currency: baseCurrencyCode,
      exchangeRate: 1,
    }));
    hasAppliedBaseCurrencyRef.current = true;
  }, [activeCompanyId, authProfileQuery.data, baseCurrencyCode, mode]);

  const displayValues = useMemo(
    () => syncAccountsPayableVoucherWithGeneratedAccountingEntries(values, taxAccountingContext),
    [taxAccountingContext, values],
  );
  const expenseTotals = useMemo(() => getAccountsPayableVoucherExpenseTotals(displayValues.expenseLines), [displayValues.expenseLines]);
  const accountingTotals = useMemo(
    () => getAccountsPayableVoucherAccountingTotals(displayValues.accountingEntries),
    [displayValues.accountingEntries],
  );
  const hasExpenseDetailItems = useMemo(
    () => accountsPayableVoucherExpenseLinesHaveItems(displayValues.expenseLines),
    [displayValues.expenseLines],
  );
  const hasAccountingEntryItems = useMemo(
    () => values.accountingEntries.some(accountingEntryHasTransactionData),
    [values.accountingEntries],
  );
  const isExpenseDetailsReadonly = isReadonly || (!hasExpenseDetailItems && hasAccountingEntryItems);
  const isAccountingEntriesReadonly = isReadonly || hasExpenseDetailItems;

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    if (isReadonly) {
      return;
    }

    const field = event.target.name as keyof AccountsPayableVoucherFormValues;
    const fieldValue = event.target.value;

    if (field === "currency") {
      hasEditedCurrencyRef.current = true;
      void updateCurrencyFromExchangeRates(fieldValue);
      return;
    }

    const value = field === "exchangeRate" || field === "amount" ? Number(fieldValue || 0) : fieldValue;

    updateHeaderField(field, value as AccountsPayableVoucherFormValues[typeof field]);
  }

  function updateHeaderField<TKey extends keyof AccountsPayableVoucherFormValues>(
    field: TKey,
    value: AccountsPayableVoucherFormValues[TKey],
  ) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const nextValues = createHeaderUpdatedVoucherValues(current, field, value);

      return shouldSyncGeneratedAccountingForHeaderField(field)
        ? syncAccountsPayableVoucherWithGeneratedAccountingEntries(nextValues, taxAccountingContext)
        : nextValues;
    });
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function applyOcrValues(updater: (current: AccountsPayableVoucherFormValues) => AccountsPayableVoucherFormValues) {
    if (isReadonly) {
      return;
    }

    setValues((current) => {
      const nextValues = updater(current);

      return syncAccountsPayableVoucherWithGeneratedAccountingEntries(nextValues, taxAccountingContext);
    });
  }

  async function updateCurrencyFromExchangeRates(currencyCode: string) {
    const requestId = exchangeRateRequestIdRef.current + 1;

    exchangeRateRequestIdRef.current = requestId;
    setValues((current) => ({
      ...current,
      currency: currencyCode,
      exchangeRate: currencyCode === baseCurrencyCode ? 1 : current.exchangeRate,
    }));
    setErrors((current) => ({
      ...current,
      currency: undefined,
      exchangeRate: undefined,
    }));

    if (currencyCode === baseCurrencyCode) {
      setIsExchangeRateLoading(false);
      return;
    }

    setIsExchangeRateLoading(true);

    try {
      const rates = ratesQuery.data ?? (await FetchMultiCurrencyRates(baseCurrencyCode));
      const exchangeRate = resolveFetchedExchangeRate(rates, baseCurrencyCode, currencyCode);

      if (exchangeRateRequestIdRef.current !== requestId) {
        return;
      }

      if (exchangeRate == null) {
        throw new Error(`No ${currencyCode} exchange rate returned.`);
      }

      setValues((current) => ({
        ...current,
        exchangeRate: normalizeExchangeRate(exchangeRate),
      }));
    } catch (caughtError) {
      if (exchangeRateRequestIdRef.current === requestId) {
        setErrors((current) => ({
          ...current,
          exchangeRate: "Could not load the exchange rate.",
        }));
        toast.error(getApiErrorMessage(caughtError, "Could not load the exchange rate for the selected currency."));
      }
    } finally {
      if (exchangeRateRequestIdRef.current === requestId) {
        setIsExchangeRateLoading(false);
      }
    }
  }

  function updateCurrency(currencyCode: string) {
    if (isReadonly) {
      return;
    }

    void updateCurrencyFromExchangeRates(currencyCode);
  }

  async function copyFromPurchaseOrder(selectedRecordIds: string[]) {
    const recordIds = resolveLinkedPurchaseRequestSelection(purchaseRequestCopyRecords, selectedRecordIds);
    if (isReadonly) {
      return;
    }

    const selectedJournalVouchers = findJournalVoucherCopyFromCandidates(journalVoucherCopyFromCandidatesQuery.data ?? [], recordIds);
    if (selectedJournalVouchers.length > 0) {
      copyFromJournalVouchers(selectedJournalVouchers);
      return;
    }

    let selectedOrders = purchaseOrders.filter((record) => recordIds.includes(record.id));

    if (selectedOrders.length === 0) {
      toast.error("No purchase order was selected.");
      return;
    }

    try {
      selectedOrders = await Promise.all(selectedOrders.map((record) => fetchPurchaseOrder(record.id)));
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Could not load the latest purchase order details. Please try copying it again."));
      return;
    }

    if (selectedOrders.length === 0) {
      toast.error("The selected purchase order is no longer available.");
      return;
    }

    if (selectedOrders.some((order) => order.status !== "Closed")) {
      toast.error("Approve the purchase order before copying it to an APV.");
      return;
    }

    if (selectedOrders.some((order) => {
      const consumedAmount = usedByOtherPurchaseOrderAmounts.get(normalizePurchaseOrderReference(order.transNo)) ?? 0;
      return getPurchaseOrderTotals(order).netAmount - consumedAmount <= 0;
    })) {
      toast.error("One or more selected purchase orders have no remaining billable balance.");
      return;
    }

    const selectedPartyNames = new Set(selectedOrders.map((order) => order.vceName.trim().toLowerCase()));
    const isDifferentFromCurrentParty = selectedOrders.some(
      (order) => values.partyName.trim() && order.vceName.trim().toLowerCase() !== values.partyName.trim().toLowerCase(),
    );
    if (selectedPartyNames.size > 1 || isDifferentFromCurrentParty) {
      toast.error("Cannot copy purchase orders from different parties.");
      return;
    }

    const order = selectedOrders[0];
    const selectedCurrencies = new Set(selectedOrders.map((selectedOrder) => selectedOrder.currency.trim().toUpperCase()));
    if (selectedCurrencies.size > 1) {
      toast.error("Select purchase orders with the same currency.");
      return;
    }

    const workflowQuery = new URL(window.location.href);
    workflowQuery.searchParams.set("workflowPurchaseOrderId", order.id);
    workflowQuery.searchParams.set("workflowPurchaseOrderNo", order.transNo);
    if (order.purchaseRequestId) workflowQuery.searchParams.set("workflowPurchaseRequestId", order.purchaseRequestId);
    if (order.prNo) workflowQuery.searchParams.set("workflowPurchaseRequestNo", order.prNo);
    router.replace(`${workflowQuery.pathname}${workflowQuery.search}`, { scroll: false });

    let expenseAccounts;
    let payableOptions;
    let inventoryAccountFor;
    try {
      const [expenseResult, payableResult, itemRecords, itemCategories] = await Promise.all([
        postingAccountOptionsQuery.data ?? postingAccountOptionsQuery.refetch({ throwOnError: true }).then((result) => result.data),
        payableAccountOptionsQuery.data ?? payableAccountOptionsQuery.refetch({ throwOnError: true }).then((result) => result.data),
        fetchItems(),
        fetchItemCategoryOptions(),
      ]);
      expenseAccounts = expenseResult ?? [];
      payableOptions = payableResult;
      inventoryAccountFor = createPurchaseOrderItemInventoryAccountResolver(itemRecords, itemCategories);
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Could not load payable or item inventory accounts. Try copying the purchase order again."));
      return;
    }
    const party = partyRecords.find((record) => record.id === order.partyId || record.partyCodeNo === order.vceCode);
    const orderTermIdentifier = (order.termId || "").trim();
    const orderTermName = (order.termsOfPayment || "").trim();
    const partyTermIdentifier = (party?.termId || "").trim();
    const partyTermName = (party?.termName || "").trim();

    const term =
      (orderTermIdentifier ? termRecords.find((record) => record.id === orderTermIdentifier || record.name.trim().toLowerCase() === orderTermIdentifier.toLowerCase()) : undefined) ??
      (orderTermName ? termRecords.find((record) => record.name.trim().toLowerCase() === orderTermName.toLowerCase() || record.id === orderTermName) : undefined) ??
      (partyTermIdentifier ? termRecords.find((record) => record.id === partyTermIdentifier || record.name.trim().toLowerCase() === partyTermIdentifier.toLowerCase()) : undefined) ??
      (partyTermName ? termRecords.find((record) => record.name.trim().toLowerCase() === partyTermName.toLowerCase()) : undefined) ??
      (termRecords.find((record) => record.name.trim().toLowerCase() === "cod" || record.name.trim().toLowerCase().includes("cash") || record.period === 0) ?? termRecords[0]);

    const resolvedTermId = term?.id || orderTermIdentifier || partyTermIdentifier || (termRecords[0]?.id ?? "");
    const resolvedTermName = term?.name || orderTermName || partyTermName || (termRecords[0]?.name ?? "");
    const payableAccounts = [
      ...(payableOptions?.accountOptions.defaultPayableAccount ?? []),
      ...(payableOptions?.accountOptions.employeePayableAccount ?? []),
    ];
    const payableAccount = party?.defaultPayableAccount ? findModuleChartAccount(party.defaultPayableAccount, payableAccounts) : undefined;
    const copiedExpenseLines = selectedOrders.flatMap((selectedOrder) => {
      const lines = createAccountsPayableVoucherPurchaseOrderLines(
        selectedOrder,
        expenseAccounts,
        taxAccountingContext.taxCodes,
        inventoryAccountFor,
      );
      const orderPayable = getPurchaseOrderTotals(selectedOrder).netAmount;
      const consumedAmount = usedByOtherPurchaseOrderAmounts.get(normalizePurchaseOrderReference(selectedOrder.transNo)) ?? 0;
      const remainingAmount = Math.max(0, Math.round((orderPayable - consumedAmount) * 100) / 100);
      return scaleExpenseLinesToPayable(lines, remainingAmount);
    }).map((line, index) => ({ ...line, lineNumber: index + 1 }));

    hasEditedCurrencyRef.current = true;
    setValues((current) => {
      const nextValues: AccountsPayableVoucherFormValues = {
        ...current,
        address: order.address || party?.address?.addressLine1 || current.address,
        contactNo: order.contactNo || party?.contactNo || current.contactNo,
        contactPerson: order.contactPerson || party?.contactPerson || current.contactPerson,
        creditAccountCode: payableAccount?.accountNumber || current.creditAccountCode,
        creditAccountId: payableAccount?.id || current.creditAccountId,
        creditAccountTitle: payableAccount?.accountName || current.creditAccountTitle,
        currency: order.currency || current.currency,
        exchangeRate: order.exchangeRate || current.exchangeRate,
        expenseLines: copiedExpenseLines.length > 0 ? copiedExpenseLines : current.expenseLines,
        partyCode: order.vceCode || current.partyCode,
        partyId: party?.id || order.partyId,
        partyName: order.vceName || current.partyName,
        projectCode: order.projectCode || current.projectCode,
        projectName: order.projectName || current.projectName,
        responsibilityCenter: copiedExpenseLines[0]?.responsibilityCenter || current.responsibilityCenter,
        responsibilityCenterId: copiedExpenseLines[0]?.responsibilityCenterId || current.responsibilityCenterId,
        referenceNo: order.prNo || order.transNo,
        purchaseOrderId: order.id,
        remarks: order.remarks || current.remarks,
        termId: resolvedTermId,
        dueDate: calculateAccountsPayableVoucherDueDate(
          current.supplierInvoiceDate || current.documentDate,
          term
            ? {
                datemode: term.dateMode === "MONTH" ? "Month" : term.dateMode === "YEAR" ? "Year" : "Day",
                period: String(term.period),
              }
            : null,
        ),
        terms: resolvedTermName,
      };

      return syncAccountsPayableVoucherWithGeneratedAccountingEntries(nextValues, taxAccountingContext);
    });
    setErrors({});
    if (copiedExpenseLines.some((line) => !line.expenseAccountCode)) {
      toast("Purchase order copied. Select an expense type for rows without a matching account.");
    } else {
      toast.success(`${selectedOrders.length} purchase order${selectedOrders.length === 1 ? "" : "s"} copied to the APV.`);
    }
  }

  useEffect(() => {
    if (
      mode !== AccountsPayableVoucherAddMode ||
      isReadonly ||
      !sourcePurchaseOrderId ||
      isPurchaseOrdersFetching ||
      isAccountsPayableVoucherRecordsLoading ||
      autoCopiedPurchaseOrderIdRef.current === sourcePurchaseOrderId ||
      !purchaseOrders.some((order) => order.id === sourcePurchaseOrderId)
    ) {
      return;
    }

    const sourcePurchaseOrder = purchaseOrders.find((order) => order.id === sourcePurchaseOrderId);
    if (!sourcePurchaseOrder) return;

    const sourceReferenceNumbers = new Set(
      [sourcePurchaseOrder.id, sourcePurchaseOrder.transNo].map((reference) => reference.trim().toLowerCase()),
    );
    const existingVoucher = records.find((voucher) => {
      if (voucher.status === AccountsPayableVoucherStatuses.Cancelled) return false;

      const referencedNumbers = [
        ...voucher.referenceNo.split(/[;,]/),
        ...(voucher.expenseLines ?? []).map((line) => line.referenceNo ?? ""),
      ].map((reference) => reference.trim().toLowerCase());

      return referencedNumbers.some((reference) => sourceReferenceNumbers.has(reference));
    });

    const sourceCandidate = purchaseOrderCopyRecords.find((candidate) => candidate.id === sourcePurchaseOrder.id);
    if (existingVoucher && Number(sourceCandidate?.amount ?? 0) <= 0) {
      autoCopiedPurchaseOrderIdRef.current = sourcePurchaseOrderId;
      const workflowQuery = new URLSearchParams(searchParams.toString());
      workflowQuery.set("workflowPurchaseOrderId", sourcePurchaseOrder.id);
      workflowQuery.set("workflowPurchaseOrderNo", sourcePurchaseOrder.transNo);
      if (sourcePurchaseOrder.purchaseRequestId) {
        workflowQuery.set("workflowPurchaseRequestId", sourcePurchaseOrder.purchaseRequestId);
      }
      if (sourcePurchaseOrder.prNo) workflowQuery.set("workflowPurchaseRequestNo", sourcePurchaseOrder.prNo);
      router.replace(`${AccountsPayableVoucherHref}/view/${existingVoucher.id}?${workflowQuery.toString()}`, { scroll: false });
      return;
    }

    autoCopiedPurchaseOrderIdRef.current = sourcePurchaseOrderId;
    void copyFromPurchaseOrder([sourcePurchaseOrderId]);
  }, [
    copyFromPurchaseOrder,
    isAccountsPayableVoucherRecordsLoading,
    isPurchaseOrdersFetching,
    isReadonly,
    mode,
    purchaseOrders,
    purchaseOrderCopyRecords,
    records,
    router,
    searchParams,
    sourcePurchaseOrderId,
  ]);

  // Expense lines collected in the AI assistant (Account / Allocation, Particulars, Gross Amount), applied once per request.
  useEffect(() => {
    if (
      mode !== AccountsPayableVoucherAddMode ||
      isReadonly ||
      sourcePurchaseOrderId ||
      searchParams.get("assistant") !== "1" ||
      appliedAssistantRequestIdRef.current === assistantRequestId ||
      taxCodesQuery.isLoading ||
      postingAccountOptionsQuery.isLoading
    ) {
      return;
    }

    appliedAssistantRequestIdRef.current = assistantRequestId;
    const prefill = TakeAiAssistantTransactionPrefill("APV");
    if (prefill?.partyCode || prefill?.projectName) {
      setAssistantHeaderPrefill({
        partyCode: prefill.partyCode ?? "",
        partyName: prefill.partyName ?? "",
        projectCode: prefill.projectCode ?? "",
        projectName: prefill.projectName ?? "",
      });
    }
    const expenseLines = createAccountsPayableVoucherAssistantExpenseLines(prefill?.expenseLines ?? []);
    if (expenseLines.length === 0) return;

    setValues((current) => syncAccountsPayableVoucherWithGeneratedAccountingEntries({ ...current, expenseLines }, taxAccountingContext));
    setErrors({});
  }, [
    assistantRequestId,
    isReadonly,
    mode,
    postingAccountOptionsQuery.isLoading,
    searchParams,
    sourcePurchaseOrderId,
    taxAccountingContext,
    taxCodesQuery.isLoading,
  ]);

  function copyFromJournalVouchers(selectedRecords: JournalVoucherCopyFromCandidate[]) {
    if (selectedRecords.length === 0) {
      toast.error("No journal voucher was selected.");
      return;
    }

    const firstRecord = selectedRecords[0];
    const copiedExpenseLines = selectedRecords.map((record, index) =>
      createAccountsPayableVoucherExpenseLine(index + 1, {
        amount: record.availableAmount,
        expenseAccountCode: record.accountCode,
        expenseType: record.accountTitle,
        netAmount: record.availableAmount,
        particulars: record.particulars ?? "",
        partyCode: record.partyCode ?? "",
        partyName: record.partyName ?? "",
        referenceNo: record.id,
        responsibilityCenter: record.responsibilityCenter ?? "",
        totalAmountDue: record.availableAmount,
      }),
    );

    hasEditedCurrencyRef.current = true;
    setValues((current) =>
      syncAccountsPayableVoucherWithGeneratedAccountingEntries(
        {
          ...current,
          currency: firstRecord.currency || current.currency,
          exchangeRate: firstRecord.exchangeRate || current.exchangeRate,
          expenseLines: copiedExpenseLines,
          partyCode: firstRecord.partyCode || current.partyCode,
          partyName: firstRecord.partyName || current.partyName,
          referenceNo: selectedRecords.map((record) => record.id).join(", "),
          remarks: firstRecord.particulars || current.remarks,
        },
        taxAccountingContext,
      ),
    );
    setErrors({});
    toast.success("Journal Voucher details copied to the APV.");
  }

  function updateExpenseLine(lineId: string, field: AccountsPayableVoucherExpenseLineField, value: string | number) {
    if (isExpenseDetailsReadonly) {
      return;
    }

    setValues((current) =>
      syncAccountsPayableVoucherWithGeneratedAccountingEntries(
        {
          ...current,
          expenseLines: current.expenseLines.map((line) => (line.id === lineId ? normalizeExpenseLineUpdate(line, field, value) : line)),
        },
        taxAccountingContext,
      ),
    );
    clearExpenseLineError(lineId, field);
  }

  function addExpenseLines(count = 1) {
    if (isExpenseDetailsReadonly) {
      return;
    }

    setValues((current) => {
      const partyTaxDefaults = getHeaderPartyPurchaseTaxDefaults(current, partyRecords, taxAccountingContext.taxCodes);

      return syncAccountsPayableVoucherWithGeneratedAccountingEntries(
        {
          ...current,
          expenseLines: [
            ...current.expenseLines,
            ...Array.from({ length: count }, (_, index) =>
              createAccountsPayableVoucherExpenseLine(
                current.expenseLines.length + index + 1,
                createInheritedExpenseLineDefaults(current, current.expenseLines, partyTaxDefaults),
              ),
            ),
          ],
        },
        taxAccountingContext,
      );
    });
    setErrors((current) => ({ ...current, expenseLines: undefined }));
  }

  function importExpenseLines(lines: AccountsPayableVoucherExpenseLine[]) {
    if (isExpenseDetailsReadonly || lines.length === 0) return;
    setValues((current) => {
      const existing = current.expenseLines.filter((line) => line.expenseType || line.amount || line.particulars || line.referenceNo);
      return syncAccountsPayableVoucherWithGeneratedAccountingEntries(
        {
          ...current,
          expenseLines: renumberAccountsPayableVoucherExpenseLines([...existing, ...lines]),
        },
        taxAccountingContext,
      );
    });
    setErrors((current) => ({ ...current, expenseLines: undefined }));
  }

  function removeExpenseLine(lineId: string) {
    if (isExpenseDetailsReadonly) {
      return;
    }

    setValues((current) => {
      const nextLines = current.expenseLines.filter((line) => line.id !== lineId);

      return syncAccountsPayableVoucherWithGeneratedAccountingEntries(
        {
          ...current,
          expenseLines: renumberAccountsPayableVoucherExpenseLines(
            nextLines.length > 0 ? nextLines : [createAccountsPayableVoucherExpenseLine(1, { particulars: current.remarks })],
          ),
        },
        taxAccountingContext,
      );
    });
    setErrors((current) => ({ ...current, expenseLines: undefined }));
  }

  function insertExpenseLine(lineId: string, position: "above" | "below") {
    if (isExpenseDetailsReadonly) {
      return;
    }

    setValues((current) => {
      const rowIndex = current.expenseLines.findIndex((line) => line.id === lineId);
      const partyTaxDefaults = getHeaderPartyPurchaseTaxDefaults(current, partyRecords, taxAccountingContext.taxCodes);
      const insertIndex = rowIndex === -1 ? current.expenseLines.length : rowIndex + (position === "below" ? 1 : 0);
      const nextLines = [...current.expenseLines];

      nextLines.splice(
        insertIndex,
        0,
        createAccountsPayableVoucherExpenseLine(
          insertIndex + 1,
          createInheritedExpenseLineDefaults(current, current.expenseLines, partyTaxDefaults),
        ),
      );

      return syncAccountsPayableVoucherWithGeneratedAccountingEntries(
        {
          ...current,
          expenseLines: renumberAccountsPayableVoucherExpenseLines(nextLines),
        },
        taxAccountingContext,
      );
    });
    setErrors((current) => ({ ...current, expenseLines: undefined }));
  }

  function duplicateExpenseLine(lineId: string) {
    if (isExpenseDetailsReadonly) {
      return;
    }

    setValues((current) => {
      const rowIndex = current.expenseLines.findIndex((line) => line.id === lineId);
      const sourceLine = current.expenseLines[rowIndex];

      if (!sourceLine) {
        return current;
      }

      const nextLines = [...current.expenseLines];

      nextLines.splice(rowIndex + 1, 0, {
        ...sourceLine,
        id: `apv-expense-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      });

      return syncAccountsPayableVoucherWithGeneratedAccountingEntries(
        {
          ...current,
          expenseLines: renumberAccountsPayableVoucherExpenseLines(nextLines),
        },
        taxAccountingContext,
      );
    });
    setErrors((current) => ({ ...current, expenseLines: undefined }));
  }

  function moveExpenseLine(fromLineId: string, toLineId: string) {
    if (isExpenseDetailsReadonly || fromLineId === toLineId) {
      return;
    }

    setValues((current) => {
      const fromIndex = current.expenseLines.findIndex((line) => line.id === fromLineId);
      const toIndex = current.expenseLines.findIndex((line) => line.id === toLineId);

      if (fromIndex === -1 || toIndex === -1) {
        return current;
      }

      const nextLines = [...current.expenseLines];
      const [movedLine] = nextLines.splice(fromIndex, 1);

      nextLines.splice(toIndex, 0, movedLine);

      return syncAccountsPayableVoucherWithGeneratedAccountingEntries(
        {
          ...current,
          expenseLines: renumberAccountsPayableVoucherExpenseLines(nextLines),
        },
        taxAccountingContext,
      );
    });
  }

  function clearExpenseLines(action: ModuleDataEntryClearAction) {
    if (isExpenseDetailsReadonly) {
      return;
    }

    setValues((current) => {
      const nextLines = action === "all" ? [] : current.expenseLines.filter((line) => !shouldClearExpenseLine(line, action));

      return syncAccountsPayableVoucherWithGeneratedAccountingEntries(
        {
          ...current,
          expenseLines: renumberAccountsPayableVoucherExpenseLines(
            nextLines.length > 0 ? nextLines : [createAccountsPayableVoucherExpenseLine(1, { particulars: current.remarks })],
          ),
        },
        taxAccountingContext,
      );
    });
    setErrors((current) => ({ ...current, expenseLines: undefined }));
  }

  function updateAccountingEntry(entryId: string, field: AccountsPayableVoucherAccountingEntryField, value: string | number) {
    if (isAccountingEntriesReadonly) {
      return;
    }

    setValues((current) => {
      const nextEntries = current.accountingEntries.map((entry) =>
        entry.id === entryId ? normalizeAccountingEntryUpdate(entry, field, value) : entry,
      );

      return {
        ...current,
        accountingEntries: shouldRefreshManualGeneratedTaxEntries(field)
          ? removeManualGeneratedTaxEntriesForSource(nextEntries, entryId)
          : nextEntries,
      };
    });
    clearAccountingEntryError(entryId, field);
  }

  function addAccountingEntries(count = 1) {
    if (isAccountingEntriesReadonly) {
      return;
    }

    setValues((current) => {
      const partyTaxDefaults = getHeaderPartyPurchaseTaxDefaults(current, partyRecords, taxAccountingContext.taxCodes);

      return {
        ...current,
        accountingEntries: [
          ...current.accountingEntries,
          ...Array.from({ length: count }, (_, index) =>
            createAccountsPayableVoucherAccountingEntry(
              current.accountingEntries.length + index + 1,
              createInheritedAccountingEntryDefaults(current, current.accountingEntries, partyTaxDefaults),
            ),
          ),
        ],
      };
    });
    setErrors((current) => ({
      ...current,
      accountingEntries: undefined,
      balance: undefined,
    }));
  }

  function removeAccountingEntry(entryId: string) {
    if (isAccountingEntriesReadonly) {
      return;
    }

    setValues((current) => {
      const nextEntries = current.accountingEntries.filter((entry) => entry.id !== entryId);

      return {
        ...current,
        accountingEntries: renumberAccountsPayableVoucherAccountingEntries(
          nextEntries.length > 0 ? nextEntries : [createAccountsPayableVoucherAccountingEntry(1)],
        ),
      };
    });
    setErrors((current) => ({
      ...current,
      accountingEntries: undefined,
      balance: undefined,
    }));
  }

  function insertAccountingEntry(entryId: string, position: "above" | "below") {
    if (isAccountingEntriesReadonly) {
      return;
    }

    setValues((current) => {
      const rowIndex = current.accountingEntries.findIndex((entry) => entry.id === entryId);
      const partyTaxDefaults = getHeaderPartyPurchaseTaxDefaults(current, partyRecords, taxAccountingContext.taxCodes);
      const insertIndex = rowIndex === -1 ? current.accountingEntries.length : rowIndex + (position === "below" ? 1 : 0);
      const nextEntries = [...current.accountingEntries];

      nextEntries.splice(
        insertIndex,
        0,
        createAccountsPayableVoucherAccountingEntry(
          insertIndex + 1,
          createInheritedAccountingEntryDefaults(current, current.accountingEntries, partyTaxDefaults),
        ),
      );

      return {
        ...current,
        accountingEntries: renumberAccountsPayableVoucherAccountingEntries(nextEntries),
      };
    });
    setErrors((current) => ({
      ...current,
      accountingEntries: undefined,
      balance: undefined,
    }));
  }

  function duplicateAccountingEntry(entryId: string) {
    if (isAccountingEntriesReadonly) {
      return;
    }

    setValues((current) => {
      const rowIndex = current.accountingEntries.findIndex((entry) => entry.id === entryId);
      const sourceEntry = current.accountingEntries[rowIndex];

      if (!sourceEntry) {
        return current;
      }

      const nextEntries = [...current.accountingEntries];

      nextEntries.splice(rowIndex + 1, 0, {
        ...sourceEntry,
        id: `apv-entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      });

      return {
        ...current,
        accountingEntries: renumberAccountsPayableVoucherAccountingEntries(nextEntries),
      };
    });
    setErrors((current) => ({
      ...current,
      accountingEntries: undefined,
      balance: undefined,
    }));
  }

  function moveAccountingEntry(fromEntryId: string, toEntryId: string) {
    if (isAccountingEntriesReadonly || fromEntryId === toEntryId) {
      return;
    }

    setValues((current) => {
      const fromIndex = current.accountingEntries.findIndex((entry) => entry.id === fromEntryId);
      const toIndex = current.accountingEntries.findIndex((entry) => entry.id === toEntryId);

      if (fromIndex === -1 || toIndex === -1) {
        return current;
      }

      const nextEntries = [...current.accountingEntries];
      const [movedEntry] = nextEntries.splice(fromIndex, 1);

      nextEntries.splice(toIndex, 0, movedEntry);

      return {
        ...current,
        accountingEntries: renumberAccountsPayableVoucherAccountingEntries(nextEntries),
      };
    });
  }

  function clearAccountingEntries(action: ModuleDataEntryClearAction) {
    if (isAccountingEntriesReadonly) {
      return;
    }

    setValues((current) => {
      const nextEntries = action === "all" ? [] : current.accountingEntries.filter((entry) => !shouldClearAccountingEntry(entry, action));

      return {
        ...current,
        accountingEntries: renumberAccountsPayableVoucherAccountingEntries(
          nextEntries.length > 0 ? nextEntries : [createAccountsPayableVoucherAccountingEntry(1)],
        ),
      };
    });
    setErrors((current) => ({
      ...current,
      accountingEntries: undefined,
      balance: undefined,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isReadonly) {
      return;
    }

    const submitValues = syncAccountsPayableVoucherWithGeneratedAccountingEntries(values, taxAccountingContext);
    const nextErrors = validateAccountsPayableVoucherForm(submitValues);

    if (Object.keys(nextErrors).length > 0) {
      setValues(submitValues);
      setErrors(nextErrors);
      toast.error("Please fix the highlighted accounts payable voucher fields before saving.");
      return;
    }

    setValues(submitValues);
    setPendingSaveValues(submitValues);
  }

  async function handleConfirmSaveVoucher() {
    if (!pendingSaveValues) {
      return;
    }

    try {
      let savedRecord: AccountsPayableVoucherRecord;
      if (mode === AccountsPayableVoucherEditMode && existingRecord) {
        savedRecord = await updateRecord(updateAccountsPayableVoucherFromForm(existingRecord, pendingSaveValues));
      } else if (mode === AccountsPayableVoucherEditMode) {
        toast.error("Could not find the accounts payable voucher to update.");
        return;
      } else {
        savedRecord = await addRecord(pendingSaveValues);
      }

      setPendingSaveValues(null);
      router.push(`${AccountsPayableVoucherHref}/view/${savedRecord.id}`);
    } catch {
      return;
    }
  }

  /** Validate-only check that runs before a workflow "save first?" confirmation opens. */
  function validateForWorkflow() {
    const submitValues = syncAccountsPayableVoucherWithGeneratedAccountingEntries(values, taxAccountingContext);
    const nextErrors = validateAccountsPayableVoucherForm(submitValues);
    if (Object.keys(nextErrors).length === 0) return true;
    setValues(submitValues);
    setErrors(nextErrors);
    toast.error("Please fix the highlighted accounts payable voucher fields before continuing.");
    return false;
  }

  async function saveForWorkflow(): Promise<{ id: string; status: string; transactionNo: string } | undefined> {
    if (isReadonly) {
      return existingRecord ? { id: existingRecord.id, status: existingRecord.status, transactionNo: existingRecord.transactionNo } : undefined;
    }

    const submitValues = syncAccountsPayableVoucherWithGeneratedAccountingEntries(values, taxAccountingContext);
    const nextErrors = validateAccountsPayableVoucherForm(submitValues);
    if (Object.keys(nextErrors).length > 0) {
      setValues(submitValues);
      setErrors(nextErrors);
      toast.error("Please fix the highlighted accounts payable voucher fields before continuing.");
      return undefined;
    }

    try {
      const savedRecord =
        mode === AccountsPayableVoucherEditMode && existingRecord
          ? await updateRecord(updateAccountsPayableVoucherFromForm(existingRecord, submitValues))
          : mode === AccountsPayableVoucherEditMode
            ? undefined
            : await addRecord(submitValues);
      if (!savedRecord) {
        toast.error("Could not find the accounts payable voucher to update.");
        return undefined;
      }

      setValues({ ...submitValues, transactionNo: savedRecord.transactionNo });
      setPendingSaveValues(null);
      return { id: savedRecord.id, status: savedRecord.status, transactionNo: savedRecord.transactionNo };
    } catch {
      return undefined;
    }
  }

  function handleCancelSaveVoucher() {
    setPendingSaveValues(null);
  }

  async function handleConfirmCancelVoucher() {
    if (!existingRecord) {
      toast.error("Could not find the accounts payable voucher to cancel.");
      return;
    }

    try {
      await updateStatus(existingRecord.id, AccountsPayableVoucherStatuses.Cancelled);
    } catch {
      return;
    }

    setIsCancelDialogOpen(false);
    router.push(AccountsPayableVoucherHref);
  }

  function clearExpenseLineError(lineId: string, field: AccountsPayableVoucherExpenseLineField) {
    setErrors((current) => ({
      ...current,
      expenseLines: undefined,
      expenseLineErrors: {
        ...current.expenseLineErrors,
        [lineId]: {
          ...current.expenseLineErrors?.[lineId],
          [field]: undefined,
        },
      },
    }));
  }

  function clearAccountingEntryError(entryId: string, field: AccountsPayableVoucherAccountingEntryField) {
    const fieldsToClear: AccountsPayableVoucherAccountingEntryField[] =
      field === "debit" || field === "credit" ? ["debit", "credit"] : [field];

    setErrors((current) => ({
      ...current,
      accountingEntries: undefined,
      balance: undefined,
      accountingEntryErrors: {
        ...current.accountingEntryErrors,
        [entryId]: fieldsToClear.reduce(
          (entryErrors, currentField) => ({
            ...entryErrors,
            [currentField]: undefined,
          }),
          { ...current.accountingEntryErrors?.[entryId] },
        ),
      },
    }));
  }

  const { order: workflowPurchaseOrder, request: workflowPurchaseRequest } = findVoucherSourceDocuments({
    headerReferenceNo: existingRecord?.referenceNo ?? values.referenceNo,
    lineReferenceNos: (existingRecord?.expenseLines ?? values.expenseLines).map((line) => line.referenceNo ?? ""),
    orderIds: [sourcePurchaseOrderId, values.purchaseOrderId, workflowPurchaseOrderId],
    orders: purchaseOrders,
    requests: purchaseRequests,
  });

  return {
    accountingTotals,
    addAccountingEntries,
    addExpenseLines,
    importExpenseLines,
    clearAccountingEntries,
    clearExpenseLines,
    copyFromPurchaseOrder,
    duplicateAccountingEntry,
    duplicateExpenseLine,
    errors,
    existingRecord,
    expenseTotal: expenseTotals.totalAmountDue,
    expenseTotals,
    handleCancelSaveVoucher,
    handleConfirmSaveVoucher,
    handleConfirmCancelVoucher,
    handleInputChange,
    handleSubmit,
    saveForWorkflow,
    validateForWorkflow,
    hasAccountingEntryItems,
    hasExpenseDetailItems,
    insertAccountingEntry,
    insertExpenseLine,
    isAccountingEntriesReadonly,
    isCancelDialogOpen,
    isExchangeRateLoading,
    isExpenseDetailsReadonly,
    isExpenseLineAccountLocked,
    isMutating,
    isRecordLoading: recordQuery.isLoading,
    isReadonly,
    isSaveDialogOpen: pendingSaveValues !== null,
    mode,
    moveAccountingEntry,
    moveExpenseLine,
    needsRecord: mode === AccountsPayableVoucherEditMode || mode === AccountsPayableVoucherViewMode,
    sourcePurchaseOrderId,
    isCopyFromApplied,
    isCopyFromLoading: isPurchaseOrdersFetching || isPurchaseRequestsLoading || isPurchaseRequestsRefreshing,
    refreshCopyFromRecords,
    assistantHeaderPrefill,
    clearAssistantHeaderPrefill: () => setAssistantHeaderPrefill(null),
    workflowPurchaseOrderId: workflowPurchaseOrder?.id || sourcePurchaseOrderId || workflowPurchaseOrderId,
    workflowPurchaseOrderNo:
      workflowPurchaseOrder?.transNo ||
      workflowPurchaseOrderNo ||
      // The header reference can be the Purchase Request number, which belongs to the PR step.
      (existingRecord?.referenceNo ?? values.referenceNo)
        .split(/[;,]/)
        .map((reference) => reference.trim())
        .find((reference) => reference && !/^PR/i.test(reference)) ||
      "",
    workflowPurchaseRequestId: workflowPurchaseRequest?.id || workflowPurchaseOrder?.purchaseRequestId || workflowPurchaseRequestId,
    workflowPurchaseRequestNo: workflowPurchaseOrder?.prNo || workflowPurchaseRequest?.transNo || workflowPurchaseRequestNo,
    workflowDvId,
    workflowDvNo,
    purchaseOrderCopyRecords: copyFromRecords,
    removeAccountingEntry,
    removeExpenseLine,
    setIsCancelDialogOpen,
    updateAccountingEntry,
    updateCurrency,
    updateExpenseLine,
    updateHeaderField,
    applyOcrValues,
    baseCurrencyCode,
    currencyOptions,
    values: displayValues,
  };
}

function findJournalVoucherCopyFromCandidates(candidates: JournalVoucherCopyFromCandidate[], recordIds: string[]) {
  const selectedIds = new Set(recordIds);

  return candidates.filter((candidate) => selectedIds.has(candidate.id));
}

function normalizePurchaseOrderReference(reference: string) {
  return reference.replace(/^PO\s*:/i, "").trim().toLowerCase();
}

function scaleExpenseLinesToPayable(
  lines: AccountsPayableVoucherFormValues["expenseLines"],
  targetPayable: number,
): AccountsPayableVoucherFormValues["expenseLines"] {
  const currentPayable = lines.reduce((sum, line) => sum + Number(line.totalAmountDue || 0), 0);
  if (lines.length === 0 || currentPayable <= 0 || targetPayable <= 0 || targetPayable >= currentPayable - 0.005) return lines;

  const ratio = targetPayable / currentPayable;
  const scaledLines = lines.map((line) =>
    syncAccountsPayableVoucherExpenseTaxAmounts({
      ...line,
      amount: Math.round(Number(line.amount || 0) * ratio * 100) / 100,
    }),
  );

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const scaledPayable = scaledLines.reduce((sum, line) => sum + Number(line.totalAmountDue || 0), 0);
    const difference = Math.round((targetPayable - scaledPayable) * 100) / 100;
    if (Math.abs(difference) < 0.005) break;

    const lastIndex = scaledLines.length - 1;
    const lastLine = scaledLines[lastIndex];
    const vatMultiplier = 1 + Number(lastLine.vatPercent || 0) / 100;
    const payableMultiplier = Math.max(0.000001, 1 - Number(lastLine.atcPercent || 0) / (100 * vatMultiplier));
    scaledLines[lastIndex] = syncAccountsPayableVoucherExpenseTaxAmounts({
      ...lastLine,
      amount: Math.max(0, Math.round((Number(lastLine.amount || 0) + difference / payableMultiplier) * 100) / 100),
    });
  }

  return scaledLines;
}
