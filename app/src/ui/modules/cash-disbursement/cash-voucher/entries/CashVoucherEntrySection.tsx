import { useCallback, useMemo } from "react";
import {
  CashVoucherAccountingColumnLabels,
  CashVoucherAccountingColumnWidths,
} from "@/app/src/constants/modules/cash-disbursement/cash-voucher/CashVoucherConstants";
import {
  applyVoucherPartyToEntryUpdates,
} from "@/app/src/data/modules/cash-disbursement/cash-voucher/CashVoucherAccountingEntryData";
import { useCashVoucherEntryLookups } from "@/app/src/hooks/modules/cash-disbursement/cash-voucher/useCashVoucherEntryLookups";
import { useAppStore } from "@/app/src/hooks/shared/app/useAppStore";
import type { VoucherDataEntryProps } from "@/app/src/types/modules/cash-disbursement/cash-voucher/CashVoucherDataEntryTypes";
import type { CashVoucherLineEntry } from "@/app/src/types/modules/cash-disbursement/cash-voucher/CashVoucherTypes";
import { CashVoucherAccountingEntryTable } from "@/app/src/ui/modules/cash-disbursement/cash-voucher/entries/CashVoucherAccountingEntryTable";
import { createCashVoucherAccountingEntryColumns } from "@/app/src/ui/modules/cash-disbursement/cash-voucher/entries/CashVoucherEntryColumns";
import { CashVoucherDetailEntryTable } from "@/app/src/ui/modules/cash-disbursement/cash-voucher/entries/CashVoucherDetailEntryTable";
import { ModuleSection } from "@/app/src/ui/shared/module/transaction-layout/ModuleSection";

export function CashVoucherEntrySection(props: VoucherDataEntryProps) {
  const {
    canAddDisbursementType,
    canAddPartyName,
    canAddResponsibilityCenter,
    entries,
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
      <ModuleSection number={4} title="Disbursement Details" flush collapsible>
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
      </ModuleSection>
      <ModuleSection number={5} title="Accounting Entries" flush collapsible>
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
      </ModuleSection>
    </div>
  );
}

