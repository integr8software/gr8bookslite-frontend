"use client";

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  BankAccountsInitialFormValues,
  createBankAccountsFormValues,
  updateBankAccountsFromForm,
} from "@gr8books/frontend/products/books/data/financial-setup/bank-accounts/BankAccountsData";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { createModuleDraftKey, useModuleDraft } from "@gr8books/frontend/shared/hooks/module/useModuleDraft";
import type {
  BankAccountsFormErrors,
  BankAccountsFormPageOptions,
  BankAccountsFormValues,
} from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { validateBankAccountsForm } from "@gr8books/frontend/products/books/validations/financial-setup/bank-accounts/BankAccountsValidation";
import { formatLoadedExchangeRate, useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useBankAccountsFormPage(options: BankAccountsFormPageOptions = {}) {
  const { addBank, updateBank } = useBankAccountsStore(undefined, {
    refetchOnMount: false,
  });
  const mode = options.mode ?? "add";
  const existingBank = options.existingBank;
  const isReadonly = mode === "view";
  const initialValues = existingBank ? createBankAccountsFormValues(existingBank) : BankAccountsInitialFormValues;
  const initialValuesRef = useRef<BankAccountsFormValues>(initialValues);
  const transactionCurrency = useTransactionCurrency();
  const [values, setValues] = useState<BankAccountsFormValues>(initialValues);
  const [errors, setErrors] = useState<BankAccountsFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const [hasTouchedStatus, setHasTouchedStatus] = useState(false);
  const postingAccountsQuery = usePostingAccountLookup({}, { enabled: (options.isOpen ?? true) && !isReadonly });
  const postingAccounts = postingAccountsQuery.data;
  const accountOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = (postingAccounts ?? []).map((account) => ({
      description: account.accountTitle,
      label: account.accountCode,
      name: account.accountTitle,
      value: account.accountId,
    }));

    // Keep the saved account visible even when it is no longer an active posting account.
    return existingBank?.coaId && !options.some((option) => option.value === existingBank.coaId)
      ? [{ description: existingBank.accountTitle, label: existingBank.accountCode, name: existingBank.accountTitle, value: existingBank.coaId }, ...options]
      : options;
  }, [existingBank, postingAccounts]);

  const draft = useModuleDraft({
    enabled: (options.isOpen ?? true) && !isReadonly,
    initialValues,
    key: createModuleDraftKey({
      mode,
      moduleId: "financial-setup:bank-accounts",
      recordId: existingBank?.id,
    }),
    setValues,
    values,
  });

  function updateField(field: keyof BankAccountsFormValues, value: BankAccountsFormValues[keyof BankAccountsFormValues]) {
    if (isReadonly) {
      return;
    }

    setValues((current) => ({
      ...current,
      [field]: value,
      ...(shouldAutoActivateBank(field, value, current) ? { status: "Active" as const } : {}),
    }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  // The rate autofills from Multi-Currency Setup; base currency is always 1.00 (decision 2026-12-10).
  async function handleCurrencyChange(currencyCode: string) {
    if (isReadonly) {
      return;
    }

    updateField("currencyCode", currencyCode);
    setErrors((current) => ({ ...current, currencyExchangeRate: undefined }));

    try {
      const exchangeRate = await transactionCurrency.loadExchangeRate(currencyCode);

      if (exchangeRate != null) {
        updateField("currencyExchangeRate", formatLoadedExchangeRate(exchangeRate));
      }
    } catch (caughtError) {
      updateField("currencyExchangeRate", "");
      setErrors((current) => ({ ...current, currencyExchangeRate: "Could not load the exchange rate." }));
      toast.error(getApiErrorMessage(caughtError, "Could not load the exchange rate for the selected currency."));
    }
  }

  function handleAccountChange(coaId: string) {
    updateField("coaId", coaId);
    updateField("accountCode", String(accountOptions.find((option) => option.value === coaId)?.label ?? ""));
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) {
    const field = event.target.name as keyof BankAccountsFormValues;
    const value = event.target.type === "checkbox" && event.target instanceof HTMLInputElement ? event.target.checked : event.target.value;

    if (field === "status") {
      setHasTouchedStatus(true);
    }
    updateField(field, value);
  }

  function shouldAutoActivateBank(
    field: keyof BankAccountsFormValues,
    value: BankAccountsFormValues[keyof BankAccountsFormValues],
    current: BankAccountsFormValues,
  ) {
    return (
      field === "accountNumber" &&
      !hasTouchedStatus &&
      mode === "edit" &&
      existingBank?.status === "Inactive" &&
      !existingBank.accountNumber.trim() &&
      current.status === "Inactive" &&
      typeof value === "string" &&
      Boolean(value.trim())
    );
  }

  const isBaseCurrency = values.currencyCode === transactionCurrency.baseCurrencyCode;
  // The base currency always saves 1.00, even for older banks saved without a rate.
  const submitValues = isBaseCurrency ? { ...values, currencyExchangeRate: "1.00" } : values;

  function validateBeforeSubmit() {
    const nextErrors = validateBankAccountsForm(submitValues);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      toast.error("Please review the highlighted fields and enter valid information.");
      return false;
    }

    return true;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isReadonly || isSubmittingRef.current) {
      return;
    }

    const isDirty = JSON.stringify(values) !== JSON.stringify(initialValuesRef.current);
    if (mode === "edit" && !isDirty) {
      toast.error("No changes to save.");
      return;
    }

    const releaseSubmitLock = acquireModuleActionLock(
      `financial-setup:bank-accounts:submit:${mode}:${existingBank?.id ?? values.accountNumber ?? "new"}`,
    );

    if (!releaseSubmitLock) {
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    if (!validateBeforeSubmit()) {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      return;
    }

    void saveBank(releaseSubmitLock);
  }

  async function saveBank(releaseSubmitLock: () => void) {
    try {
      let savedBank;
      if (mode === "edit" && existingBank) {
        savedBank = await updateBank(updateBankAccountsFromForm(existingBank, submitValues));
      } else if (mode === "edit") {
        toast.error("Could not find the bank account to update.");
        isSubmittingRef.current = false;
        setIsSubmitting(false);
        releaseSubmitLock();
        return;
      } else {
        savedBank = await addBank(submitValues);
        setValues(BankAccountsInitialFormValues);
        setErrors({});
      }

      draft.clearDraft();
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
      options.onSaved?.(savedBank);
    } catch {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
      releaseSubmitLock();
    }
  }

  return {
    accountOptions,
    clearDraft: draft.clearDraft,
    discardDraft: draft.discardDraft,
    saveDraft: draft.saveDraft,
    errors,
    handleAccountChange,
    handleFieldChange: updateField,
    handleCurrencyChange,
    isBaseCurrency,
    isExchangeRateLoading: transactionCurrency.isExchangeRateLoading,
    existingBank,
    handleInputChange,
    handleSubmit,
    isAccountOptionsLoading: postingAccountsQuery.isFetching,
    isReadonly,
    isSubmitting,
    mode,
    validateBeforeSubmit,
    values,
  };
}
