import { useMemo, useState } from "react";
import {
  PettyCashReplenishmentCashAccountCode,
  PettyCashReplenishmentCashAccountTitle,
  createPettyCashReplenishmentAccountingRows,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import { getPartyDisplayName } from "@/app/src/data/modules/party-management/PartyManagementData";
import { parseMoneyNumberInput } from "@/app/src/data/shared/money/MoneyNumberData";
import {
  createEwtOptionsFromDefaultAccounts,
  createVatOptionsFromDefaultAccounts,
} from "@/app/src/data/shared/tax/TaxData";
import { usePostingAccountLookup } from "@/app/src/hooks/modules/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import { useDisbursementTypeLookup } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementTypeLookup";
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
import { PettyCashReplenishmentSummaryEntryView } from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { PettyCashReplenishmentDetailEntryTable } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentDetailEntryTable";
import { PettyCashReplenishmentAccountingEntryTable } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentAccountingEntryTable";
import { PettyCashReplenishmentEntryTabs } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntryTabs";

export function PettyCashReplenishmentEntrySection({
  canAddSupplierName,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
}: PettyCashReplenishmentEntrySectionProps) {
  const [entryView, setEntryView] = useState<PettyCashReplenishmentEntryTab>(
    PettyCashReplenishmentSummaryEntryView,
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
    (accountLookupQuery.data ?? []).forEach((account) => {
      const code = account.accountCode || account.value || account.label;
      if (code) {
        options.set(code, {
          label: code,
          name: account.accountTitle || account.name || account.description || code,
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
        PettyCashReplenishmentCashAccountCode,
        PettyCashReplenishmentCashAccountTitle,
        disbursementTypeOptions,
        vatDefaultAccountOptions,
        ewtDefaultAccountOptions,
        page.values.partyCode,
        page.values.partyName,
      ),
    [
      disbursementTypeOptions,
      ewtDefaultAccountOptions,
      page.values.entries,
      page.values.partyCode,
      page.values.partyName,
      vatDefaultAccountOptions,
    ],
  );

  const accountingRows = useMemo(
    () =>
      baseAccountingRows.map((row) => ({
        ...row,
        ...(accountingOverrides[row.id] ?? {}),
      })),
    [accountingOverrides, baseAccountingRows],
  );

  function handleUpdateAccountingEntry(
    rowId: string,
    updates: Partial<PettyCashReplenishmentAccountingEntry>,
  ) {
    const resolvedUpdates = { ...updates };

    if (resolvedUpdates.accountCode !== undefined) {
      const account = accountOptions.find(
        (option) => option.value === resolvedUpdates.accountCode || option.label === resolvedUpdates.accountCode,
      );
      if (account) {
        resolvedUpdates.accountTitle = account.name ?? account.description ?? resolvedUpdates.accountTitle;
      }
    }

    if (resolvedUpdates.responsibilityCenter !== undefined) {
      const center = responsibilityCenterOptions.find(
        (option) =>
          option.value === resolvedUpdates.responsibilityCenter ||
          option.label === resolvedUpdates.responsibilityCenter ||
          option.name === resolvedUpdates.responsibilityCenter,
      );
      if (center) {
        resolvedUpdates.responsibilityCenterCode = String(
          center.label ?? center.value ?? resolvedUpdates.responsibilityCenterCode,
        );
        resolvedUpdates.responsibilityCenter =
          center.name ?? center.description ?? String(resolvedUpdates.responsibilityCenter);
      }
    }

    setAccountingOverrides((current) => ({
      ...current,
      [rowId]: {
        ...(current[rowId] ?? {}),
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

  const title = (
    <PettyCashReplenishmentEntryTabs
      activeTab={entryView}
      onTabChange={setEntryView}
    />
  );

  if (entryView === "accounting") {
    return (
      <PettyCashReplenishmentAccountingEntryTable
        canAddResponsibilityCenter={Boolean(onOpenResponsibilityCenterDrawer)}
        isReadonly
        onOpenResponsibilityCenterDrawer={onOpenResponsibilityCenterDrawer}
        onResponsibilityCenterLookupOpen={() => {
          void responsibilityCenterQuery.refetch();
        }}
        onUpdateEntry={handleUpdateAccountingEntry}
        responsibilityCenterOptions={responsibilityCenterOptions}
        rows={accountingRows}
        title={title}
        totalCredit={accountingTotals.credit}
        totalDebit={accountingTotals.debit}
      />
    );
  }

  return (
    <PettyCashReplenishmentDetailEntryTable
        canAddResponsibilityCenter={Boolean(onOpenResponsibilityCenterDrawer)}
        canAddSupplierName={canAddSupplierName}
        employeeOptions={employeeOptions}
        isReadonly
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
