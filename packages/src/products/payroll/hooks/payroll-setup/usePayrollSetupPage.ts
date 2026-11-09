"use client";

import { useEffect, useState } from "react";
import {
  DefaultPayrollSetup,
  createEmptyPayrollRow,
  getPayrollCutoffDefaultName,
  getPayrollSetupCompletion,
  isCalendarPayDateAdjustment,
  readPayrollSetup,
  savePayrollSetup,
} from "@gr8books/frontend/products/payroll/data/payroll-setup/PayrollSetupData";
import type {
  PayrollSetupListKey,
  PayrollSetupTab,
  PayrollSetupValues,
} from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";
import type { PayrollCalendarPeriod } from "@gr8books/frontend/products/payroll/data/payroll-setup/PayrollCalendarData";
import { validatePayrollSetupPreview } from "@gr8books/frontend/products/payroll/validations/payroll-setup/PayrollSetupValidation";

type LedgerKind = "Income" | "Deduction" | "Adjustment";

function nextLedgerCode(rows: PayrollSetupValues["ledgerTypes"], kind: LedgerKind) {
  const prefix = kind === "Income" ? "INC" : kind === "Deduction" ? "DED" : "ADJ";
  const next =
    rows
      .filter((row) => row.kind === kind)
      .map((row) => Number.parseInt(String(row.code ?? "").replace(`${prefix}-`, ""), 10))
      .filter(Number.isFinite)
      .reduce((highest, value) => Math.max(highest, value), 0) + 1;
  return `${prefix}-${String(next).padStart(3, "0")}`;
}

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

  function addRow(key: PayrollSetupListKey) {
    setValues((current) => ({ ...current, [key]: [...current[key], createEmptyPayrollRow(key)] }));
    setIsDirty(true);
    setNotice("");
    setFieldErrors({});
  }

  function addLedgerType(kind: LedgerKind) {
    setValues((current) => {
      const row = createEmptyPayrollRow("ledgerTypes");
      return { ...current, ledgerTypes: [...current.ledgerTypes, { ...row, kind, code: nextLedgerCode(current.ledgerTypes, kind) }] };
    });
    setIsDirty(true);
    setNotice("");
    setFieldErrors({});
  }

  function importLedgerTypes(rows: Array<Record<string, string>>) {
    setValues((current) => {
      let nextRows = [...current.ledgerTypes];
      const imported = rows.flatMap((source) => {
        const rawKind = source.kind?.trim().toLowerCase();
        const kind: LedgerKind = rawKind === "deduction" ? "Deduction" : rawKind === "adjustment" ? "Adjustment" : "Income";
        const row = createEmptyPayrollRow("ledgerTypes");
        const normalized = Object.fromEntries(Object.entries(source).map(([key, value]) => [key.trim(), value.trim()])) as Record<
          string,
          string
        >;
        const importedRow = { ...row, ...normalized, kind, code: nextLedgerCode(nextRows, kind) };
        nextRows = [...nextRows, importedRow];
        return [importedRow];
      });
      return { ...current, ledgerTypes: [...current.ledgerTypes, ...imported] };
    });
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
    setValues((current) => ({
      ...current,
      [key]: current[key].map((row) => {
        if (row.id !== id) return row;
        if (key !== "periodTemplates" || field !== "groupCode") return { ...row, [field]: value };
        const group = current.payrollGroups.find((item) => item.code?.trim().toLowerCase() === value.trim().toLowerCase());
        if (!group) return { ...row, groupCode: value };
        const previousGroup = current.payrollGroups.find((item) => item.code?.trim().toLowerCase() === row.groupCode?.trim().toLowerCase());
        const previousDefaultName = previousGroup ? getPayrollCutoffDefaultName(previousGroup) : null;
        const nextDefaultName = getPayrollCutoffDefaultName(group);
        return {
          ...row,
          groupCode: value,
          name: !row.name?.trim() || row.name === previousDefaultName ? nextDefaultName : row.name,
        };
      }),
    }));
    setIsDirty(true);
    setNotice("");
    setFieldErrors({});
  }

  function updateGeneratedPayDate(groupCode: string, period: PayrollCalendarPeriod, payDate: string) {
    setValues((current) => {
      const existing = current.periods.find(
        (row) =>
          isCalendarPayDateAdjustment(row) &&
          row.groupCode === groupCode &&
          row.dateFrom === period.dateFrom &&
          row.dateTo === period.dateTo,
      );
      if (existing) {
        return {
          ...current,
          periods: current.periods.map((row) => (row.id === existing.id ? { ...row, payDate } : row)),
        };
      }
      const row = createEmptyPayrollRow("periods");
      return {
        ...current,
        periods: [
          ...current.periods,
          {
            ...row,
            source: "calendar-adjustment",
            name: `${period.cutoff} cutoff ${period.dateFrom}`,
            groupCode,
            dateFrom: period.dateFrom,
            dateTo: period.dateTo,
            payDate,
          },
        ],
      };
    });
    setIsDirty(true);
    setNotice("");
    setFieldErrors({});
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
    addRow,
    addLedgerType,
    importLedgerTypes,
    removeRow,
    updateRow,
    updateGeneratedPayDate,
    save,
  };
}
