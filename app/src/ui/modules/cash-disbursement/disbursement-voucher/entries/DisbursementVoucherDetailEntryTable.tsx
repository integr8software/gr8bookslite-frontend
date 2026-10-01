import { useMemo } from "react";
import {
  DefaultExpenseEntryColumnOrder,
  DefaultExpenseEntryColumnWidths,
  DefaultVisibleExpenseEntryColumnOrder,
  DisbursementVoucherDetailTablePreferencesStorageKey,
  ExpenseEntryColumnLabels,
  MultiCheckColumnIds,
} from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import { getExpenseEntryColumnTotal } from "@/app/src/data/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { useDataEntryTablePreferences } from "@/app/src/hooks/shared/module/useDataEntryTablePreferences";
import type {
  DisbursementVoucherDetailEntryTableProps,
  ExpenseEntryColumnId,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import { createDisbursementExpenseEntryColumns } from "@/app/src/ui/modules/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherEntryColumns";
import { ModuleUi2EntryTable } from "@/app/src/ui/shared/module/module-ui-2/ModuleUi2EntryTable";
import { formatAmount } from "@/app/src/utils/currency.util";

export function DisbursementVoucherDetailEntryTable({
  accountingColumns,
  canAddExpenseType,
  canAddResponsibilityCenter,
  errors,
  ewtOptions,
  expenseAccounts,
  expenseRows,
  isDebitMemo,
  isMultiCheckNumber,
  isReadonly,
  lineErrors,
  title = "",
  onAddEntries,
  onAddExpenseType,
  onAddResponsibilityCenter,
  onClearEntries,
  onDisbursementTypeLookupOpen,
  onDuplicateEntry,
  onInsertEntry,
  onMoveEntry,
  onRemoveEntry,
  onResponsibilityCenterLookupOpen,
  onTaxLookupOpen,
  responsibilityCenterOptions,
  taxCodes,
  updateExpenseEntryFields,
  vatOptions,
}: DisbursementVoucherDetailEntryTableProps) {
  const defaultExpenseColumnLabels = useMemo(() => {
    if (!isDebitMemo) return ExpenseEntryColumnLabels;
    return {
      ...ExpenseEntryColumnLabels,
      checkNo: "Debit Memo No.",
      checkDate: "Debit Memo Date",
      checkStatus: "Debit Memo Status",
    };
  }, [isDebitMemo]);

  const {
    columnOrder: expenseColumnOrder,
    visibleColumnIds: visibleExpenseColumnIds,
    columnWidths: expenseColumnWidths,
    columnLabels: expenseColumnLabels,
  } = useDataEntryTablePreferences<ExpenseEntryColumnId>({
    storageKey: DisbursementVoucherDetailTablePreferencesStorageKey,
    defaultColumnOrder: DefaultExpenseEntryColumnOrder,
    defaultVisibleColumnIds: DefaultVisibleExpenseEntryColumnOrder,
    defaultColumnWidths: DefaultExpenseEntryColumnWidths,
    defaultColumnLabels: defaultExpenseColumnLabels,
  });

  const hasMultiCheckNumberColumn = Boolean(isMultiCheckNumber);
  const visibleExpenseColumnOrder = expenseColumnOrder.filter((columnId) =>
    MultiCheckColumnIds.has(columnId) ? hasMultiCheckNumberColumn : visibleExpenseColumnIds.includes(columnId),
  );

  const allExpenseColumns = useMemo(
    () =>
      createDisbursementExpenseEntryColumns({
        accountingColumns,
        canAddExpenseType,
        canAddResponsibilityCenter,
        ewtOptions,
        expenseAccounts,
        expenseColumnLabels,
        expenseColumnWidths,
        isReadonly,
        lineErrors,
        onAddExpenseType,
        onAddResponsibilityCenter,
        onDisbursementTypeLookupOpen,
        onResponsibilityCenterLookupOpen,
        onTaxLookupOpen,
        responsibilityCenterOptions,
        taxCodes,
        updateExpenseEntryFields,
        vatOptions,
      }),
    [
      accountingColumns,
      canAddExpenseType,
      canAddResponsibilityCenter,
      ewtOptions,
      expenseAccounts,
      expenseColumnLabels,
      expenseColumnWidths,
      isReadonly,
      lineErrors,
      onAddExpenseType,
      onAddResponsibilityCenter,
      onDisbursementTypeLookupOpen,
      onResponsibilityCenterLookupOpen,
      onTaxLookupOpen,
      responsibilityCenterOptions,
      taxCodes,
      updateExpenseEntryFields,
      vatOptions,
    ],
  );

  const expenseColumns = useMemo(
    () =>
      visibleExpenseColumnOrder
        .map((columnId) => {
          const col = allExpenseColumns[columnId];
          if (!col) return null;
          return {
            ...col,
            header: expenseColumnLabels[columnId] || col.header,
            width: expenseColumnWidths[columnId] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [allExpenseColumns, expenseColumnLabels, expenseColumnWidths, visibleExpenseColumnOrder],
  );

  return (
    <div className="grid gap-3">
      {title}
      <ModuleUi2EntryTable
        tableTitle="Disbursement Details"
        columns={expenseColumns}
        rows={expenseRows}
        error={errors.lineEntries}
        isReadonly={isReadonly}
        onAddRows={onAddEntries}
        onRemoveRows={onRemoveEntry ? (ids) => ids.forEach((id) => onRemoveEntry(id)) : undefined}
        debitTotal="0.00"
        creditTotal="0.00"
        variance="0.00"
        summaryItems={[
          { label: "Net Amount", value: formatAmount(getExpenseEntryColumnTotal(expenseRows, "netAmount")) },
          { label: "Tax Amount", value: formatAmount(getExpenseEntryColumnTotal(expenseRows, "vatAmount")) },
          { label: "Disbursement", value: formatAmount(getExpenseEntryColumnTotal(expenseRows, "disburseAmount")) },
        ]}
      />
    </div>
  );
}
