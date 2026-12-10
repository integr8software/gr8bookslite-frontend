"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { CashAdvanceLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceConstants";
import { CashAdvanceTypeResponseDtoStatus } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import {
  CashAdvanceQuickEntryInitialRows,
  CashAdvanceQuickEntryMaxRows,
  CashAdvanceQuickEntryTemplateFileName,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-advance/CashAdvanceImportConstants";
import { createCashAdvanceResponsibilityCenterDropdownOptions } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceData";
import { downloadCashAdvanceImportTemplate, readCashAdvanceImportFile } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceImportData";
import {
  createCashAdvanceQuickEntryRow,
  findRepeatedCashAdvanceRecipients,
  isCashAdvanceQuickEntryRowPopulated,
  mapCashAdvanceQuickEntryRowToDto,
  parseCashAdvanceQuickEntryRowError,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-advance/CashAdvanceQuickEntryData";
import { createProjectNameLookupOptions } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceLookupData";
import { useBankAccountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccounts";
import { usePaymentTypeStore } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-methods/usePaymentType";
import { useResponsibilityCenterStore } from "@gr8books/frontend/products/books/hooks/financial-setup/responsibility-centers/useResponsibilityCenter";
import { useCashAdvanceEmployeeOptions } from "@gr8books/frontend/products/books/hooks/parties/useCashAdvanceEmployeeOptions";
import { useProjectMaintenanceLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenance";
import { createCashAdvanceQuickEntryApi, fetchCashAdvanceEmployeeBalances } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { fetchModuleSettings } from "@gr8books/frontend/products/books/services/system-administration/module-settings/ModuleSettingsApi";
import { fetchCashAdvanceTypes } from "@gr8books/frontend/products/books/services/financial-setup/cash-advance-types/CashAdvanceTypeApi";
import type {
  CashAdvanceQuickEntryApplyField,
  CashAdvanceQuickEntryLookups,
  CashAdvanceQuickEntryRow,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-advance/CashAdvanceQuickEntryTypes";
import {
  mapCashAdvanceQuickEntryImportRows,
  validateCashAdvanceQuickEntryRows,
} from "@gr8books/frontend/products/books/validations/cash-disbursements/cash-advance/CashAdvanceQuickEntryValidation";
import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useCashAdvanceQuickEntryPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const activeBranchId = useAppStore((state) => state.activeBranchId);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const settingsQuery = useQuery({ queryKey: [...CashAdvanceQueryKeys.all, "quick-entry-settings", activeCompanyId, activeBranchId], queryFn: () => fetchModuleSettings(activeBranchId), enabled: activeCompanyId !== null });
  const transactionCurrency = useTransactionCurrency();
  const typesQuery = useQuery({ queryKey: [...CashAdvanceQueryKeys.all, "quick-entry", "types"], queryFn: fetchCashAdvanceTypes });
  const { employeeOptions, isEmployeeOptionsLoading } = useCashAdvanceEmployeeOptions("cash-advance-quick-entry");
  const responsibilityCenterStore = useResponsibilityCenterStore();
  const projectQuery = useProjectMaintenanceLookup();
  const paymentTypes = usePaymentTypeStore((state) => state.paymentTypes);
  const banks = useBankAccountsStore((state) => state.banks);

  const cashAdvanceTypes = useMemo(() => (typesQuery.data ?? []).filter((type) => type.status === CashAdvanceTypeResponseDtoStatus.ACTIVE), [typesQuery.data]);
  const lookups = useMemo<CashAdvanceQuickEntryLookups>(
    () => ({
      cashAdvanceTypes: cashAdvanceTypes.map((type) => ({ value: type.id, name: type.name, code: type.code })),
      employees: employeeOptions.map((employee) => ({ value: employee.partyCode, name: employee.partyName, code: employee.partyCode })),
      responsibilityCenters: createCashAdvanceResponsibilityCenterDropdownOptions({ centers: responsibilityCenterStore.centers }).map((option) => ({
        value: option.value,
        name: option.name ?? option.value,
        code: option.label,
      })),
      projects: createProjectNameLookupOptions({ currentProjectCode: "", currentProjectName: "", options: projectQuery.data ?? [] }).map((option) => ({
        value: option.value,
        name: option.name ?? option.value,
        code: option.label,
      })),
      paymentMethods: paymentTypes
        .filter((paymentType) => paymentType.status === "Active")
        .map((paymentType) => ({ value: paymentType.paymentType, name: paymentType.paymentType })),
      banks: banks
        .filter((bank) => bank.status === "Active")
        .map((bank) => ({ value: bank.id, name: `${bank.bankName} - ${bank.accountNumber}`, code: bank.accountNumber })),
    }),
    [banks, cashAdvanceTypes, employeeOptions, paymentTypes, projectQuery.data, responsibilityCenterStore.centers],
  );
  const isLookupLoading = typesQuery.isLoading || isEmployeeOptionsLoading;

  const [rows, setRows] = useState<CashAdvanceQuickEntryRow[]>(() =>
    Array.from({ length: CashAdvanceQuickEntryInitialRows }, () => createCashAdvanceQuickEntryRow()),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  // Employee limit balances come from the backend, with the same rules as the submission check.
  const balancePartyCodes = useMemo(() => [...new Set(rows.map((row) => row.recipientCode.trim()).filter(Boolean))].sort(), [rows]);
  const employeeBalancesQuery = useQuery({
    queryKey: CashAdvanceQueryKeys.employeeBalances(activeCompanyId, activeBranchId, "", balancePartyCodes),
    queryFn: () => fetchCashAdvanceEmployeeBalances({ partyCodes: balancePartyCodes, branchUnitId: activeBranchId }),
    enabled: balancePartyCodes.length > 0,
  });
  const employeeBalanceByCode = useMemo(() => new Map((employeeBalancesQuery.data ?? []).map((balance) => [balance.partyCode, balance.employee])), [employeeBalancesQuery.data]);

  const clearRowError = (id: string) =>
    setErrors((current) => {
      if (!(id in current)) return current;
      const next = { ...current };
      delete next[id];
      return next;
    });

  function updateRow<TKey extends keyof CashAdvanceQuickEntryRow>(id: string, field: TKey, value: CashAdvanceQuickEntryRow[TKey]) {
    setRows((current) => current.map((row) => (row.id === id ? withDefaults({ ...row, [field]: value }, field) : row)));
    clearRowError(id);
  }

  /** Fills dependent blanks: the type's default Payment Method and the recipient's default Responsibility Center. */
  function withDefaults(row: CashAdvanceQuickEntryRow, changed: keyof CashAdvanceQuickEntryRow): CashAdvanceQuickEntryRow {
    if (changed === "cashAdvanceTypeId" && !row.paymentMethod) {
      const type = cashAdvanceTypes.find((item) => item.id === row.cashAdvanceTypeId);
      if (type?.defaultPaymentTypeName) return { ...row, paymentMethod: type.defaultPaymentTypeName };
    }
    if (changed === "recipientCode" && !row.responsibilityCenter) {
      const employee = employeeOptions.find((item) => item.partyCode === row.recipientCode);
      if (employee?.defaultResponsibilityCenterName) return { ...row, responsibilityCenter: employee.defaultResponsibilityCenterName };
    }
    if (changed === "paymentMethod") {
      const type = paymentTypes.find((paymentType) => paymentType.paymentType === row.paymentMethod)?.type;
      const usesBank = type === "Check" || type === "Debit Memo" || type === "Bank Transfer";
      return { ...row, ...(usesBank ? {} : { fromBankId: "" }), ...(type === "Bank Transfer" ? {} : { toBank: "", toAccountNo: "" }) };
    }
    return row;
  }

  function applyToAll(field: CashAdvanceQuickEntryApplyField, value: string) {
    if (!value) return;
    setRows((current) => current.map((row) => withDefaults({ ...row, [field]: value }, field)));
    setErrors({});
  }

  function addRows(count = 1) {
    setRows((current) => [
      ...current,
      ...Array.from({ length: Math.max(0, Math.min(count, CashAdvanceQuickEntryMaxRows - current.length)) }, () => createCashAdvanceQuickEntryRow()),
    ]);
  }

  function insertRow(id: string, position: "above" | "below") {
    setRows((current) => {
      if (current.length >= CashAdvanceQuickEntryMaxRows) return current;
      const index = current.findIndex((row) => row.id === id);
      if (index < 0) return current;
      const next = [...current];
      next.splice(position === "above" ? index : index + 1, 0, createCashAdvanceQuickEntryRow());
      return next;
    });
  }

  function removeRow(id: string) {
    setRows((current) => current.filter((row) => row.id !== id));
    clearRowError(id);
  }

  async function importFile(file: File) {
    if (isImporting || isSaving) return;
    if (isLookupLoading) {
      toast.error("Wait for Cash Advance Types and employees to load, then upload again.");
      return;
    }
    setIsImporting(true);
    try {
      const records = await readCashAdvanceImportFile(file);
      if (!records.length) throw new Error("The file has no Cash Advance rows.");
      const imported = mapCashAdvanceQuickEntryImportRows(records, lookups);
      const filled = rows.filter(isCashAdvanceQuickEntryRowPopulated);
      if (filled.length + imported.length > CashAdvanceQuickEntryMaxRows) {
        throw new Error(`Quick Entry supports up to ${CashAdvanceQuickEntryMaxRows} Cash Advances at a time.`);
      }
      setRows([...filled, ...imported]);
      setErrors({});
      toast.success(`${imported.length} ${imported.length === 1 ? "row" : "rows"} loaded. Review and save the Cash Advances.`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not read the Cash Advance file."));
    } finally {
      setIsImporting(false);
    }
  }

  async function downloadTemplate() {
    try {
      await downloadCashAdvanceImportTemplate(lookups, CashAdvanceQuickEntryTemplateFileName);
    } catch (caughtError) {
      toast.error(getApiErrorMessage(caughtError, "Could not download the Cash Advance template."));
    }
  }

  async function saveAll() {
    if (isSaving) return;
    const populated = rows.filter(isCashAdvanceQuickEntryRowPopulated);
    if (!populated.length) {
      toast.error("Enter at least one Cash Advance.");
      return;
    }
    const nextErrors = validateCashAdvanceQuickEntryRows(populated);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      toast.error("Correct the rows listed below the table.");
      return;
    }
    const repeated = findRepeatedCashAdvanceRecipients(populated, lookups.employees);
    if (repeated.length) toast(`More than one Cash Advance is being created for ${repeated.join(", ")}.`, { icon: "⚠️" });

    setIsSaving(true);
    try {
      const currency = transactionCurrency.baseCurrencyCode || "PHP";
      const transactionNos = await createCashAdvanceQuickEntryApi(
        populated.map((row) => mapCashAdvanceQuickEntryRowToDto(row, lookups, currency)),
        { branchUnitId: activeBranchId ?? undefined },
      );
      await queryClient.invalidateQueries({ queryKey: CashAdvanceQueryKeys.all });
      const count = transactionNos.length || populated.length;
      toast.success(`${count} Cash ${count === 1 ? "Advance" : "Advances"} saved as draft.`);
      router.push(CashAdvanceLink);
    } catch (error) {
      const message = getApiErrorMessage(error, "Could not save the Cash Advances. Nothing was saved.");
      const rowError = parseCashAdvanceQuickEntryRowError(message);
      const row = rowError ? populated[rowError.rowNumber - 1] : undefined;
      if (row && rowError) setErrors({ [row.id]: rowError.message });
      toast.error(row ? `${message} Nothing was saved.` : message);
    } finally {
      setIsSaving(false);
    }
  }

  const employeeByCode = useMemo(() => new Map(employeeOptions.map((employee) => [employee.partyCode, employee])), [employeeOptions]);
  const typeById = useMemo(() => new Map(cashAdvanceTypes.map((type) => [type.id, type])), [cashAdvanceTypes]);
  const paymentTypeByName = useMemo(() => new Map(paymentTypes.map((paymentType) => [paymentType.paymentType, paymentType.type])), [paymentTypes]);

  return {
    defaultDueDateBasis: settingsQuery.data?.cashAdvance.defaultDueDateBasis ?? "CASH_RELEASE",
    rows,
    errors,
    lookups,
    employeeByCode,
    employeeBalanceByCode,
    typeById,
    paymentTypeByName,
    isSaving,
    isImporting,
    isLookupLoading,
    updateRow,
    applyToAll,
    addRows,
    insertRow,
    removeRow,
    importFile,
    downloadTemplate,
    saveAll,
  };
}
