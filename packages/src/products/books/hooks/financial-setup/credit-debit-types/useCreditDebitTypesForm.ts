"use client";
import { useState, type FormEvent } from "react";
import { createCreditDebitTypesFormValues } from "@gr8books/frontend/products/books/data/financial-setup/credit-debit-types/CreditDebitTypesData";
import { validateCreditDebitTypesForm } from "@gr8books/frontend/products/books/validations/financial-setup/credit-debit-types/CreditDebitTypesValidation";
import type { CreditDebitTypesFormErrors, CreditDebitTypesFormValues, CreditDebitTypesRecord } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";

export function useCreditDebitTypesForm(record: CreditDebitTypesRecord | undefined, records: CreditDebitTypesRecord[], onSave: (values: CreditDebitTypesFormValues) => void, isReadonly: boolean) {
  const [values, setValues] = useState(() => createCreditDebitTypesFormValues(record));
  const [errors, setErrors] = useState<CreditDebitTypesFormErrors>({});
  function setField<K extends keyof CreditDebitTypesFormValues>(key: K, value: CreditDebitTypesFormValues[K]) { setValues(current => ({ ...current, [key]: value })); setErrors(current => ({ ...current, [key]: undefined })); }
  function validate() { const result = validateCreditDebitTypesForm(values, records, record?.id); setErrors(result.errors); return result.isValid; }
  function submit(event: FormEvent) { event.preventDefault(); if (isReadonly) return; const result = validateCreditDebitTypesForm(values, records, record?.id); setErrors(result.errors); if (result.isValid && result.values) onSave(result.values); }
  return { values, errors, setField, validate, submit };
}
