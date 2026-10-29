import { getExpenseEntryColumnTotal } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { CashDisbursementTotalsSection } from "@gr8books/frontend/products/books/ui/cash-disbursement/shared/CashDisbursementTotalsSection";
import { useCallback, useMemo } from "react";
import {
  DefaultDisbursementEntryColumnWidths,
  DisbursementEntryColumnLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import {
  applyVoucherPartyToEntryUpdates,
} from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { useDisbursementVoucherEntryLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursement/disbursement-voucher/useDisbursementVoucherEntryLookups";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import type {
  VoucherDataEntryProps,
} from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import type { DisbursementLineEntry } from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { DisbursementVoucherAccountingEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherAccountingEntryTable";
import { createDisbursementAccountingEntryColumns } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherEntryColumns";
import { DisbursementVoucherDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherDetailEntryTable";

export function DisbursementVoucherEntrySection(props: VoucherDataEntryProps) {
  const {
    bankAccount,
    canAddDisbursementType,
    canAddPartyName,
    canAddResponsibilityCenter,
    defaultAccounts,
    entries,
    currency,
    errors,
    isMultiCheckNumber,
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
    paymentMethod,
    paymentTypeRecord,
    responsibilityCenterOptions: liveResponsibilityCenterOptions,
    totalCredit,
    totalDebit,
  } = props;
  const variance = Math.abs(totalDebit - totalCredit);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const isDebitMemo =
    paymentTypeRecord?.type === "Debit Memo" || (paymentMethod ?? "").trim().toLowerCase().includes("debit memo");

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
  } = useDisbursementVoucherEntryLookups({
    activeCompanyId,
    defaultAccounts,
    entries,
    livePartyOptions,
    liveResponsibilityCenterOptions,
  });

  const updateExpenseEntryFields = useCallback(
    (entryId: string, updates: Partial<DisbursementLineEntry>) => {
      const currentEntry = entries.find((entry: DisbursementLineEntry) => entry.id === entryId);
      const nextUpdates = applyVoucherPartyToEntryUpdates(currentEntry, updates, partyCode, partyName);

      onUpdateEntryFields(entryId, nextUpdates);
    },
    [entries, onUpdateEntryFields, partyCode, partyName],
  );

  const accountingColumnLabels = useMemo(() => {
    if (!isDebitMemo) {
      return DisbursementEntryColumnLabels;
    }
    return {
      ...DisbursementEntryColumnLabels,
      checkNo: "Debit Memo No.",
      checkDate: "Debit Memo Date",
      checkStatus: "Debit Memo Status",
    };
  }, [isDebitMemo]);

  const { detailColumns, accountingColumns } = useMemo(() => {
    const columnParams = {
      bankAccount,
      canAddPartyName,
      chartAccounts,
      columnLabels: accountingColumnLabels,
      columnWidths: DefaultDisbursementEntryColumnWidths,
      ewtOptions,
      expenseAccounts: disbursementAccounts,
      isReadonly,
      onAccountTitleLookupOpen: handleAccountTitleLookupOpen,
      onAddPartyName,
      onTaxLookupOpen: handleTaxLookupOpen,
      onUpdateEntry,
      onUpdateEntryFields,
      partyOptions,
      responsibilityCenterOptions,
      taxCodes,
      vatOptions,
    };
    return {
      detailColumns: createDisbursementAccountingEntryColumns(columnParams),
      accountingColumns: createDisbursementAccountingEntryColumns({ ...columnParams, isReadonly: true }),
    };
  }, [
    accountingColumnLabels,
    bankAccount,
    canAddPartyName,
    chartAccounts,
    ewtOptions,
    disbursementAccounts,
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
  ]);

  return (
    <div className="grid gap-5">
      <DisbursementVoucherDetailEntryTable
        accountingColumns={detailColumns}
        canAddDisbursementType={canAddDisbursementType}
        canAddResponsibilityCenter={canAddResponsibilityCenter}
        errors={errors}
        ewtOptions={ewtOptions}
        disbursementAccounts={disbursementAccounts}
        expenseRows={expenseRows}
        isDebitMemo={isDebitMemo}
        isMultiCheckNumber={isMultiCheckNumber}
        isReadonly={isReadonly}
        title="Disbursement Details"
        onAddEntries={onAddEntries}
        onAddDisbursementType={onAddDisbursementType}
        onAddResponsibilityCenter={onAddResponsibilityCenter}
        onClearEntries={onClearEntries}
        onDisbursementTypeLookupOpen={handleDisbursementTypeLookupOpen}
        onDuplicateEntry={onDuplicateEntry}
        onInsertEntry={onInsertEntry}
        onMoveEntry={onMoveEntry}
        onRemoveEntry={onRemoveEntry}
        onResponsibilityCenterLookupOpen={handleResponsibilityCenterLookupOpen}
        onTaxLookupOpen={handleTaxLookupOpen}
        responsibilityCenterOptions={responsibilityCenterOptions}
        taxCodes={taxCodes}
        updateExpenseEntryFields={updateExpenseEntryFields}
        vatOptions={vatOptions}
      />
      <CashDisbursementTotalsSection
        number={5}
        title="Disbursement Voucher Totals"
        currency={currency}
        rows={[
          { label: "Subtotal (Gross Amount)", amount: getExpenseEntryColumnTotal(expenseRows, "amount") },
          { label: "Net of VAT", amount: getExpenseEntryColumnTotal(expenseRows, "netAmount") },
          { label: "Input VAT", amount: getExpenseEntryColumnTotal(expenseRows, "vatAmount") },
          { label: "Less: Withholding Tax", amount: getExpenseEntryColumnTotal(expenseRows, "atcAmount"), deduction: true },
        ]}
        totalLabel="Amount for Disbursement"
        totalAmount={getExpenseEntryColumnTotal(expenseRows, "disburseAmount")}
      />
      <DisbursementVoucherAccountingEntryTable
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
