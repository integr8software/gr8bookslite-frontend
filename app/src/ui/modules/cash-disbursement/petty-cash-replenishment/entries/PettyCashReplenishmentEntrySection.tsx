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
import { useDisbursementTypeLookup } from "@/app/src/hooks/modules/financial-maintenance/disbursement-type/useDisbursementTypeLookup";
import { useEmployeeLookup } from "@/app/src/hooks/modules/party-management/usePartyLookup";
import { usePartyManagementStore } from "@/app/src/hooks/modules/party-management/usePartyManagement";
import { useTaxDefaultAccountOptionGroups } from "@/app/src/hooks/shared/tax/useTaxOptions";
import type {
  PettyCashReplenishmentAccountingEntry,
  PettyCashReplenishmentEntrySectionProps,
  PettyCashReplenishmentEntryTab,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  PettyCashReplenishmentAccountingEntryView,
  PettyCashReplenishmentVoucherEntryView,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { PettyCashReplenishmentAccountingEntryTable } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentAccountingEntryTable";
import { PettyCashReplenishmentDetailEntryTable } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentDetailEntryTable";
import { PettyCashReplenishmentEntryTabs } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntryTabs";

export function PettyCashReplenishmentEntrySection({
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
}: PettyCashReplenishmentEntrySectionProps) {
  const [entryView, setEntryView] = useState<PettyCashReplenishmentEntryTab>(
    PettyCashReplenishmentVoucherEntryView,
  );
  const [accountingOverrides, setAccountingOverrides] = useState<
    Record<string, Partial<PettyCashReplenishmentAccountingEntry>>
  >({});

  const partyRecords = usePartyManagementStore((state) => state.records);
  const employeeLookupQuery = useEmployeeLookup();
  const disbursementTypeLookup = useDisbursementTypeLookup();
  const taxDefaultAccountOptionsQuery = useTaxDefaultAccountOptionGroups();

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

  const employeeOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = new Map<string, AppAdvancedDropdownOption>();

    (employeeLookupQuery.data ?? []).forEach((option) => {
      const code = option.value || option.label;
      if (code) {
        options.set(code, {
          label: code,
          name: option.name || option.description || code,
          value: code,
        });
      }
    });

    partyRecords
      .filter((r) => r.partyTypes.includes("Employee") || r.classification === "Individual")
      .forEach((r) => {
        if (!options.has(r.partyCodeNo)) {
          options.set(r.partyCodeNo, {
            label: r.partyCodeNo,
            name: getPartyDisplayName(r),
            value: r.partyCodeNo,
          });
        }
      });

    if (page.values.partyCode && !options.has(page.values.partyCode)) {
      options.set(page.values.partyCode, {
        label: page.values.partyCode,
        name: page.values.partyName || page.values.partyCode,
        value: page.values.partyCode,
      });
    }

    return Array.from(options.values());
  }, [employeeLookupQuery.data, partyRecords, page.values.partyCode, page.values.partyName]);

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
    setAccountingOverrides((prev) => ({
      ...prev,
      [rowId]: {
        ...(prev[rowId] ?? {}),
        ...updates,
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
        employeeOptions={employeeOptions}
        isReadonly={page.isReadonly}
        onUpdateEntry={handleUpdateAccountingEntry}
        rows={accountingRows}
        title={title}
        totalCredit={accountingTotals.credit}
        totalDebit={accountingTotals.debit}
        variance={variance}
      />
    );
  }

  return (
    <PettyCashReplenishmentDetailEntryTable
      onOpenResponsibilityCenterDrawer={onOpenResponsibilityCenterDrawer}
      onOpenSupplierDrawer={onOpenSupplierDrawer}
      page={page}
      title={title}
    />
  );
}
