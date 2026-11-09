import { getExpenseEntryColumnTotal } from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/CashVoucherAccountingEntryData";
import { CashDisbursementTotalsSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashDisbursementTotalsSection";
import { useCallback, useMemo } from "react";
import {
  CashVoucherAccountingColumnLabels,
  CashVoucherAccountingColumnWidths,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/cash-voucher/CashVoucherConstants";
import {
  applyVoucherPartyToEntryUpdates,
} from "@gr8books/frontend/products/books/data/cash-disbursement/cash-voucher/CashVoucherAccountingEntryData";
import { useCashVoucherEntryLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-voucher/useCashVoucherEntryLookups";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import type { VoucherDataEntryProps } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherDataEntryTypes";
import type { CashVoucherLineEntry } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import { CashVoucherAccountingEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/entries/CashVoucherAccountingEntryTable";
import { createCashVoucherAccountingEntryColumns } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/entries/CashVoucherEntryColumns";
import { CashVoucherDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/cash-voucher/entries/CashVoucherDetailEntryTable";

export function CashVoucherEntrySection(props: VoucherDataEntryProps) {
  const {
    canAddDisbursementType,
    canAddPartyName,
    canAddResponsibilityCenter,
    entries,
    currency,
    errors,
    isReadonly,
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
      <CashDisbursementTotalsSection
        number={5}
        title="Cash Voucher Totals"
        currency={currency}
        showCurrencySymbol={false}
        rows={[
          { label: "Subtotal (Gross Amount)", amount: getExpenseEntryColumnTotal(expenseRows, "amount") },
          { label: "Net of VAT", amount: getExpenseEntryColumnTotal(expenseRows, "netAmount") },
          { label: "Input VAT", amount: getExpenseEntryColumnTotal(expenseRows, "vatAmount") },
          { label: "Less: Withholding Tax", amount: getExpenseEntryColumnTotal(expenseRows, "atcAmount"), deduction: true },
        ]}
        totalLabel="Amount for Disbursement"
        totalAmount={getExpenseEntryColumnTotal(expenseRows, "disburseAmount")}
      />
      <CashVoucherAccountingEntryTable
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

