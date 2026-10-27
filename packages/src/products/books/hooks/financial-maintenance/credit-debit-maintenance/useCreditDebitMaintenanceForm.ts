"use client";
import { useState, type FormEvent } from "react";
import { createCreditDebitMaintenanceFormValues } from "@gr8books/frontend/products/books/data/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceData";
import { validateCreditDebitMaintenanceForm } from "@gr8books/frontend/products/books/validations/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceValidation";
import type { CreditDebitMaintenanceFormErrors, CreditDebitMaintenanceFormValues, CreditDebitMaintenanceRecord } from "@gr8books/frontend/products/books/types/financial-maintenance/credit-debit-maintenance/CreditDebitMaintenanceTypes";

export function useCreditDebitMaintenanceForm(record: CreditDebitMaintenanceRecord | undefined, records: CreditDebitMaintenanceRecord[], onSave: (values: CreditDebitMaintenanceFormValues) => void, isReadonly: boolean) {
  const [values, setValues] = useState(() => createCreditDebitMaintenanceFormValues(record));
  const [errors, setErrors] = useState<CreditDebitMaintenanceFormErrors>({});
  function setField<K extends keyof CreditDebitMaintenanceFormValues>(key: K, value: CreditDebitMaintenanceFormValues[K]) { setValues(current => ({ ...current, [key]: value })); setErrors(current => ({ ...current, [key]: undefined })); }
  function validate() { const result = validateCreditDebitMaintenanceForm(values, records, record?.id); setErrors(result.errors); return result.isValid; }
  function submit(event: FormEvent) { event.preventDefault(); if (isReadonly) return; const result = validateCreditDebitMaintenanceForm(values, records, record?.id); setErrors(result.errors); if (result.isValid && result.values) onSave(result.values); }
  return { values, errors, setField, validate, submit };
}
