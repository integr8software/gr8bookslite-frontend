import {
  getExpenseEntryColumnTotal,
  applyVoucherPartyToEntryUpdates,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherAccountingEntryData";

import { useCallback, useMemo } from "react";
import {
  DefaultDisbursementEntryColumnWidths,
  DisbursementEntryColumnLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherDataEntryConstants";

import { useDisbursementVoucherEntryLookups } from "@gr8books/frontend/products/books/hooks/cash-disbursements/disbursement-voucher/useDisbursementVoucherEntryLookups";
import { useAppStore } from "@gr8books/frontend/platform/hooks/app-shell/app/useAppStore";
import { useFundDetail } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundReferenceRow";
import type {
  VoucherDataEntryProps,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import type { DisbursementLineEntry } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import { DisbursementVoucherAccountingEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/entries/DisbursementVoucherAccountingEntryTable";
import { createDisbursementAccountingEntryColumns } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/entries/DisbursementVoucherEntryColumns";
import { DisbursementVoucherDetailEntryTable } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/entries/DisbursementVoucherDetailEntryTable";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import {
  DisbursementVoucherTotalsCustomizationKey,
  DisbursementVoucherTotalsAmountForDisbursementLabel,
  DisbursementVoucherTotalsRowLabels,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherConstants";
import { getDisbursementVoucherTotalsSummary } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { VoucherDetailImportPanel } from "@gr8books/frontend/products/books/ui/transactions/imports/VoucherDetailImportPanel";

export function DisbursementVoucherEntrySection(props: VoucherDataEntryProps) {
  const {
    sectionOffset = 0,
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
    paymentMethod,
    paymentTypeRecord,
    reimbursementJournalNo,
    reimbursementRemarks,
    responsibilityCenterOptions: liveResponsibilityCenterOptions,
    totalCredit,
    totalDebit,
  } = props;
  const variance = Math.abs(totalDebit - totalCredit);
  const activeCompanyId = useAppStore((state) => state.activeCompanyId);
  const fundName = useFundDetail(fundId)?.fundName;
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
  const totalsSummary = getDisbursementVoucherTotalsSummary({
    atcAmount: getExpenseEntryColumnTotal(expenseRows, "atcAmount"),
    netAmount: getExpenseEntryColumnTotal(expenseRows, "netAmount"),
    vatAmount: getExpenseEntryColumnTotal(expenseRows, "vatAmount"),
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
      reimbursementJournalNo,
      reimbursementRemarks,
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
    reimbursementJournalNo,
    reimbursementRemarks,
    responsibilityCenterOptions,
    taxCodes,
    vatOptions,
  ]);

  return (
    <div className="grid gap-5">
      <DisbursementVoucherDetailEntryTable
        sectionNumber={4 + sectionOffset}
        headerActions={<VoucherDetailImportPanel
          isReadonly={isReadonly}
          partyOptions={partyOptions}
          formPartyCode={partyCode}
          formPartyName={partyName}
          taxCodes={taxCodes}
          defaultAccounts={defaultAccounts as import("@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeTypes").DisbursementType[]}
          onImport={(imported) => {
            if (!props.onReplaceEntries) return;
            const current = entries.filter((entry) => entry.disbursementType || entry.debit || entry.credit || entry.particulars || entry.accountCode);
            props.onReplaceEntries([...current, ...imported]);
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
      {!isCashAdvanceFlow && <TransactionTotalsSummary
        customizationKey={DisbursementVoucherTotalsCustomizationKey}
        number={5}
        title="Disbursement Voucher Totals"
        rows={[
          { label: DisbursementVoucherTotalsRowLabels.grossAmount, value: formatDisbursementVoucherSummaryMoney(totalsSummary.grossAmount, currency) },
          { label: DisbursementVoucherTotalsRowLabels.netOfVat, value: formatDisbursementVoucherSummaryMoney(totalsSummary.netOfVat, currency) },
          { label: DisbursementVoucherTotalsRowLabels.vat, value: formatDisbursementVoucherSummaryMoney(totalsSummary.vatAmount, currency) },
          // Withholding is a deduction, so it shows in parentheses.
          {
            label: DisbursementVoucherTotalsRowLabels.withholding,
            value: formatDisbursementVoucherSummaryMoney(totalsSummary.withholdingAmount, currency, true),
          },
        ]}
        totalLabel={DisbursementVoucherTotalsAmountForDisbursementLabel}
        totalValue={formatDisbursementVoucherSummaryMoney(totalsSummary.netDisbursement, currency)}
        className="[&_h2]:text-black [&_dt]:text-black [&_dd]:text-black"
      />}
      <DisbursementVoucherAccountingEntryTable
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

function formatDisbursementVoucherSummaryMoney(amount: number | string, _currency: string, deduction = false) {
  return `${deduction ? "− " : ""}${formatAmount(parseMoneyNumberInput(amount))}`;
}
