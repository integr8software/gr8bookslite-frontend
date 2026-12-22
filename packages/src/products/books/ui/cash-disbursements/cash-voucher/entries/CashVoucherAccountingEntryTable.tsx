import { isPaymentVoucherSourceLockedEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherCopyFromData";
import { useMemo } from "react";
import {
  CashVoucherAccountingTablePreferencesStorageKey,
  CashVoucherAccountingColumnLabels,
  CashVoucherDefaultAccountingColumnIds,
  CashVoucherAccountingColumnWidths,
  CashVoucherDefaultVisibleAccountingColumnIds,
  CashVoucherProtectedAccountingColumnIds,
  type CashVoucherAccountingTableColumnId,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import {
  getCashVoucherEntryColumnText,
  isCashVoucherEntryColumnId,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherAccountingEntryData";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type { CashVoucherAccountingEntryTableProps } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherDataEntryTypes";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

export function CashVoucherAccountingEntryTable({
  accountingColumns,
  accountingRows,
  errors,
  isReadonly,
  title,
  onAddEntries,
  onClearEntries,
  onDuplicateEntry,
  onInsertEntry,
  onMoveEntry,
  onRemoveEntry,
  sectionNumber = 6,
  totalCredit,
  totalDebit,
  variance,
}: CashVoucherAccountingEntryTableProps) {
  const {
    columnOrder: accountingColumnOrder,
    visibleColumnIds: visibleAccountingColumnIds,
    columnWidths: accountingColumnWidths,
    columnLabels: accountingColumnLabels,
    handleMoveColumn: moveColumn,
    handleToggleColumnVisibility: toggleColumnVisibility,
    handleUpdateColumnHeader: updateColumnHeader,
    handleUpdateColumnWidth: updateColumnWidth,
    handleFitColumnWidth: fitColumnWidth,
    handleResetColumns,
    manualWidthColumnIds,
  } = useDataEntryTablePreferences<CashVoucherAccountingTableColumnId>({
    storageKey: CashVoucherAccountingTablePreferencesStorageKey,
    defaultColumnOrder: CashVoucherDefaultAccountingColumnIds,
    defaultVisibleColumnIds: CashVoucherDefaultVisibleAccountingColumnIds,
    defaultColumnWidths: CashVoucherAccountingColumnWidths,
    defaultColumnLabels: CashVoucherAccountingColumnLabels,
    protectedColumnIds: CashVoucherProtectedAccountingColumnIds,
  });

  const visibleAccountingColumnOrder = accountingColumnOrder.filter((columnId) => visibleAccountingColumnIds.includes(columnId));

  const columns = useMemo(
    () =>
      visibleAccountingColumnOrder
        .map((columnId) => {
          const col = accountingColumns?.[columnId];
          if (!col) return null;
          return {
            ...col,
            preserveWidth: false,
            header: accountingColumnLabels[columnId],
            width: accountingColumnWidths[columnId] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [accountingColumns, accountingColumnLabels, accountingColumnWidths, visibleAccountingColumnOrder],
  );

  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      accountingColumnOrder.map((columnId) => ({
        id: columnId,
        isHideable: !CashVoucherProtectedAccountingColumnIds.has(columnId),
        isVisible: visibleAccountingColumnIds.includes(columnId),
        label: accountingColumnLabels[columnId],
        width: accountingColumnWidths[columnId],
      })),
    [accountingColumnLabels, accountingColumnOrder, accountingColumnWidths, visibleAccountingColumnIds],
  );

  function handleMoveColumn(fromId: string, toId: string) {
    if (isCashVoucherEntryColumnId(fromId) && isCashVoucherEntryColumnId(toId)) {
      moveColumn(fromId, toId);
    }
  }

  function handleToggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (isCashVoucherEntryColumnId(columnId)) {
      toggleColumnVisibility(columnId, isVisible);
    }
  }

  function handleUpdateColumnHeader(columnId: string, header: string) {
    if (isCashVoucherEntryColumnId(columnId)) {
      updateColumnHeader(columnId, header);
    }
  }

  function handleUpdateColumnWidth(columnId: string, width: number) {
    if (isCashVoucherEntryColumnId(columnId)) {
      updateColumnWidth(columnId, width);
    }
  }

  function handleFitColumnWidth(columnId: string) {
    if (isCashVoucherEntryColumnId(columnId)) {
      fitColumnWidth(columnId, accountingRows, (entry) => getCashVoucherEntryColumnText(entry, columnId));
    }
  }

  const computedDebit = totalDebit ?? accountingRows.reduce((sum, row) => sum + Number(row.debit || 0), 0);
  const computedCredit = totalCredit ?? accountingRows.reduce((sum, row) => sum + Number(row.credit || 0), 0);
  const computedVariance = variance ?? Math.abs(computedDebit - computedCredit);

  return (
    <ModuleDataEntry manualWidthColumnIds={manualWidthColumnIds} rowNumberColumnWidth={48} bordered
      isRowReadonly={isPaymentVoucherSourceLockedEntry}
      sectionNumber={sectionNumber}
      integratedHeader
      collapsible
      collapseOnHeaderClick
      hideAddButton
      autoGrow
      title={title}
      emptyRowLabel="row"
      error={errors.lineEntries}
      summaryEndContent={
        <span
          className={joinClasses(
            "text-sm font-semibold",
            computedVariance > 0.005 ? "text-coralpink" : "text-emerald-600",
          )}
        >
          Variance: {formatAmount(computedVariance)}
        </span>
      }
      summaryEndColumnId="credit"
      columns={columns}
      columnOptions={columnOptions}
      rows={accountingRows}
      canConfigureColumnsWhenReadonly
      isDraggable={false}
      isReadonly={isReadonly}
      onAddRows={onAddEntries ?? (() => undefined)}
      onClearRows={onClearEntries}
      onDuplicateRow={onDuplicateEntry ?? (() => undefined)}
      onInsertRow={onInsertEntry ?? (() => undefined)}
      onMoveRow={onMoveEntry ?? (() => undefined)}
      onRemoveRow={onRemoveEntry ?? (() => undefined)}
      onAutoColumnWidth={handleFitColumnWidth}
      onFitColumnWidth={handleFitColumnWidth}
      onMoveColumn={handleMoveColumn}
      onResetColumns={handleResetColumns}
      onToggleColumnVisibility={handleToggleColumnVisibility}
      onUpdateColumnHeader={handleUpdateColumnHeader}
      onUpdateColumnWidth={handleUpdateColumnWidth}
      summaryRowHeader="Totals"
      summaryCells={{
        debit: formatAmount(computedDebit),
        credit: formatAmount(computedCredit),
      }}
    />
  );
}


