import { useCallback, useMemo } from "react";
import {
  DefaultDisbursementEntryColumnWidths,
  DisbursementEntryColumnLabels,
} from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import {
  applyVoucherPartyToEntryUpdates,
} from "@/app/src/data/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { useDisbursementVoucherEntryLookups } from "@/app/src/hooks/modules/cash-disbursement/disbursement-voucher/useDisbursementVoucherEntryLookups";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import type {
  VoucherDataEntryProps,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import type { DisbursementLineEntry } from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import { DisbursementVoucherAccountingEntryTable } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherAccountingEntryTable";
import { createDisbursementAccountingEntryColumns } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherEntryColumns";
import { DisbursementVoucherDetailEntryTable } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherDetailEntryTable";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

export function DisbursementVoucherEntrySection(props: VoucherDataEntryProps) {
  const {
    canAddDisbursementType,
    canAddPartyName,
    canAddResponsibilityCenter,
    defaultAccounts,
    entries,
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
      <ModuleSection number={4} title="Disbursement Details" flush collapsible>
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
      </ModuleSection>
      <ModuleSection number={5} title="Accounting Entries" flush collapsible>
        <DisbursementVoucherAccountingEntryTable
          accountingColumns={accountingColumns}
          accountingRows={entries}
          errors={errors}
          isDebitMemo={isDebitMemo}
          isMultiCheckNumber={isMultiCheckNumber}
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
      </ModuleSection>
    </div>
  );
}
