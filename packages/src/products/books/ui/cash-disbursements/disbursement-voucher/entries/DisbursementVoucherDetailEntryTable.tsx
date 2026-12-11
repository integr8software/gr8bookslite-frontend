import { isPaymentVoucherSourceLockedEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCopyFromData";
import { useMemo } from "react";
import {
  DefaultExpenseEntryColumnOrder,
  DefaultExpenseEntryColumnWidths,
  DisbursementVoucherCashAdvanceDetailColumnWidths,
  DefaultVisibleExpenseEntryColumnOrder,
  DisbursementVoucherDetailTablePreferencesStorageKey,
  DisbursementVoucherCashAdvanceAmountColumnWidth,
  DisbursementVoucherCashAdvanceDetailColumnIds,
  DisbursementVoucherCashAdvanceDetailTablePreferencesStorageKey,
  ExpenseEntryColumnLabels,
  MultiCheckColumnIds,
  DisbursementVoucherFrozenDetailColumnIds,
  ProtectedExpenseEntryColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import {
  getDisbursementEntryExportCell,
  getExpenseEntryColumnTotal,
  isExpenseEntryColumnId,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { createBlankDisbursementLineEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherData";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type {
  DisbursementVoucherDetailEntryTableProps,
  ExpenseEntryColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import { createDisbursementExpenseEntryColumns } from "@gr8books/frontend/products/books/ui/cash-disbursements/disbursement-voucher/entries/DisbursementVoucherEntryColumns";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

export function DisbursementVoucherDetailEntryTable({
  sectionNumber = 4,
  headerActions,
  accountingColumns,
  canAddDisbursementType,
  canAddResponsibilityCenter,
  errors,
  ewtOptions,
  disbursementAccounts,
  expenseRows,
  isDebitMemo,
  isCashAdvanceFlow,
  fundName,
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
    const labels = isCashAdvanceFlow ? { ...ExpenseEntryColumnLabels, amount: "Amount" } : ExpenseEntryColumnLabels;
    if (!isDebitMemo) return labels;
    return {
      ...labels,
      checkNo: "Debit Memo No.",
      checkDate: "Debit Memo Date",
      checkStatus: "Debit Memo Status",
    };
  }, [isDebitMemo, isCashAdvanceFlow]);

  const {
    columnOrder: savedExpenseColumnOrder,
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
    storageKey: isCashAdvanceFlow ? DisbursementVoucherCashAdvanceDetailTablePreferencesStorageKey : DisbursementVoucherDetailTablePreferencesStorageKey,
    defaultColumnOrder: DefaultExpenseEntryColumnOrder,
    defaultVisibleColumnIds: isCashAdvanceFlow ? DisbursementVoucherCashAdvanceDetailColumnIds : DefaultVisibleExpenseEntryColumnOrder,
    defaultColumnWidths: isCashAdvanceFlow ? DisbursementVoucherCashAdvanceDetailColumnWidths : DefaultExpenseEntryColumnWidths,
    defaultColumnLabels: defaultExpenseColumnLabels,
    protectedColumnIds: ProtectedExpenseEntryColumnIds,
  });
  const displayColumnLabels = useMemo(
    () => ["Maintenance Type", "Expense/Disbursement Type"].includes(expenseColumnLabels.disbursementType)
      ? { ...expenseColumnLabels, disbursementType: "Disbursement Type" }
      : expenseColumnLabels,
    [expenseColumnLabels],
  );

  const expenseColumnOrder = useMemo(
    () => [
      ...savedExpenseColumnOrder.filter((id) => DisbursementVoucherFrozenDetailColumnIds.has(id)),
      ...savedExpenseColumnOrder.filter((id) => !DisbursementVoucherFrozenDetailColumnIds.has(id)),
    ],
    [savedExpenseColumnOrder],
  );

  const hasMultiCheckNumberColumn = Boolean(isMultiCheckNumber);
  const visibleExpenseColumnOrder = expenseColumnOrder.filter((columnId) =>
        MultiCheckColumnIds.has(columnId) ? hasMultiCheckNumberColumn : visibleExpenseColumnIds.includes(columnId),
      );

  const visibleLineErrors = useMemo(() => {
    if (!isCashAdvanceFlow || isReadonly || !errors.lineEntries) return lineErrors;
    return Object.fromEntries(expenseRows.map((entry) => [entry.id, {
      ...lineErrors?.[entry.id],
      ...(!entry.accountCode.trim() || !entry.accountName.trim() ? { accountCode: errors.lineEntries } : {}),
      ...(entry.debit <= 0 && entry.credit <= 0 ? { amount: errors.lineEntries } : {}),
    }]));
  }, [errors.lineEntries, expenseRows, isCashAdvanceFlow, isReadonly, lineErrors]);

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
        fundName,
        isCashAdvanceFlow,
        isReadonly,
        lineErrors: visibleLineErrors,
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
      fundName,
      isCashAdvanceFlow,
      isReadonly,
      visibleLineErrors,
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
        .map((columnId) => {
          const col = allExpenseColumns[columnId];
          if (!col) return null;
          return {
            ...col,
            header: displayColumnLabels[columnId] || col.header,
            stickyLeft: DisbursementVoucherFrozenDetailColumnIds.has(columnId),
            width: isCashAdvanceFlow && columnId === "amount"
              ? Math.max(expenseColumnWidths[columnId] ?? col.width, DisbursementVoucherCashAdvanceAmountColumnWidth)
              : expenseColumnWidths[columnId] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [allExpenseColumns, displayColumnLabels, expenseColumnWidths, isCashAdvanceFlow, visibleExpenseColumnOrder],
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
          width: isCashAdvanceFlow && columnId === "amount"
            ? Math.max(expenseColumnWidths[columnId], DisbursementVoucherCashAdvanceAmountColumnWidth)
            : expenseColumnWidths[columnId],
        })),
    [displayColumnLabels, expenseColumnOrder, expenseColumnWidths, hasMultiCheckNumberColumn, visibleExpenseColumnIds, isCashAdvanceFlow],
  );

  function handleMoveColumn(fromId: string, toId: string) {
    if (
      isExpenseEntryColumnId(fromId) &&
      isExpenseEntryColumnId(toId) &&
      DisbursementVoucherFrozenDetailColumnIds.has(fromId) === DisbursementVoucherFrozenDetailColumnIds.has(toId)
    ) {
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
    <ModuleDataEntry bordered
      headerActions={headerActions}
      isRowReadonly={isPaymentVoucherSourceLockedEntry}
      sectionNumber={sectionNumber}
      integratedHeader
      collapsible
      collapseOnHeaderClick
      autoGrow
      fitColumnsToContainer
      rowNumberColumnWidth={48}
      addButtonLabel="Add Entry"
      // Copied Cash Advance references cannot gain or lose rows; use Discard to start over.
      hideAddButton={isCashAdvanceFlow}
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
      onClearRows={isCashAdvanceFlow ? undefined : onClearEntries}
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
        grossAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "grossAmount")),
        atcAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "atcAmount")),
        netAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "netAmount")),
        disburseAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "disburseAmount")),
        vatAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "vatAmount")),
      }}
    />
  );
}
