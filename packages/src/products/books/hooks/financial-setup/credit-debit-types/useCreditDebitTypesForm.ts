"use client";
import { useMemo, useState, type FormEvent } from "react";
import { createCreditDebitTypesFormValues } from "@gr8books/frontend/products/books/data/financial-setup/credit-debit-types/CreditDebitTypesData";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import { validateCreditDebitTypesForm } from "@gr8books/frontend/products/books/validations/financial-setup/credit-debit-types/CreditDebitTypesValidation";
import type { CreditDebitTypesFormErrors, CreditDebitTypesFormValues, CreditDebitTypesRecord } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";

export function useCreditDebitTypesForm(record: CreditDebitTypesRecord | undefined, records: CreditDebitTypesRecord[], onSave: (values: CreditDebitTypesFormValues) => void, isReadonly: boolean) {
  const [values, setValues] = useState(() => createCreditDebitTypesFormValues(record));
  const [errors, setErrors] = useState<CreditDebitTypesFormErrors>({});
  const accountsQuery = usePostingAccountLookup({}, { enabled: !isReadonly });
  const accountOptions = useMemo(() => {
    const options = (accountsQuery.data ?? []).map((account) => ({ value: account.accountId, name: account.accountTitle, label: account.accountCode }));
    // Keep the saved account visible when it is no longer an active posting account.
    if (record?.defaultCoaId && !options.some((option) => option.value === record.defaultCoaId)) {
      options.unshift({ value: record.defaultCoaId, name: record.defaultCoaTitle, label: record.defaultCoaCode });
    }
    return options;
  }, [accountsQuery.data, record]);
  function setField<K extends keyof CreditDebitTypesFormValues>(key: K, value: CreditDebitTypesFormValues[K]) { setValues(current => ({ ...current, [key]: value })); setErrors(current => ({ ...current, [key]: undefined })); }
  function validate() { const result = validateCreditDebitTypesForm(values, records, record?.id); setErrors(result.errors); return result.isValid; }
  function submit(event: FormEvent) { event.preventDefault(); if (isReadonly) return; const result = validateCreditDebitTypesForm(values, records, record?.id); setErrors(result.errors); if (result.isValid && result.values) onSave(result.values); }
  return { values, errors, setField, validate, submit, accountOptions, isAccountsError: accountsQuery.isError };
}
