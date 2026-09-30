import { useMemo } from "react";
import {
  DefaultDisbursementEntryColumnOrder,
  DefaultDisbursementEntryColumnWidths,
  DefaultVisibleDisbursementEntryColumnOrder,
  DisbursementEntryColumnLabels,
  DisbursementVoucherAccountingTablePreferencesStorageKey,
  MultiCheckColumnIds,
  ProtectedDisbursementEntryColumnIds,
} from "@/app/src/constants/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryConstants";
import {
  getDisbursementEntryExportCell,
  isDisbursementEntryColumnId,
} from "@/app/src/data/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherAccountingEntryData";
import { useDataEntryTablePreferences } from "@/app/src/hooks/shared/module/useDataEntryTablePreferences";
import type {
  DisbursementEntryColumnId,
  DisbursementVoucherAccountingEntryTableProps,
} from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherDataEntryTypes";
import { ModuleDataEntry } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import { formatAmount } from "@/app/src/utils/currency.util";
import { joinClasses } from "@/app/src/utils/string.util";

export function DisbursementVoucherAccountingEntryTable({
  accountingColumns,
  accountingRows,
  errors,
  isDebitMemo,
  isMultiCheckNumber,
  isReadonly,
  title,
  onAddEntries,
  onClearEntries,
  onDuplicateEntry,
  onInsertEntry,
  onMoveEntry,
  onRemoveEntry,
  totalCredit = 0,
  totalDebit = 0,
  variance = 0,
}: DisbursementVoucherAccountingEntryTableProps) {
  const defaultAccountingColumnLabels = useMemo(() => {
    if (!isDebitMemo) return DisbursementEntryColumnLabels;
    return {
      ...DisbursementEntryColumnLabels,
      checkNo: "Debit Memo No.",
      checkDate: "Debit Memo Date",
      checkStatus: "Debit Memo Status",
    };
  }, [isDebitMemo]);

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
  } = useDataEntryTablePreferences<DisbursementEntryColumnId>({
    storageKey: DisbursementVoucherAccountingTablePreferencesStorageKey,
    defaultColumnOrder: DefaultDisbursementEntryColumnOrder,
    defaultVisibleColumnIds: DefaultVisibleDisbursementEntryColumnOrder,
    defaultColumnWidths: DefaultDisbursementEntryColumnWidths,
    defaultColumnLabels: defaultAccountingColumnLabels,
    protectedColumnIds: ProtectedDisbursementEntryColumnIds,
  });

  const hasMultiCheckNumberColumn = Boolean(isMultiCheckNumber);
  const visibleAccountingColumnOrder = accountingColumnOrder.filter((columnId) =>
    MultiCheckColumnIds.has(columnId) ? hasMultiCheckNumberColumn : visibleAccountingColumnIds.includes(columnId),
  );

  const columns = useMemo(
    () =>
      visibleAccountingColumnOrder
        .map((columnId) => {
          const col = accountingColumns?.[columnId];
          if (!col) return null;
          return {
            ...col,
            header: accountingColumnLabels[columnId] || col.header,
            width: accountingColumnWidths[columnId] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [accountingColumns, accountingColumnLabels, accountingColumnWidths, visibleAccountingColumnOrder],
  );

  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      accountingColumnOrder
        .filter((columnId) => (MultiCheckColumnIds.has(columnId) ? hasMultiCheckNumberColumn : true))
        .map((columnId) => ({
          id: columnId,
          isHideable: !ProtectedDisbursementEntryColumnIds.has(columnId),
          isVisible: MultiCheckColumnIds.has(columnId) ? hasMultiCheckNumberColumn : visibleAccountingColumnIds.includes(columnId),
          label: accountingColumnLabels[columnId],
          width: accountingColumnWidths[columnId],
        })),
    [accountingColumnLabels, accountingColumnOrder, accountingColumnWidths, hasMultiCheckNumberColumn, visibleAccountingColumnIds],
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
    <ModuleDataEntry collapsible collapseOnHeaderClick
      addButtonLabel="Add Entry"
      sectionNumber={4}
      title={title}
      emptyRowLabel="entry"
      error={errors.lineEntries}
      footerDetails={
        <span
          className={joinClasses(
            "text-sm font-semibold",
            computedVariance > 0.005 ? "text-coralpink" : "text-emerald-600",
          )}
        >
          Variance: {formatAmount(computedVariance)}
        </span>
      }
      columns={columns}
      columnOptions={columnOptions}
      rows={orderedAccountingRows}
      canConfigureColumnsWhenReadonly
      isDraggable={!isReadonly}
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


