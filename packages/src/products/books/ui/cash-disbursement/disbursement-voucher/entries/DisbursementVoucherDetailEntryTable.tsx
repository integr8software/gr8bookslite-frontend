import { isPaymentVoucherSourceLockedEntry } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherCopyFromData";
import { useMemo } from "react";
import {
  DefaultExpenseEntryColumnOrder,
  DefaultExpenseEntryColumnWidths,
  DefaultVisibleExpenseEntryColumnOrder,
  DisbursementVoucherDetailTablePreferencesStorageKey,
  ExpenseEntryColumnLabels,
  MultiCheckColumnIds,
  ProtectedExpenseEntryColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import {
  getDisbursementEntryExportCell,
  getExpenseEntryColumnTotal,
  isExpenseEntryColumnId,
} from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { createBlankDisbursementLineEntry } from "@gr8books/frontend/products/books/data/cash-disbursement/disbursement-voucher/DisbursementVoucherData";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type {
  DisbursementVoucherDetailEntryTableProps,
  ExpenseEntryColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import { createDisbursementExpenseEntryColumns } from "@gr8books/frontend/products/books/ui/cash-disbursement/disbursement-voucher/entries/DisbursementVoucherEntryColumns";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

export function DisbursementVoucherDetailEntryTable({
  accountingColumns,
  canAddDisbursementType,
  canAddResponsibilityCenter,
  errors,
  ewtOptions,
  disbursementAccounts,
  expenseRows,
  isDebitMemo,
  isCashAdvanceFlow,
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
  const visibleExpenseColumnOrder = isCashAdvanceFlow
    ? (["partyName", "disbursementType", "amount", "particulars", "refId"] as ExpenseEntryColumnId[])
    : expenseColumnOrder.filter((columnId) =>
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
        .map((columnId, index) => {
          const col = allExpenseColumns[columnId];
          if (!col) return null;
          return {
            ...col,
            header: isCashAdvanceFlow && columnId === "amount" ? "Amount" : displayColumnLabels[columnId] || col.header,
            stickyLeft: index < 2,
            width: expenseColumnWidths[columnId] ?? col.width,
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
    <ModuleDataEntry bordered
      isRowReadonly={isPaymentVoucherSourceLockedEntry}
      sectionNumber={4}
      integratedHeader
      collapsible
      collapseOnHeaderClick
      autoGrow
      fitColumnsToContainer
      rowNumberColumnWidth={48}
      addButtonLabel="Add Entry"
      isRowNumberColumnFixed
      title={title}
      emptyRowLabel="row"
      error={errors.lineEntries}
      columns={expenseColumns}
      columnOptions={isCashAdvanceFlow ? undefined : expenseColumnOptions}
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
      onMoveColumn={isCashAdvanceFlow ? undefined : handleMoveColumn}
      onResetColumns={handleResetColumns}
      onToggleColumnVisibility={isCashAdvanceFlow ? undefined : handleToggleColumnVisibility}
      onUpdateColumnHeader={isCashAdvanceFlow ? undefined : handleUpdateColumnHeader}
      onUpdateColumnWidth={handleUpdateColumnWidth}
      summaryRowHeader="Totals"
      summaryCells={{
        amount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "amount")),
        atcAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "atcAmount")),
        netAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "netAmount")),
        disburseAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "disburseAmount")),
        vatAmount: formatAmount(getExpenseEntryColumnTotal(expenseRows, "vatAmount")),
      }}
    />
  );
}
