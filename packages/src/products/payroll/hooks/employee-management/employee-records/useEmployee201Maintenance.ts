"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getPayrollEmployeeViewHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";
import { DefaultPayrollSetup, readPayrollSetup } from "@gr8books/frontend/products/payroll/data/payroll-setup/PayrollSetupData";
import { Employee201RequiredSectionFields } from "@gr8books/frontend/products/payroll/constants/employee-management/employee-records/Employee201MaintenanceConstants";
import { createEmployee201File, readEmployee201Files, saveEmployee201File } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201MaintenanceData";
import { Employee201HistoryOnlySections, Employee201VersionedSections } from "@gr8books/frontend/products/payroll/data/employee-management/employee-records/Employee201FileViewData";
import type { Employee201File, Employee201SectionId, Employee201Tab } from "@gr8books/frontend/products/payroll/types/employee-management/employee-records/Employee201FileTypes";
import type { PayrollSetupValues } from "@gr8books/frontend/products/payroll/types/payroll-setup/PayrollSetupTypes";

function dayBefore(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 1);
  return date.toISOString().slice(0, 10);
}

function validateRecord(sectionId: Employee201SectionId, values: Record<string, string>): string | null {
  if (!Object.values(values).some(Boolean)) return "Enter at least one field before saving this record.";
  const missing = Employee201RequiredSectionFields[sectionId]?.find((key) => !values[key]);
  if (missing) return `Complete the ${missing.replace(/([A-Z])/g, " $1").toLowerCase()} field before saving this record.`;
  if (sectionId === "contacts" && values.kind === "Emergency" && (!values.personToNotify || !values.relationship)) {
    return "Enter the emergency contact name and relationship.";
  }
  if (sectionId === "lifecycle" && values.event === "Separation" && !values.type) return "Choose a separation type.";
  if (sectionId === "compensation" && (!values.monthlyBasic || !Number.isFinite(Number(values.monthlyBasic)) || Number(values.monthlyBasic) <= 0)) {
    return "Enter a monthly basic pay greater than zero.";
  }
  if (sectionId === "payments" && ["ATM", "Bank Transfer"].includes(values.paymentMode) &&
    (!values.bank || !values.accountNumber || !values.accountName)) return "Enter bank, account number, and account name for bank payment.";
  return null;
}

export function useEmployee201Maintenance(id?: string) {
  const router = useRouter();
  const [file, setFile] = useState<Employee201File | null>(null);
  const [setup, setSetup] = useState<PayrollSetupValues>(DefaultPayrollSetup);
  const [isLoaded, setIsLoaded] = useState(false);
  const [tab, setTab] = useState<Employee201Tab>("profile");
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const selected = id ? readEmployee201Files().find((item) => item.id === id) : createEmployee201File();
    setFile(selected ? structuredClone(selected) : null);
    setSetup(readPayrollSetup());
    setIsLoaded(true);
  }, [id]);

  function updateMaster(key: string, value: string) {
    setFile((current) => current && {
      ...current,
      master: { ...current.master, values: { ...current.master.values, [key]: value } },
    });
    setErrors((current) => ({ ...current, [key]: "" }));
    setNotice("");
  }

  function addRecord(sectionId: Employee201SectionId, draftValues: Record<string, string>, date: string): string | null {
    if (!file) return "Employee file is unavailable.";
    const values = Object.fromEntries(Object.entries(draftValues).map(([key, value]) => [key, value.trim()]));
    const validationError = validateRecord(sectionId, values);
    if (validationError) return validationError;
    const versioned = Employee201VersionedSections.has(sectionId);
    if (versioned && !date) return "Choose an effective date for the new version.";
    if (versioned && !/^\d{4}-\d{2}-\d{2}$/.test(date)) return "Enter a valid effective date.";
    if (sectionId === "compensation") values.salaryEffectivityDate = date;
    if (sectionId === "schedules") values.scheduleValidFrom = date;
    const previous = [...file.records[sectionId]].sort((left, right) => (right.effectiveFrom ?? "").localeCompare(left.effectiveFrom ?? ""))[0];
    if (versioned && previous?.effectiveFrom && date <= previous.effectiveFrom) {
      return "The new version must start after the latest existing version.";
    }
    if (versioned && previous?.effectiveTo && date <= previous.effectiveTo) {
      return "This date overlaps an existing version.";
    }
    const effectiveFrom = versioned ? date : (sectionId === "lifecycle" ? values.date : undefined);
    const row = { id: `mock-record-${crypto.randomUUID()}`, values, effectiveFrom };
    setFile((current) => {
      if (!current) return current;
      const rows = current.records[sectionId].map((existing) =>
        versioned && existing.id === previous?.id && !existing.effectiveTo
          ? { ...existing, effectiveTo: dayBefore(date) }
          : existing,
      );
      return {
        ...current,
        records: { ...current.records, [sectionId]: [...rows, row] },
        notApplicable: current.notApplicable.filter((item) => item !== sectionId),
      };
    });
    setNotice("Record added to the mock draft. Save changes to keep it for this browser session.");
    return null;
  }

  function correctRecord(sectionId: Employee201SectionId, recordId: string, draftValues: Record<string, string>): string | null {
    if (!file) return "Employee file is unavailable.";
    if (Employee201HistoryOnlySections.has(sectionId)) {
      return "Add a new dated record to preserve this section's history.";
    }
    if (!file.records[sectionId].some((row) => row.id === recordId)) return "Record not found.";
    const values = Object.fromEntries(Object.entries(draftValues).map(([key, value]) => [key, value.trim()]));
    const validationError = validateRecord(sectionId, values);
    if (validationError) return validationError;
    setFile((current) => current && {
      ...current,
      records: {
        ...current.records,
        [sectionId]: current.records[sectionId].map((row) => row.id === recordId ? { ...row, values } : row),
      },
    });
    setNotice("Mock correction added to the draft. Save changes to keep it for this browser session.");
    return null;
  }

  function save() {
    if (!file) return;
    const values = file.master.values;
    const nextErrors: Record<string, string> = {};
    if (!values.employeeId?.trim()) nextErrors.employeeId = "Enter an employee ID.";
    if (!values.lastName?.trim()) nextErrors.lastName = "Enter a last name.";
    if (!values.firstName?.trim()) nextErrors.firstName = "Enter a first name.";
    if (values.employeeId?.trim() && readEmployee201Files().some((item) =>
      item.id !== file.id && item.master.values.employeeId?.trim().toLowerCase() === values.employeeId.trim().toLowerCase(),
    )) nextErrors.employeeId = "This employee ID is already used.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setTab("profile");
      setNotice("Complete the required identity fields before saving.");
      return;
    }
    try {
      saveEmployee201File({ ...file, master: { ...file.master, values: {
        ...values,
        employeeId: values.employeeId.trim(),
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
      } } });
      router.push(getPayrollEmployeeViewHref(file.id));
    } catch {
      setNotice("Unable to save this mock file in the browser session. Check browser storage and try again.");
    }
  }

  return { file, setup, isLoaded, tab, setTab, notice, errors, updateMaster, addRecord, correctRecord, save };
}
