import { isPaymentVoucherSourceLockedEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherCopyFromData";
import { useMemo } from "react";
import {
  CashVoucherDetailTablePreferencesStorageKey,
  CashVoucherCashAdvanceDetailTablePreferencesStorageKey,
  CashVoucherCashAdvanceDetailColumnIds,
  CashVoucherDefaultDetailColumnIds,
  CashVoucherDetailColumnWidths,
  CashVoucherCashAdvanceDetailColumnWidths,
  CashVoucherDefaultVisibleDetailColumnIds,
  CashVoucherDetailColumnLabels,
  CashVoucherFrozenDetailColumnIds,
  CashVoucherProtectedDetailColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import {
  getCashVoucherEntryColumnText,
  getExpenseEntryColumnTotal,
  isExpenseEntryColumnId,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherAccountingEntryData";
import { createBlankCashVoucherLineEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type { CashVoucherDetailEntryTableProps } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherDataEntryTypes";
import type { CashVoucherDetailColumnId } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import { createCashVoucherExpenseEntryColumns } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-voucher/entries/CashVoucherEntryColumns";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";

export function CashVoucherDetailEntryTable({
  sectionNumber = 4,
  headerActions,
  accountingColumns,
  canAddDisbursementType,
  canAddResponsibilityCenter,
  errors,
  ewtOptions,
  disbursementAccounts,
  expenseRows,
  fundName,
  isCashAdvanceFlow,
  isReadonly,
  lineErrors,
  title = "",
  onAddEntries,
  onAddDisbursementType,
  onAddResponsibilityCenter,
  onDisbursementTypeLookupOpen,
  onResponsibilityCenterLookupOpen,
  onTaxLookupOpen,
  onClearEntries,
  onDuplicateEntry,
  onInsertEntry,
  onMoveEntry,
  onRemoveEntry,
  responsibilityCenterOptions,
  taxCodes,
  updateExpenseEntryFields,
  vatOptions,
}: CashVoucherDetailEntryTableProps) {
  const defaultColumnLabels = useMemo(() => isCashAdvanceFlow ? { ...CashVoucherDetailColumnLabels, amount: "Amount" } : CashVoucherDetailColumnLabels, [isCashAdvanceFlow]);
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
  } = useDataEntryTablePreferences<CashVoucherDetailColumnId>({
    storageKey: isCashAdvanceFlow ? CashVoucherCashAdvanceDetailTablePreferencesStorageKey : CashVoucherDetailTablePreferencesStorageKey,
    defaultColumnOrder: CashVoucherDefaultDetailColumnIds,
    defaultVisibleColumnIds: isCashAdvanceFlow ? CashVoucherCashAdvanceDetailColumnIds : CashVoucherDefaultVisibleDetailColumnIds,
    defaultColumnWidths: isCashAdvanceFlow ? CashVoucherCashAdvanceDetailColumnWidths : CashVoucherDetailColumnWidths,
    defaultColumnLabels: defaultColumnLabels,
    protectedColumnIds: CashVoucherProtectedDetailColumnIds,
  });
  const displayColumnLabels = useMemo(
    () => ["Maintenance Type", "Expense/Disbursement Type"].includes(expenseColumnLabels.disbursementType)
      ? { ...expenseColumnLabels, disbursementType: "Disbursement Type" }
      : expenseColumnLabels,
    [expenseColumnLabels],
  );

  const expenseColumnOrder = useMemo(
    () => [
      ...savedExpenseColumnOrder.filter((id) => CashVoucherFrozenDetailColumnIds.has(id)),
      ...savedExpenseColumnOrder.filter((id) => !CashVoucherFrozenDetailColumnIds.has(id)),
    ],
    [savedExpenseColumnOrder],
  );

  const visibleExpenseColumnOrder = expenseColumnOrder.filter((columnId) => visibleExpenseColumnIds.includes(columnId));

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
      createCashVoucherExpenseEntryColumns({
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
            stickyLeft: CashVoucherFrozenDetailColumnIds.has(columnId),
            width: expenseColumnWidths[columnId] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [allExpenseColumns, displayColumnLabels, expenseColumnWidths, visibleExpenseColumnOrder],
  );

  const expenseColumnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      expenseColumnOrder.map((columnId) => ({
        id: columnId,
        isHideable: !CashVoucherProtectedDetailColumnIds.has(columnId),
        isVisible: visibleExpenseColumnIds.includes(columnId),
        label: displayColumnLabels[columnId],
        width: expenseColumnWidths[columnId],
      })),
    [displayColumnLabels, expenseColumnOrder, expenseColumnWidths, visibleExpenseColumnIds],
  );

  function handleMoveColumn(fromId: string, toId: string) {
    if (
      isExpenseEntryColumnId(fromId) &&
      isExpenseEntryColumnId(toId) &&
      CashVoucherFrozenDetailColumnIds.has(fromId) === CashVoucherFrozenDetailColumnIds.has(toId)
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
      fitColumnWidth(columnId, expenseRows, (entry) => getCashVoucherEntryColumnText(entry, columnId));
    }
  }

  return (
    <ModuleDataEntry rowNumberColumnWidth={48} bordered
      headerActions={headerActions}
      isRowReadonly={isPaymentVoucherSourceLockedEntry}
      sectionNumber={sectionNumber}
      integratedHeader
      collapsible
      collapseOnHeaderClick
      autoGrow
      fitColumnsToContainer
      addButtonLabel="Add Entry"
      // Copied Cash Advance references cannot gain or lose rows; use Discard to start over.
      hideAddButton={isCashAdvanceFlow}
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
      onClearRow={(rowId) => updateExpenseEntryFields(rowId, createBlankCashVoucherLineEntry({ id: rowId }))}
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
