"use client";

import {
  AccountsPayableVoucherBaseCurrencyCode,
  AccountsPayableVoucherHref,
  AccountsPayableVoucherPurchaseTransactionType,
  canEditAccountsPayableVoucherStatus,
} from "@/app/src/constants/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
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
  updateAccountsPayableVoucherFromForm,
} from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import { createAccountsPayableVoucherPurchaseOrderLines } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherPurchaseOrderData";
import {
  buildJournalVoucherCopyFromRecords,
} from "@/app/src/data/modules/general-journal/journal-voucher/JournalVoucherCopyFromData";
import { getPurchaseOrderTotals } from "@/app/src/data/modules/purchasing/purchase-order/PurchaseOrderData";
import { findModuleChartAccount } from "@/app/src/data/shared/accounts/ModuleChartAccountsData";
import {
  createCurrencyCatalogFromReferencesAndRates,
  resolveFetchedExchangeRate,
} from "@/app/src/data/shared/currency/CurrencyOptionsData";
import { useAuthProfileQuery } from "@/app/src/hooks/auth/useAuthProfileQuery";
import {
  useAccountsPayableVoucherExpenseTypeOptions,
  useAccountsPayableVoucherNumberSuggestion,
  useAccountsPayableVoucherPartyOptions,
  useAccountsPayableVoucherPayableAccountOptions,
  useAccountsPayableVoucherPostingAccountOptions,
  useAccountsPayableVoucherRecord,
  useAccountsPayableVoucherStore,
  useAccountsPayableVoucherTermOptions,
} from "@/app/src/hooks/modules/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucher";
import { usePurchaseOrderStore } from "@/app/src/hooks/modules/purchasing/purchase-order/usePurchaseOrder";
import { useMultiCurrencySetupRates } from "@/app/src/hooks/modules/system-administration/multi-currency-setup/useMultiCurrencySetupRates";
import { useOnboardingReferenceData } from "@/app/src/hooks/onboarding/useOnboardingReferenceData";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import { useTaxDefinitionOptions } from "@/app/src/hooks/shared/tax/useTaxDefinitionOptions";
import { useTaxes } from "@/app/src/hooks/shared/tax/useTaxOptions";
import { FetchMultiCurrencyRates } from "@/app/src/services/modules/system-administration/multi-currency-setup/MultiCurrencySetupService";
import {
  fetchJournalVoucherCopyFromCandidates,
  type JournalVoucherCopyFromCandidate,
} from "@/app/src/services/modules/general-journal/journal-voucher/JournalVoucherService";
import { JournalVoucherQueryKeys } from "@/app/src/services/modules/general-journal/journal-voucher/JournalVoucherQueryKeys";
import type {
  AccountsPayableVoucherAccountingEntryField,
  AccountsPayableVoucherExpenseLineField,
  AccountsPayableVoucherFormErrors,
  AccountsPayableVoucherFormValues,
} from "@/app/src/types/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { ModuleDataEntryClearAction } from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";
import type { AppCopyFromRecord } from "@/app/src/types/shared/transaction-setup/AppCopyFromTypes";
import { validateAccountsPayableVoucherForm } from "@/app/src/validations/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherValidation";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";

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
} from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherFormStateData";

export function useAccountsPayableVoucherFormPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams<{ recordId?: string }>();
  const recordId = params.recordId;
  const accessToken = useAppStore((state) => state.accessToken);
  const authProfileQuery = useAuthProfileQuery({ accessToken });
  const { addRecord, isMutating, records, updateRecord, updateStatus } = useAccountsPayableVoucherStore();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const { orders: purchaseOrders } = usePurchaseOrderStore();
  const partyOptionsQuery = useAccountsPayableVoucherPartyOptions();
  const termOptionsQuery = useAccountsPayableVoucherTermOptions();
  const expenseTypeOptionsQuery = useAccountsPayableVoucherExpenseTypeOptions();
  const payableAccountOptionsQuery = useAccountsPayableVoucherPayableAccountOptions();
  const postingAccountOptionsQuery = useAccountsPayableVoucherPostingAccountOptions();
  const taxDefinitionOptions = useTaxDefinitionOptions({
    transactionScope: "PURCHASE",
  });
  const taxCodesQuery = useTaxes(PurchaseTaxCodeQuery);
  const partyRecords = useMemo(() => partyOptionsQuery.data ?? [], [partyOptionsQuery.data]);
  const termRecords = useMemo(() => termOptionsQuery.data ?? [], [termOptionsQuery.data]);
  const postingAccounts = useMemo(() => (postingAccountOptionsQuery.data ?? []) as unknown as import("@/app/src/data/shared/accounts/ModuleChartAccountsData").ModuleChartAccount[], [postingAccountOptionsQuery.data]);
  const expenseTypeAccounts = useMemo(() => (expenseTypeOptionsQuery.data ?? []) as unknown as import("@/app/src/data/shared/accounts/ModuleChartAccountsData").ModuleChartAccount[], [expenseTypeOptionsQuery.data]);
  const taxAccountingContext = useMemo(
    () => ({
      accountOptions: [
        ...taxDefinitionOptions.accountOptions,
        ...postingAccounts,
        ...expenseTypeAccounts,
      ],
      defaultAccountIds: taxDefinitionOptions.defaultAccountIds,
      taxCodes: taxCodesQuery.data ?? [],
    }),
    [expenseTypeAccounts, postingAccounts, taxCodesQuery.data, taxDefinitionOptions.accountOptions, taxDefinitionOptions.defaultAccountIds],
  );
  const mode = getActionMode(pathname);
  const activeCompanyId = authProfileQuery.data?.activeCompanyId ?? null;
  const baseCurrencyCode =
    authProfileQuery.data?.companies
      ?.find((company) => company.companyId === activeCompanyId)
      ?.baseCurrencyCode?.trim()
      .toUpperCase() ?? AccountsPayableVoucherBaseCurrencyCode;
  const recordQuery = useAccountsPayableVoucherRecord(recordId);
  const numberSuggestionQuery = useAccountsPayableVoucherNumberSuggestion(mode === AccountsPayableVoucherAddMode);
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
  const [values, setValues] = useState<AccountsPayableVoucherFormValues>(() =>
    createAccountsPayableVoucherFormValues(existingRecord, baseCurrencyCode),
  );
  const [errors, setErrors] = useState<AccountsPayableVoucherFormErrors>({});
  const [isCancelDialogOpen, setIsCancelDialogOpen] = useState(false);
  const [pendingSaveValues, setPendingSaveValues] = useState<AccountsPayableVoucherFormValues | null>(null);
  const [isExchangeRateLoading, setIsExchangeRateLoading] = useState(false);
  const hasAppliedNumberSuggestionRef = useRef(false);
  const hasEditedTransactionNoRef = useRef(false);
  const hasEditedCurrencyRef = useRef(false);
  const hasAppliedBaseCurrencyRef = useRef(false);
  const hasHydratedExistingRecordRef = useRef(false);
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
  const purchaseOrderCopyRecords = useMemo<AppCopyFromRecord[]>(
    () => {
      const usedPurchaseOrderNos = new Set<string>();

      // Exclude purchase orders already referenced in existing active APVs
      records
        .filter((voucher) => voucher.id !== recordId && voucher.status !== "Cancelled")
        .forEach((voucher) => {
          if (voucher.referenceNo) {
            voucher.referenceNo.split(/[;,]/).forEach((no) => {
              const trimmed = no.trim().toLowerCase();
              if (trimmed) usedPurchaseOrderNos.add(trimmed);
            });
          }
          voucher.expenseLines?.forEach((line) => {
            if (line.referenceNo?.trim()) {
              usedPurchaseOrderNos.add(line.referenceNo.trim().toLowerCase());
            }
          });
        });

      // Also exclude purchase orders referenced in the current voucher form
      if (values.referenceNo) {
        values.referenceNo.split(/[;,]/).forEach((no) => {
          const trimmed = no.trim().toLowerCase();
          if (trimmed) usedPurchaseOrderNos.add(trimmed);
        });
      }
      values.expenseLines?.forEach((line) => {
        if (line.referenceNo?.trim()) {
          usedPurchaseOrderNos.add(line.referenceNo.trim().toLowerCase());
        }
      });

      const currentPartyName = values.partyName.trim().toLowerCase();

      return purchaseOrders
        .filter((order) => order.status !== "Cancelled")
        .map((order) => {
          const isAlreadyCopied =
            usedPurchaseOrderNos.has(order.transNo.trim().toLowerCase()) ||
            usedPurchaseOrderNos.has(order.id.trim().toLowerCase());
          const isDifferentParty = Boolean(
            currentPartyName && order.vceName.trim().toLowerCase() !== currentPartyName,
          );

          return {
            amount: String(getPurchaseOrderTotals(order).netAmount),
            documentDate: order.documentDate,
            disabled: isAlreadyCopied || isDifferentParty,
            disabledReason: isAlreadyCopied
              ? "Already copied to an APV"
              : isDifferentParty
                ? `Different party (${order.vceName})`
                : "",
            id: order.id,
            partyName: order.vceName,
            remarks: order.remarks || order.prNo,
            source: "Purchase Order",
            sourceNo: order.transNo,
          };
        });
    },
    [purchaseOrders, records, recordId, values.partyName, values.referenceNo, values.expenseLines],
  );
  const copyFromRecords = useMemo(
    () => [...purchaseOrderCopyRecords, ...journalVoucherCopyRecords],
    [journalVoucherCopyRecords, purchaseOrderCopyRecords],
  );

  useEffect(() => {
    hasHydratedExistingRecordRef.current = false;
  }, [recordId]);

  useEffect(() => {
    if (mode === AccountsPayableVoucherAddMode || !existingRecord || hasHydratedExistingRecordRef.current) {
      return;
    }

    setValues(createAccountsPayableVoucherFormValues(existingRecord));
    setErrors({});
    hasHydratedExistingRecordRef.current = true;
  }, [existingRecord, mode]);

  useEffect(() => {
    hasAppliedNumberSuggestionRef.current = false;
    hasEditedTransactionNoRef.current = false;
    hasEditedCurrencyRef.current = false;
    hasAppliedBaseCurrencyRef.current = false;
  }, [mode]);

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

  useEffect(() => {
    if (
      mode !== AccountsPayableVoucherAddMode ||
      !numberSuggestionQuery.data ||
      hasAppliedNumberSuggestionRef.current ||
      hasEditedTransactionNoRef.current
    ) {
      return;
    }

    setValues((current) => ({
      ...current,
      transactionNo: numberSuggestionQuery.data.transactionNo,
    }));
    hasAppliedNumberSuggestionRef.current = true;
  }, [mode, numberSuggestionQuery.data]);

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

    if (field === "transactionNo") {
      hasEditedTransactionNoRef.current = true;
    }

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
    } catch {
      if (exchangeRateRequestIdRef.current === requestId) {
        setErrors((current) => ({
          ...current,
          exchangeRate: "Could not load the exchange rate.",
        }));
        toast.error("Could not load the exchange rate for the selected currency.");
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

  async function copyFromPurchaseOrder(recordIds: string[]) {
    if (isReadonly) {
      return;
    }

    const selectedJournalVouchers = findJournalVoucherCopyFromCandidates(journalVoucherCopyFromCandidatesQuery.data ?? [], recordIds);
    if (selectedJournalVouchers.length > 0) {
      await copyFromJournalVouchers(selectedJournalVouchers);
      return;
    }

    const selectedOrders = purchaseOrders.filter((record) => recordIds.includes(record.id));

    if (selectedOrders.length === 0) {
      toast.error("No purchase order was selected.");
      return;
    }

    const selectedSourceRecords = purchaseOrderCopyRecords.filter((record) => recordIds.includes(record.id));
    if (selectedSourceRecords.some((record) => record.disabled)) {
      toast.error("One or more selected purchase orders are already copied or belong to a different party.");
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

    let expenseAccounts;
    let payableOptions;
    try {
      const [expenseResult, payableResult] = await Promise.all([
        expenseTypeOptionsQuery.data ?? expenseTypeOptionsQuery.refetch({ throwOnError: true }).then((result) => result.data),
        payableAccountOptionsQuery.data ?? payableAccountOptionsQuery.refetch({ throwOnError: true }).then((result) => result.data),
      ]);
      expenseAccounts = expenseResult ?? [];
      payableOptions = payableResult;
    } catch {
      toast.error("Could not load payable accounts. Try copying the purchase order again.");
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
    const copiedExpenseLines = selectedOrders
      .flatMap((selectedOrder) =>
        createAccountsPayableVoucherPurchaseOrderLines(selectedOrder, expenseAccounts, taxAccountingContext.taxCodes),
      )
      .map((line, index) => ({ ...line, lineNumber: index + 1 }));

    hasEditedCurrencyRef.current = true;
    setValues((current) => {
      const nextValues: AccountsPayableVoucherFormValues = {
        ...current,
        address: order.address || party?.address?.addressLine1 || current.address,
        contactNo: order.contactNo || party?.contactNo || current.contactNo,
        contactPerson: party?.contactPerson || current.contactPerson,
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
        referenceNo: order.transNo,
        remarks: order.remarks || current.remarks,
        termId: resolvedTermId,
        dueDate: calculateAccountsPayableVoucherDueDate(
          current.documentDate,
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

  async function copyFromJournalVouchers(selectedRecords: JournalVoucherCopyFromCandidate[]) {
    if (selectedRecords.length === 0) {
      toast.error("No journal voucher was selected.");
      return;
    }

    const firstRecord = selectedRecords[0];
    let maintenanceTypes = expenseTypeOptionsQuery.data ?? [];
    if (maintenanceTypes.length === 0) {
      try {
        maintenanceTypes = (await expenseTypeOptionsQuery.refetch({ throwOnError: true })).data ?? [];
      } catch {
        toast.error("Could not load maintenance types. Try copying the journal voucher again.");
        return;
      }
    }
    const copiedExpenseLines = selectedRecords.map((record, index) => {
      const matchingType = maintenanceTypes.find((option) => option.accountNumber === record.accountCode);
      return createAccountsPayableVoucherExpenseLine(index + 1, {
        amount: record.availableAmount,
        expenseAccountCode: record.accountCode,
        expenseAccountId: matchingType?.id,
        expenseType: matchingType?.accountName ?? record.accountTitle,
        netAmount: record.availableAmount,
        particulars: record.particulars ?? "",
        partyCode: record.partyCode ?? "",
        partyName: record.partyName ?? "",
        referenceNo: record.id,
        responsibilityCenter: record.responsibilityCenter ?? "",
        totalAmountDue: record.availableAmount,
      });
    });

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
    toast.success("Journal voucher details copied to the APV.");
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
      if (mode === AccountsPayableVoucherEditMode && existingRecord) {
        await updateRecord(updateAccountsPayableVoucherFromForm(existingRecord, pendingSaveValues));
      } else if (mode === AccountsPayableVoucherEditMode) {
        toast.error("Could not find the accounts payable voucher to update.");
        return;
      } else {
        await addRecord(pendingSaveValues);
      }
    } catch {
      return;
    }

    setPendingSaveValues(null);
    router.push(AccountsPayableVoucherHref);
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
      await updateStatus(existingRecord.id, "Cancelled");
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

  return {
    accountingTotals,
    addAccountingEntries,
    addExpenseLines,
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
    hasAccountingEntryItems,
    hasExpenseDetailItems,
    insertAccountingEntry,
    insertExpenseLine,
    isAccountingEntriesReadonly,
    isCancelDialogOpen,
    isExchangeRateLoading,
    isExpenseDetailsReadonly,
    isMutating,
    isRecordLoading: recordQuery.isLoading,
    isReadonly,
    isSaveDialogOpen: pendingSaveValues !== null,
    mode,
    moveAccountingEntry,
    moveExpenseLine,
    needsRecord: mode === AccountsPayableVoucherEditMode || mode === AccountsPayableVoucherViewMode,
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
