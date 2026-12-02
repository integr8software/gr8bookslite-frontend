
import { useMemo, useState } from "react";
import {
  PettyCashReplenishmentCashAccountCode,
  PettyCashReplenishmentCashAccountTitle,
  createPettyCashReplenishmentAccountingRows,
} from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { toFundReplenishmentAccountingRows } from "@gr8books/frontend/products/books/data/financial-maintenance/fund-maintenance/FundMaintenanceData";
import { useVoucherFund } from "@gr8books/frontend/products/books/hooks/financial-maintenance/fund-maintenance/useFundVoucherAccountingTitle";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { createEwtOptionsFromDefaultAccounts, createVatOptionsFromDefaultAccounts } from "@gr8books/frontend/shared/data/tax/TaxData";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import { useDisbursementTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/disbursement-type/useDisbursementTypeLookup";
import { useResponsibilityCenterLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterLookup";
import { useVendorLookup } from "@gr8books/frontend/products/books/hooks/party-management/usePartyLookup";
import { usePartyManagementStore } from "@gr8books/frontend/products/books/hooks/party-management/usePartyManagement";
import { useTaxDefaultAccountOptionGroups } from "@gr8books/frontend/shared/hooks/tax/useTaxOptions";
import type {
  PettyCashReplenishmentAccountingEntry,
  PettyCashReplenishmentEntrySectionProps,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { PettyCashReplenishmentDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentDetailEntryTable";
import { PettyCashReplenishmentAccountingEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentAccountingEntryTable";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

export function PettyCashReplenishmentEntrySection({
  canAddSupplierName,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  page,
}: PettyCashReplenishmentEntrySectionProps) {
  const [accountingOverrides, setAccountingOverrides] = useState<Record<string, Partial<PettyCashReplenishmentAccountingEntry>>>({});
  const [supplierSearch, setSupplierSearch] = useState("");
  const trimmedSupplierSearch = supplierSearch.trim();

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

  const fund = useVoucherFund("PETTY_CASH", page.values.fundId);
  const baseAccountingRows = useMemo(
    () =>
      toFundReplenishmentAccountingRows(createPettyCashReplenishmentAccountingRows(
        page.values.entries,
        PettyCashReplenishmentCashAccountCode,
        PettyCashReplenishmentCashAccountTitle,
        disbursementTypeOptions,
        vatDefaultAccountOptions,
        ewtDefaultAccountOptions,
        page.values.partyCode,
        page.values.partyName,
      ), fund),
    [
      disbursementTypeOptions,
      fund,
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

  function handleUpdateAccountingEntry(rowId: string, updates: Partial<PettyCashReplenishmentAccountingEntry>) {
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
        resolvedUpdates.responsibilityCenterCode = String(center.label ?? center.value ?? resolvedUpdates.responsibilityCenterCode);
        resolvedUpdates.responsibilityCenter = center.name ?? center.description ?? String(resolvedUpdates.responsibilityCenter);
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

  return (
    <div className="grid gap-5">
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
        title="Petty Cash Vouchers for Replenishment"
    />
      <TransactionTotalsSummary
        number={4}
        title="Petty Cash Replenishment Totals"
        rows={[
          { label: "Subtotal (Gross Amount)", value: formatPettyCashReplenishmentSummaryMoney(page.totals.totalAmount, page.values.currency) },
          { label: "Net of Value Added Tax", value: formatPettyCashReplenishmentSummaryMoney(page.totals.netAmount, page.values.currency) },
          { label: "Input Value Added Tax", value: formatPettyCashReplenishmentSummaryMoney(page.totals.vatAmount, page.values.currency) },
          { label: "Less: Expanded Withholding Tax", value: formatPettyCashReplenishmentSummaryMoney(page.totals.atcAmount, page.values.currency, true) },
        ]}
        totalLabel="Amount for Replenishment"
        totalValue={formatPettyCashReplenishmentSummaryMoney(page.totals.disburseAmount, page.values.currency)}
        className="[&_h2]:text-black [&_dt]:text-black [&_dd]:text-black"
      />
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
        title="Accounting Entries (Memo Only)"
        totalCredit={accountingTotals.credit}
        totalDebit={accountingTotals.debit}
    />
    </div>
  );
}

function formatPettyCashReplenishmentSummaryMoney(amount: number | string, _currency: string, deduction = false) {
  return `${deduction ? "− " : ""}${formatAmount(parseMoneyNumberInput(amount))}`;
}
