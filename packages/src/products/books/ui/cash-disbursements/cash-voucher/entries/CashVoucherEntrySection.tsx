import {
  getExpenseEntryColumnTotal,
  applyVoucherPartyToEntryUpdates,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherAccountingEntryData";

import { useCallback, useMemo } from "react";
import {
  CashVoucherAccountingColumnLabels,
  CashVoucherAccountingColumnWidths,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";

import { useCashVoucherEntryLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-voucher/useCashVoucherEntryLookups";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useFundDetail } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundReferenceRow";
import type { VoucherDataEntryProps } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherDataEntryTypes";
import type { CashVoucherLineEntry } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { CashVoucherAccountingEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/entries/CashVoucherAccountingEntryTable";
import { createCashVoucherAccountingEntryColumns } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/entries/CashVoucherEntryColumns";
import { CashVoucherDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/entries/CashVoucherDetailEntryTable";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { createBlankCashVoucherLineEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import { VoucherDetailImportPanel } from "@gr8books/frontend/products/books/ui/transactions/imports/VoucherDetailImportPanel";

export function CashVoucherEntrySection(props: VoucherDataEntryProps) {
  const {
    sectionOffset = 0,
    reimbursementReference,
    canAddDisbursementType,
    canAddPartyName,
    canAddResponsibilityCenter,
    defaultAccounts,
    entries,
    currency,
    errors,
    isReadonly,
    isCashAdvanceFlow,
    fundId,
    onAddEntries,
    onAddDisbursementType,
    onAddPartyName,
    onAddResponsibilityCenter,
    onClearEntries,
    onDuplicateEntry,
    onInsertEntry,
    onMoveEntry,
    onRemoveEntry,
    onUpdateEntry,
    onUpdateEntryFields,
    partyOptions: livePartyOptions,
    partyCode,
    partyName,
    responsibilityCenterOptions: liveResponsibilityCenterOptions,
    totalCredit,
    totalDebit,
  } = props;
  const variance = Math.abs(totalDebit - totalCredit);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const fundName = useFundDetail(fundId)?.fundName;

  const {
    chartAccounts,
    ewtOptions,
    disbursementAccounts,
    expenseRows,
    handleAccountTitleLookupOpen,
    handleDisbursementTypeLookupOpen,
    handleResponsibilityCenterLookupOpen,
    handleTaxLookupOpen,
    partyOptions,
    responsibilityCenterOptions,
    taxCodes,
    vatOptions,
  } = useCashVoucherEntryLookups({
    activeCompanyId,
    entries,
    livePartyOptions,
    liveResponsibilityCenterOptions,
  });

  const updateExpenseEntryFields = useCallback(
    (entryId: string, updates: Partial<CashVoucherLineEntry>) => {
      const currentEntry = entries.find((entry) => entry.id === entryId);
      const nextUpdates = applyVoucherPartyToEntryUpdates(currentEntry, updates, partyCode, partyName);

      onUpdateEntryFields(entryId, nextUpdates);
    },
    [entries, onUpdateEntryFields, partyCode, partyName],
  );

  const detailColumns = useMemo(
    () =>
      createCashVoucherAccountingEntryColumns({
        reimbursementReference,
        canAddPartyName,
        chartAccounts,
        columnLabels: CashVoucherAccountingColumnLabels,
        columnWidths: CashVoucherAccountingColumnWidths,
        ewtOptions,
        isReadonly,
        onAddPartyName,
        onAccountTitleLookupOpen: handleAccountTitleLookupOpen,
        onTaxLookupOpen: handleTaxLookupOpen,
        onUpdateEntry,
        onUpdateEntryFields,
        partyOptions,
        responsibilityCenterOptions,
        taxCodes,
        vatOptions,
      }),
    [
      reimbursementReference,
      canAddPartyName,
      chartAccounts,
      ewtOptions,
      handleAccountTitleLookupOpen,
      handleTaxLookupOpen,
      isReadonly,
      onAddPartyName,
      onUpdateEntry,
      onUpdateEntryFields,
      partyOptions,
      responsibilityCenterOptions,
      taxCodes,
      vatOptions,
    ],
  );

  const accountingColumns = useMemo(
    () =>
      createCashVoucherAccountingEntryColumns({
        canAddPartyName,
        chartAccounts,
        columnLabels: CashVoucherAccountingColumnLabels,
        columnWidths: CashVoucherAccountingColumnWidths,
        ewtOptions,
        isReadonly: true,
        onAddPartyName,
        onAccountTitleLookupOpen: handleAccountTitleLookupOpen,
        onTaxLookupOpen: handleTaxLookupOpen,
        onUpdateEntry,
        onUpdateEntryFields,
        partyOptions,
        responsibilityCenterOptions,
        taxCodes,
        vatOptions,
      }),
    [
      canAddPartyName,
      chartAccounts,
      ewtOptions,
      handleAccountTitleLookupOpen,
      handleTaxLookupOpen,
      onAddPartyName,
      onUpdateEntry,
      onUpdateEntryFields,
      partyOptions,
      responsibilityCenterOptions,
      taxCodes,
      vatOptions,
    ],
  );

  return (
    <div className="grid gap-5">
      <CashVoucherDetailEntryTable
        sectionNumber={4 + sectionOffset}
        headerActions={<VoucherDetailImportPanel
          moduleCode="CV"
          isReadonly={isReadonly}
          partyOptions={partyOptions}
          formPartyCode={partyCode}
          formPartyName={partyName}
          taxCodes={taxCodes}
          defaultAccounts={defaultAccounts}
          storageKey="gr8books:cash-voucher-import-mappings"
          title="Import Cash Voucher Details"
          onImport={(imported) => {
            const current = entries.filter((entry) => entry.disbursementType || entry.debit || entry.credit || entry.particulars || entry.accountCode);
            props.onReplaceEntries([...current, ...imported.map((entry) => createBlankCashVoucherLineEntry({ ...entry, atcId: entry.atcId == null ? undefined : String(entry.atcId) }))]);
          }}
        />}
        key={isCashAdvanceFlow ? "cash-advance" : "standard"}
        isCashAdvanceFlow={isCashAdvanceFlow}
        fundName={fundName}
        accountingColumns={detailColumns}
        canAddDisbursementType={canAddDisbursementType}
        canAddResponsibilityCenter={canAddResponsibilityCenter}
        errors={errors}
        ewtOptions={ewtOptions}
        disbursementAccounts={disbursementAccounts}
        expenseRows={expenseRows}
        isReadonly={isReadonly}
        title="Disbursement Details"
        onAddEntries={onAddEntries}
        onAddDisbursementType={onAddDisbursementType}
        onAddResponsibilityCenter={onAddResponsibilityCenter}
        onDisbursementTypeLookupOpen={handleDisbursementTypeLookupOpen}
        onResponsibilityCenterLookupOpen={handleResponsibilityCenterLookupOpen}
        onTaxLookupOpen={handleTaxLookupOpen}
        onClearEntries={onClearEntries}
        onDuplicateEntry={onDuplicateEntry}
        onInsertEntry={onInsertEntry}
        onMoveEntry={onMoveEntry}
        onRemoveEntry={onRemoveEntry}
        responsibilityCenterOptions={responsibilityCenterOptions}
        taxCodes={taxCodes}
        updateExpenseEntryFields={updateExpenseEntryFields}
        vatOptions={vatOptions}
    />
      {!isCashAdvanceFlow && <TransactionTotalsSummary
        customizationKey="cash-voucher:visible-totals:v2"
        number={5}
        title="Cash Voucher Totals"
        rows={[
          { label: "Subtotal (Gross Amount)", value: formatCashVoucherSummaryMoney(getExpenseEntryColumnTotal(expenseRows, "grossAmount"), currency) },
          { label: "Net of Value Added Tax", value: formatCashVoucherSummaryMoney(getExpenseEntryColumnTotal(expenseRows, "netAmount"), currency) },
          { label: "Input Value Added Tax", value: formatCashVoucherSummaryMoney(getExpenseEntryColumnTotal(expenseRows, "vatAmount"), currency) },
          {
            label: "Less: Expanded Withholding Tax",
            value: formatCashVoucherSummaryMoney(getExpenseEntryColumnTotal(expenseRows, "atcAmount"), currency, true),
          },
        ]}
        totalLabel="Amount for Disbursement"
        totalValue={formatCashVoucherSummaryMoney(getExpenseEntryColumnTotal(expenseRows, "disburseAmount"), currency)}
        className="[&_h2]:text-black [&_dt]:text-black [&_dd]:text-black"
      />}
      <CashVoucherAccountingEntryTable
        sectionNumber={(isCashAdvanceFlow ? 5 : 6) + sectionOffset}
        accountingColumns={accountingColumns}
        accountingRows={entries}
        errors={errors}
        isReadonly
        title="Accounting Entries"
        totalCredit={totalCredit}
        totalDebit={totalDebit}
        variance={variance}
        onAddEntries={onAddEntries}
        onClearEntries={onClearEntries}
        onDuplicateEntry={onDuplicateEntry}
        onInsertEntry={onInsertEntry}
        onMoveEntry={onMoveEntry}
        onRemoveEntry={onRemoveEntry}
    />
    </div>
  );
}

function formatCashVoucherSummaryMoney(amount: number | string, _currency: string, deduction = false) {
  return `${deduction ? "− " : ""}${formatAmount(parseMoneyNumberInput(amount))}`;
}
