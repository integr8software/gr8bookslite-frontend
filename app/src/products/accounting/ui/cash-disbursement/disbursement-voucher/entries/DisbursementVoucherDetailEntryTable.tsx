import { useMemo } from "react";
import {
  DefaultExpenseEntryColumnOrder,
  DefaultExpenseEntryColumnWidths,
  DefaultVisibleExpenseEntryColumnOrder,
  DisbursementVoucherDetailTablePreferencesStorageKey,
  ExpenseEntryColumnLabels,
  MultiCheckColumnIds,
  ProtectedExpenseEntryColumnIds,
} from "@/app/src/products/accounting/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import {
  getDisbursementEntryExportCell,
  getExpenseEntryColumnTotal,
  isExpenseEntryColumnId,
} from "@/app/src/products/accounting/data/cash-disbursement/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { createBlankDisbursementLineEntry } from "@/app/src/products/accounting/data/cash-disbursement/disbursement-voucher/DisbursementVoucherData";
import { useDataEntryTablePreferences } from "@/app/src/shared/hooks/module/useDataEntryTablePreferences";
import type {
  DisbursementVoucherDetailEntryTableProps,
  ExpenseEntryColumnId,
} from "@/app/src/products/accounting/types/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import { createDisbursementExpenseEntryColumns } from "@/app/src/products/accounting/ui/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherEntryColumns";
import { ModuleDataEntry } from "@/app/src/products/accounting/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@/app/src/products/accounting/ui/editable-entry-tables/ModuleDataEntry";
import { formatAmount } from "@/app/src/shared/utils/currency.util";

