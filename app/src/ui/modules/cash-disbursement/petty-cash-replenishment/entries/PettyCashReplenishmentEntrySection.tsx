import { useMemo, useState } from "react";
import {
  PettyCashReplenishmentCashAccountCode,
  PettyCashReplenishmentCashAccountTitle,
  createPettyCashReplenishmentAccountingRows,
  normalizePettyCashReplenishmentCashAccountTitle,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import {
  createEwtOptionsFromDefaultAccounts,
  createVatOptionsFromDefaultAccounts,
} from "@/app/src/data/shared/tax/TaxData";
import { useDisbursementTypeLookup } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementTypeLookup";
import { usePostingAccountLookup } from "@/app/src/hooks/modules/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import { useResponsibilityCenterLookup } from "@/app/src/hooks/modules/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useVendorLookup } from "@/app/src/hooks/modules/party-management/usePartyLookup";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useDebounce } from "@/app/src/hooks/shared/useDebounce";
import { useTaxDefaultAccountOptionGroups } from "@/app/src/hooks/shared/tax/useTaxOptions";
import type {
  PettyCashReplenishmentAccountingEntry,
  PettyCashReplenishmentEntrySectionProps,
  PettyCashReplenishmentEntryTab,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import { PettyCashReplenishmentAccountingEntryView } from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { PettyCashReplenishmentAccountingEntryTable } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentAccountingEntryTable";
import { PettyCashReplenishmentDetailEntryTable } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentDetailEntryTable";
import { PettyCashReplenishmentEntryTabs } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntryTabs";

export function PettyCashReplenishmentEntrySection({
  canAddSupplierName,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
}: PettyCashReplenishmentEntrySectionProps) {
  const [entryView, setEntryView] = useState<PettyCashReplenishmentEntryTab>(
    PettyCashReplenishmentAccountingEntryView,
  );
  const [accountingOverrides, setAccountingOverrides] = useState<
    Record<string, Partial<PettyCashReplenishmentAccountingEntry>>
  >({});
  const [supplierSearch, setSupplierSearch] = useState("");
  const debouncedSupplierSearch = useDebounce(supplierSearch);
  const trimmedSupplierSearch = debouncedSupplierSearch.trim();

  const partyRecords = usePartyManagementStore((state) => state.records);
  const supplierLookupQuery = useVendorLookup(
    { detail: "complete", search: trimmedSupplierSearch || undefined },
    { staleTime: trimmedSupplierSearch ? 0 : undefined },
  );
  const disbursementTypeLookup = useDisbursementTypeLookup();
  const taxDefaultAccountOptionsQuery = useTaxDefaultAccountOptionGroups();
  const accountLookupQuery = usePostingAccountLookup();
  const responsibilityCenterQuery = useResponsibilityCenterLookup();

  const vatDefaultAccountOptions = useMemo(
    () =>
      createVatOptionsFromDefaultAccounts(
        taxDefaultAccountOptionsQuery.data?.find((group) => group.classification === "input-purchases")?.options ?? [],
      ),
    [taxDefaultAccountOptionsQuery.data],
  );

  const ewtDefaultAccountOptions = useMemo(
    () =>
      createEwtOptionsFromDefaultAccounts(
        taxDefaultAccountOptionsQuery.data?.find((group) => group.classification === "purchase-ewt")?.options ?? [],
      ),
    [taxDefaultAccountOptionsQuery.data],
  );

  const disbursementTypeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = disbursementTypeLookup.data ?? [];
    const existingValues = new Set(options.map((option) => option.value.toLowerCase()));
    const extraOptions: AppAdvancedDropdownOption[] = [];

    page.values.entries.forEach((entry) => {
      const value = entry.disbursementType;
      if (value && !existingValues.has(value.toLowerCase())) {
        existingValues.add(value.toLowerCase());
        extraOptions.push({ name: value, value, label: value });
      }
    });

    return [...options, ...extraOptions];
  }, [disbursementTypeLookup.data, page.values.entries]);

  const supplierOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = new Map<string, AppAdvancedDropdownOption>();

    (supplierLookupQuery.data ?? []).forEach((option) => {
      const code = option.partyCode || option.value || option.label;
      if (code) {
        options.set(code, {
          ...option,
          label: code,
          name: option.partyName || option.name || option.description || code,
          value: code,
        });
      }
    });

    partyRecords
      .filter((r) => r.partyTypes.includes("Vendor"))
      .forEach((r) => {
        if (!options.has(r.partyCodeNo)) {
          options.set(r.partyCodeNo, {
            label: r.partyCodeNo,
            name: getPartyDisplayName(r),
            value: r.partyCodeNo,
          });
        }
      });

    page.values.entries.forEach((entry) => {
      const supplierCode = entry.supplierCode?.trim();
      const supplierName = entry.supplierName?.trim() || entry.employee?.trim();
      const fallbackValue = supplierCode || supplierName;

      if (fallbackValue && !options.has(fallbackValue)) {
        options.set(fallbackValue, {
          label: supplierCode || fallbackValue,
          name: supplierName || fallbackValue,
          value: fallbackValue,
        });
      }
    });

    return Array.from(options.values());
  }, [page.values.entries, partyRecords, supplierLookupQuery.data]);

  const employeeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = new Map<string, AppAdvancedDropdownOption>();

    partyRecords.forEach((r) => {
      options.set(r.partyCodeNo, {
        label: r.partyCodeNo,
        name: getPartyDisplayName(r),
        value: r.partyCodeNo,
      });
    });

    page.values.entries.forEach((entry) => {
      const empCode = entry.employeeCode?.trim();
      const empName = entry.employee?.trim() || entry.supplierName?.trim();
      const fallbackKey = empCode || empName;
      if (fallbackKey && !options.has(fallbackKey)) {
        options.set(fallbackKey, {
          label: empCode || fallbackKey,
          name: empName || fallbackKey,
          value: fallbackKey,
        });
      }
    });

    return Array.from(options.values());
  }, [page.values.entries, partyRecords]);

  const accountOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = new Map<string, AppAdvancedDropdownOption>();
    (accountLookupQuery.data ?? []).forEach((acc) => {
      const code = acc.accountCode || acc.value || acc.label;
      if (code) {
        options.set(code, {
          label: code,
          name: normalizePettyCashReplenishmentCashAccountTitle(acc.accountTitle || acc.name || acc.description || code),
          value: code,
        });
      }
    });
    return Array.from(options.values());
  }, [accountLookupQuery.data]);

  const responsibilityCenterOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = new Map<string, AppAdvancedDropdownOption>();
    (responsibilityCenterQuery.data ?? []).forEach((rc) => {
      const code = rc.code || rc.value || rc.label;
      if (code) {
        options.set(code, {
          label: code,
          name: rc.name || rc.description || code,
          value: code,
        });
      }
    });

    page.values.entries.forEach((entry) => {
      const rcCode = entry.responsibilityCenterCode?.trim();
      const rcName = entry.responsibilityCenter?.trim() || entry.responsibilityCenterName?.trim();
      if (rcCode && !options.has(rcCode)) {
        options.set(rcCode, {
          label: rcCode,
          name: rcName || rcCode,
          value: rcCode,
        });
      }
    });

    return Array.from(options.values());
  }, [page.values.entries, responsibilityCenterQuery.data]);

  const baseAccountingRows = useMemo(
    () =>
      createPettyCashReplenishmentAccountingRows(
        page.values.entries,
        page.values.accountCode || PettyCashReplenishmentCashAccountCode,
        page.values.accountTitle || PettyCashReplenishmentCashAccountTitle,
        disbursementTypeOptions,
        vatDefaultAccountOptions,
        ewtDefaultAccountOptions,
        page.values.partyCode,
        page.values.partyName,
      ),
    [
      page.values.accountCode,
      page.values.accountTitle,
      page.values.entries,
      page.values.partyCode,
      page.values.partyName,
      disbursementTypeOptions,
      ewtDefaultAccountOptions,
      vatDefaultAccountOptions,
    ],
  );

  const accountingRows = useMemo(
    () =>
      baseAccountingRows.map((row) => ({
        ...row,
        ...(accountingOverrides[row.id] ?? {}),
      })),
    [baseAccountingRows, accountingOverrides],
  );

  function handleUpdateAccountingEntry(rowId: string, updates: Partial<PettyCashReplenishmentAccountingEntry>) {
    const resolvedUpdates = { ...updates };

    if (resolvedUpdates.accountCode !== undefined) {
      const acc = accountOptions.find(
        (a) => a.value === resolvedUpdates.accountCode || a.label === resolvedUpdates.accountCode,
      );
      if (acc) {
        resolvedUpdates.accountTitle = normalizePettyCashReplenishmentCashAccountTitle(
          acc.name ?? acc.description ?? resolvedUpdates.accountTitle,
        );
      }
    }

    if (resolvedUpdates.responsibilityCenter !== undefined) {
      const rc = responsibilityCenterOptions.find(
        (r) =>
          r.value === resolvedUpdates.responsibilityCenter ||
          r.label === resolvedUpdates.responsibilityCenter ||
          r.name === resolvedUpdates.responsibilityCenter,
      );
      if (rc) {
        resolvedUpdates.responsibilityCenterCode = String(rc.label ?? rc.value ?? resolvedUpdates.responsibilityCenterCode);
        resolvedUpdates.responsibilityCenter = rc.name ?? rc.description ?? String(resolvedUpdates.responsibilityCenter);
      }
    }

    if (resolvedUpdates.supplierName !== undefined && resolvedUpdates.supplierCode === undefined) {
      const sup = supplierOptions.find(
        (s) =>
          s.value === resolvedUpdates.supplierName ||
          s.name === resolvedUpdates.supplierName ||
          s.label === resolvedUpdates.supplierName,
      );
      if (sup) {
        resolvedUpdates.supplierCode = String(sup.label ?? sup.value ?? "");
      }
    }

    setAccountingOverrides((prev) => ({
      ...prev,
      [rowId]: {
        ...(prev[rowId] ?? {}),
        ...resolvedUpdates,
      },
    }));
  }

  const accountingTotals = useMemo(
    () =>
      accountingRows.reduce(
        (totals, row) => ({
          debit: totals.debit + parseMoneyNumberInput(row.debit),
          credit: totals.credit + parseMoneyNumberInput(row.credit),
        }),
        { debit: 0, credit: 0 },
      ),
    [accountingRows],
  );
  const variance = Math.abs(accountingTotals.debit - accountingTotals.credit);

  const title = (
    <PettyCashReplenishmentEntryTabs
      activeTab={entryView}
      onTabChange={setEntryView}
    />
  );

  if (entryView === PettyCashReplenishmentAccountingEntryView) {
    return (
      <PettyCashReplenishmentAccountingEntryTable
        accountOptions={accountOptions}
        canAddResponsibilityCenter={Boolean(onOpenResponsibilityCenterDrawer)}
        canAddSupplierName={canAddSupplierName}
        isReadonly={page.isReadonly}
        onOpenResponsibilityCenterDrawer={onOpenResponsibilityCenterDrawer}
        onOpenSupplierDrawer={onOpenSupplierDrawer}
        onResponsibilityCenterLookupOpen={() => {
          void responsibilityCenterQuery.refetch();
        }}
        onSupplierLookupOpen={() => {
          void supplierLookupQuery.refetch();
        }}
        onSupplierSearchChange={setSupplierSearch}
        onUpdateEntry={handleUpdateAccountingEntry}
        responsibilityCenterOptions={responsibilityCenterOptions}
        rows={accountingRows}
        supplierOptions={supplierOptions}
        title={title}
        totalCredit={accountingTotals.credit}
        totalDebit={accountingTotals.debit}
        variance={variance}
      />
    );
  }

  return (
    <PettyCashReplenishmentDetailEntryTable
      canAddResponsibilityCenter={Boolean(onOpenResponsibilityCenterDrawer)}
      canAddSupplierName={canAddSupplierName}
      employeeOptions={employeeOptions}
      onOpenResponsibilityCenterDrawer={onOpenResponsibilityCenterDrawer}
      onOpenSupplierDrawer={onOpenSupplierDrawer}
      onResponsibilityCenterLookupOpen={() => {
        void responsibilityCenterQuery.refetch();
      }}
      onSupplierLookupOpen={() => {
        void supplierLookupQuery.refetch();
      }}
      onSupplierSearchChange={setSupplierSearch}
      page={page}
      responsibilityCenterOptions={responsibilityCenterOptions}
      supplierOptions={supplierOptions}
      title={title}
    />
  );
}
