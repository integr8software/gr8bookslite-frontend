"use client";

import { useEffect, useState } from "react";
import {
  DefaultPayrollSetup,
  createEmptyPayrollRow,
  getPayrollSetupCompletion,
  maskPayrollBankAccount,
  readPayrollSetup,
  savePayrollSetup,
} from "@gr8books/frontend/products/payroll/data/payroll-setup/PayrollSetupData";
import type { PayrollSetupListKey, PayrollSetupTab, PayrollSetupValues } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";
import { validatePayrollSetupPreview } from "@gr8books/frontend/products/payroll/validations/payroll-setup/PayrollSetupValidation";

export function usePayrollSetupPage() {
  const [values, setValues] = useState<PayrollSetupValues>(DefaultPayrollSetup);
  const [isDirty, setIsDirty] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeTab, setNoticeTab] = useState<PayrollSetupTab | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setValues(readPayrollSetup());
    setIsLoaded(true);
  }, []);

  function updateCalendar(field: "payrollFrequency" | "cutoffSchedule" | "firstPayDate", value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setIsDirty(true);
    setNotice("");
    setFieldErrors({});
  }

  function addRow(key: PayrollSetupListKey) {
    setValues((current) => ({ ...current, [key]: [...current[key], createEmptyPayrollRow(key)] }));
    setIsDirty(true);
    setNotice("");
    setFieldErrors({});
  }

  function removeRow(key: PayrollSetupListKey, id: string) {
    setValues((current) => ({ ...current, [key]: current[key].filter((row) => row.id !== id) }));
    setIsDirty(true);
    setNotice("");
    setFieldErrors({});
  }

  function updateRow(key: PayrollSetupListKey, id: string, field: string, value: string) {
    setValues((current) => ({ ...current, [key]: current[key].map((row) => (row.id === id ? { ...row, [field]: value } : row)) }));
    setIsDirty(true);
    setNotice("");
    setFieldErrors({});
  }

  function maskBankAccount(id: string) {
    setValues((current) => ({
      ...current,
      banks: current.banks.map((row) => (row.id === id ? { ...row, accountNumber: maskPayrollBankAccount(row.accountNumber ?? "") } : row)),
    }));
  }

  function save(tab: PayrollSetupTab) {
    setNoticeTab(tab);
    const validation = validatePayrollSetupPreview(values, tab);
    if (validation) {
      setNotice(validation.message);
      setFieldErrors(validation.fieldErrors);
      return;
    }
    const saved = savePayrollSetup(values);
    if (!saved) {
      setNotice("Could not save in this browser. Check available storage.");
      return;
    }
    setValues(saved);
    setIsDirty(false);
    setFieldErrors({});
    setNotice(`Saved locally at ${new Date().toLocaleTimeString()}.`);
  }

  return {
    values,
    isDirty,
    isLoaded,
    notice,
    noticeTab,
    fieldErrors,
    completion: getPayrollSetupCompletion(values),
    updateCalendar,
    addRow,
    removeRow,
    updateRow,
    maskBankAccount,
    save,
  };
}
