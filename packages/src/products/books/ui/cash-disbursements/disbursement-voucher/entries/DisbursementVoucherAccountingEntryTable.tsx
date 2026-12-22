import { isPaymentVoucherSourceLockedEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherCopyFromData";
import { useMemo } from "react";
import {
  DefaultDisbursementEntryColumnOrder,
  DefaultDisbursementEntryColumnWidths,
  DefaultVisibleDisbursementEntryColumnOrder,
  DisbursementEntryColumnLabels,
  DisbursementVoucherAccountingTablePreferencesStorageKey,
  MultiCheckColumnIds,
  ProtectedDisbursementEntryColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import {
  getDisbursementEntryExportCell,
  isDisbursementEntryColumnId,
} from "@gr8books/frontend/products/books/data/cash-disbursements/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type {
  DisbursementEntryColumnId,
  DisbursementVoucherAccountingEntryTableProps,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

export function DisbursementVoucherAccountingEntryTable({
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
  totalCredit = 0,
  totalDebit = 0,
  variance = 0,
}: DisbursementVoucherAccountingEntryTableProps) {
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
  } = useDataEntryTablePreferences<DisbursementEntryColumnId>({
    storageKey: DisbursementVoucherAccountingTablePreferencesStorageKey,
    defaultColumnOrder: DefaultDisbursementEntryColumnOrder,
    defaultVisibleColumnIds: DefaultVisibleDisbursementEntryColumnOrder,
    defaultColumnWidths: DefaultDisbursementEntryColumnWidths,
    defaultColumnLabels: DisbursementEntryColumnLabels,
    protectedColumnIds: ProtectedDisbursementEntryColumnIds,
  });

  const visibleAccountingColumnOrder = accountingColumnOrder.filter((columnId) => visibleAccountingColumnIds.includes(columnId) && !MultiCheckColumnIds.has(columnId));

  const columns = useMemo(
    () =>
      visibleAccountingColumnOrder
        .map((columnId, index) => {
          const col = accountingColumns?.[columnId];
          if (!col) return null;
          return {
            ...col,
            preserveWidth: false,
            header: accountingColumnLabels[columnId],
            stickyLeft: index < 2,
            width: accountingColumnWidths[columnId] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [accountingColumns, accountingColumnLabels, accountingColumnWidths, visibleAccountingColumnOrder],
  );

  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      accountingColumnOrder
        .filter((columnId) => !MultiCheckColumnIds.has(columnId))
        .map((columnId) => ({
          id: columnId,
          isHideable: !ProtectedDisbursementEntryColumnIds.has(columnId),
          isVisible: visibleAccountingColumnIds.includes(columnId),
          label: accountingColumnLabels[columnId],
          width: accountingColumnWidths[columnId],
        })),
    [accountingColumnLabels, accountingColumnOrder, accountingColumnWidths, visibleAccountingColumnIds],
  );

  function handleMoveColumn(fromId: string, toId: string) {
    if (isDisbursementEntryColumnId(fromId) && isDisbursementEntryColumnId(toId)) {
      moveColumn(fromId, toId);
    }
  }

  function handleToggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (isDisbursementEntryColumnId(columnId)) {
      toggleColumnVisibility(columnId, isVisible);
    }
  }

  function handleUpdateColumnHeader(columnId: string, header: string) {
    if (isDisbursementEntryColumnId(columnId)) {
      updateColumnHeader(columnId, header);
    }
  }

  function handleUpdateColumnWidth(columnId: string, width: number) {
    if (isDisbursementEntryColumnId(columnId)) {
      updateColumnWidth(columnId, width);
    }
  }

  function handleFitColumnWidth(columnId: string) {
    if (isDisbursementEntryColumnId(columnId)) {
      fitColumnWidth(columnId, accountingRows, (entry) => getDisbursementEntryExportCell(entry, columnId));
    }
  }

  const computedDebit = totalDebit || accountingRows.reduce((sum, r) => sum + Number(r.debit || 0), 0);
  const computedCredit = totalCredit || accountingRows.reduce((sum, r) => sum + Number(r.credit || 0), 0);
  const computedVariance = variance !== undefined ? variance : Math.abs(computedDebit - computedCredit);
  const orderedAccountingRows = useMemo(
    () =>
      [...accountingRows].sort((first, second) => {
        const firstRank = Number(first.debit || 0) > 0 ? 0 : Number(first.credit || 0) > 0 ? 1 : 2;
        const secondRank = Number(second.debit || 0) > 0 ? 0 : Number(second.credit || 0) > 0 ? 1 : 2;
        return firstRank - secondRank;
      }),
    [accountingRows],
  );

  return (
    <ModuleDataEntry manualWidthColumnIds={manualWidthColumnIds} rowNumberColumnWidth={48} bordered
      isRowReadonly={isPaymentVoucherSourceLockedEntry}
      sectionNumber={sectionNumber}
      integratedHeader
      collapsible
      collapseOnHeaderClick
      hideAddButton
      autoGrow
      addButtonLabel="Add Entry"
      isRowNumberColumnFixed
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
      rows={orderedAccountingRows}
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