export function DisbursementVoucherDetailEntryTable({
  accountingColumns,
  canAddDisbursementType,
  canAddResponsibilityCenter,
  errors,
  ewtOptions,
  disbursementAccounts,
  expenseRows,
  isDebitMemo,
  isMultiCheckNumber,
  isReadonly,
  lineErrors,
  title = "",
  onAddEntries,
  onAddDisbursementType,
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
    handleMoveColumn: moveColumn,
    handleToggleColumnVisibility: toggleColumnVisibility,
    handleUpdateColumnHeader: updateColumnHeader,
    handleUpdateColumnWidth: updateColumnWidth,
    handleFitColumnWidth: fitColumnWidth,
    handleResetColumns,
  } = useDataEntryTablePreferences<ExpenseEntryColumnId>({
    storageKey: DisbursementVoucherDetailTablePreferencesStorageKey,
    defaultColumnOrder: DefaultExpenseEntryColumnOrder,
    defaultVisibleColumnIds: DefaultVisibleExpenseEntryColumnOrder,
    defaultColumnWidths: DefaultExpenseEntryColumnWidths,
    defaultColumnLabels: defaultExpenseColumnLabels,
    protectedColumnIds: ProtectedExpenseEntryColumnIds,
  });
  const displayColumnLabels = useMemo(
    () => ["Maintenance Type", "Expense/Disbursement Type"].includes(expenseColumnLabels.disbursementType)
      ? { ...expenseColumnLabels, disbursementType: "Disbursement Type" }
      : expenseColumnLabels,
    [expenseColumnLabels],
  );

  const hasMultiCheckNumberColumn = Boolean(isMultiCheckNumber);
  const visibleExpenseColumnOrder = expenseColumnOrder.filter((columnId) =>
    MultiCheckColumnIds.has(columnId) ? hasMultiCheckNumberColumn : visibleExpenseColumnIds.includes(columnId),
  );

  const allExpenseColumns = useMemo(
    () =>
      createDisbursementExpenseEntryColumns({
        accountingColumns,
        canAddDisbursementType,
        canAddResponsibilityCenter,
        ewtOptions,
        disbursementAccounts,
        expenseColumnLabels: displayColumnLabels,
        expenseColumnWidths,
        isReadonly,
        lineErrors,
        onAddDisbursementType,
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
      canAddDisbursementType,
      canAddResponsibilityCenter,
      ewtOptions,
      disbursementAccounts,
      displayColumnLabels,
      expenseColumnWidths,
      isReadonly,
      lineErrors,
      onAddDisbursementType,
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
        .map((columnId, index) => {
          const col = allExpenseColumns[columnId];
          if (!col) return null;
          return {
            ...col,
            header: displayColumnLabels[columnId] || col.header,
            stickyLeft: index < 2,
            width: expenseColumnWidths[columnId] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [allExpenseColumns, displayColumnLabels, expenseColumnWidths, visibleExpenseColumnOrder],
  );

  const expenseColumnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      expenseColumnOrder
        .filter((columnId) => (MultiCheckColumnIds.has(columnId) ? hasMultiCheckNumberColumn : true))
        .map((columnId) => ({
          id: columnId,
          isHideable: !ProtectedExpenseEntryColumnIds.has(columnId),
          isVisible: MultiCheckColumnIds.has(columnId) ? hasMultiCheckNumberColumn : visibleExpenseColumnIds.includes(columnId),
          label: displayColumnLabels[columnId],
          width: expenseColumnWidths[columnId],
        })),
    [displayColumnLabels, expenseColumnOrder, expenseColumnWidths, hasMultiCheckNumberColumn, visibleExpenseColumnIds],
  );

  function handleMoveColumn(fromId: string, toId: string) {
    if (isExpenseEntryColumnId(fromId) && isExpenseEntryColumnId(toId)) {
      moveColumn(fromId, toId);
    }
  }

  function handleToggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (isExpenseEntryColumnId(columnId)) {
      toggleColumnVisibility(columnId, isVisible);
    }
  }

  function handleUpdateColumnHeader(columnId: string, header: string) {
    if (isExpenseEntryColumnId(columnId)) {
      updateColumnHeader(columnId, header);
    }
  }

  function handleUpdateColumnWidth(columnId: string, width: number) {
    if (isExpenseEntryColumnId(columnId)) {
      updateColumnWidth(columnId, width);
    }
  }

  function handleFitColumnWidth(columnId: string) {
    if (isExpenseEntryColumnId(columnId)) {
      fitColumnWidth(columnId, expenseRows, (entry) => getDisbursementEntryExportCell(entry, columnId));
    }
  }

  return (
    <ModuleDataEntry
      sectionNumber={4}
      integratedHeader
      collapsible
      collapseOnHeaderClick
      autoGrow
      addButtonLabel="Add Entry"
      isRowNumberColumnFixed
      title={title}
      emptyRowLabel="row"
      error={errors.lineEntries}
      columns={expenseColumns}
      columnOptions={expenseColumnOptions}
      rows={expenseRows}
      canConfigureColumnsWhenReadonly
      isDraggable={false}
      isReadonly={isReadonly}
      onAddRows={onAddEntries}
      onClearRow={(rowId) => updateExpenseEntryFields(rowId, createBlankDisbursementLineEntry({ id: rowId }))}
      onClearRows={onClearEntries}
      onDuplicateRow={onDuplicateEntry}
      onInsertRow={onInsertEntry}
      onMoveRow={onMoveEntry}
      onRemoveRow={onRemoveEntry}
      onAutoColumnWidth={handleFitColumnWidth}
      onFitColumnWidth={handleFitColumnWidth}
      onMoveColumn={handleMoveColumn}
      onResetColumns={handleResetColumns}
      onToggleColumnVisibility={handleToggleColumnVisibility}
      onUpdateColumnHeader={handleUpdateColumnHeader}
      onUpdateColumnWidth={handleUpdateColumnWidth}
      summaryRowHeader="Totals"
      summaryCells={{
        amount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "amount")),
        ewtAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "ewtAmount")),
        netAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "netAmount")),
        disburseAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "disburseAmount")),
        vatAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "vatAmount")),
      }}
    />
  );
}
