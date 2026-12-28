import { useMemo } from "react";
import {
  RevolvingFundAccountingColumnLabels,
  RevolvingFundAccountingColumnWidths,
  RevolvingFundAccountingTablePreferencesStorageKey,
  RevolvingFundDefaultAccountingColumnIds,
  RevolvingFundDefaultVisibleAccountingColumnIds,
  RevolvingFundProtectedAccountingColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import {
  formatRevolvingFundAmount,
  combineRevolvingFundCashAccountingEntries,
  RevolvingFundCashAccountCode,
  RevolvingFundCashAccountTitle,
  sortRevolvingFundAccountingEntries,
} from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund/RevolvingFundData";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type {
  RevolvingFundAccountingColumnId,
  RevolvingFundAccountingEntryTableProps,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import { createRevolvingFundAccountingColumns } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund/entries/RevolvingFundEntryColumns";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function RevolvingFundAccountingEntryTable({
  rows,
  title,
  totalCredit,
  totalDebit,
  variance,
}: RevolvingFundAccountingEntryTableProps) {
  const {
    columnOrder,
    visibleColumnIds,
    columnWidths,
    columnLabels,
    handleMoveColumn: moveColumn,
    handleToggleColumnVisibility: toggleColumnVisibility,
    handleUpdateColumnHeader: updateColumnHeader,
    handleUpdateColumnWidth: updateColumnWidth,
    handleFitColumnWidth: fitColumnWidth,
    handleResetColumns,
    manualWidthColumnIds,
  } = useDataEntryTablePreferences<RevolvingFundAccountingColumnId>({
    storageKey: RevolvingFundAccountingTablePreferencesStorageKey,
    defaultColumnOrder: RevolvingFundDefaultAccountingColumnIds,
    defaultVisibleColumnIds: RevolvingFundDefaultVisibleAccountingColumnIds,
    defaultColumnWidths: RevolvingFundAccountingColumnWidths,
    defaultColumnLabels: RevolvingFundAccountingColumnLabels,
    protectedColumnIds: RevolvingFundProtectedAccountingColumnIds,
  });

  const allColumns = useMemo(() => createRevolvingFundAccountingColumns(columnLabels, columnWidths), [columnLabels, columnWidths]);

  const columns = useMemo(
    () =>
      columnOrder
        .filter((columnId) => visibleColumnIds.includes(columnId))
        .map((columnId) => {
          const col = allColumns[columnId];
          if (!col) return null;
          return {
            ...col,
            header: columnLabels[columnId] || col.header,
            width: columnWidths[columnId] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [allColumns, columnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columnOrder.map((columnId) => ({
        id: columnId,
        isHideable: !RevolvingFundProtectedAccountingColumnIds.has(columnId),
        isVisible: visibleColumnIds.includes(columnId),
        label: columnLabels[columnId],
        width: columnWidths[columnId],
      })),
    [columnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  function handleMoveColumn(fromId: string, toId: string) {
    if (isAccountingColumnId(fromId) && isAccountingColumnId(toId)) {
      moveColumn(fromId, toId);
    }
  }

  function handleToggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (isAccountingColumnId(columnId)) {
      toggleColumnVisibility(columnId, isVisible);
    }
  }

  function handleUpdateColumnHeader(columnId: string, header: string) {
    if (isAccountingColumnId(columnId)) {
      updateColumnHeader(columnId, header);
    }
  }

  function handleUpdateColumnWidth(columnId: string, width: number) {
    if (isAccountingColumnId(columnId)) {
      updateColumnWidth(columnId, width);
    }
  }

  function handleFitColumnWidth(columnId: string) {
    if (isAccountingColumnId(columnId)) {
      fitColumnWidth(columnId, rows);
    }
  }

  const effectiveRows = useMemo(() => {
    if (rows.length === 0) {
      return [
        {
          id: "pcf-accounting-default-1",
          accountCode: RevolvingFundCashAccountCode,
          accountTitle: RevolvingFundCashAccountTitle,
          debit: "0.00",
          credit: "0.00",
          partyCode: "",
          partyName: "",
          particulars: "",
        },
      ];
    }
    return combineRevolvingFundCashAccountingEntries(sortRevolvingFundAccountingEntries(rows));
  }, [rows]);

  return (
    <ModuleDataEntry manualWidthColumnIds={manualWidthColumnIds} rowNumberColumnWidth={48} bordered
      sectionNumber={6}
      integratedHeader
      collapsible
      collapseOnHeaderClick
      hideAddButton
      autoGrow
      title={title}
      emptyRowLabel="entry"
      summaryEndContent={
        <span className={joinClasses("text-sm font-semibold", variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>
          Variance: {formatRevolvingFundAmount(variance)}
        </span>
      }
      summaryEndColumnId="credit"
      columns={columns}
      columnOptions={columnOptions}
      rows={effectiveRows}
      canConfigureColumnsWhenReadonly
      isDraggable={false}
      isReadonly
      onAddRows={() => undefined}
      onDuplicateRow={() => undefined}
      onInsertRow={() => undefined}
      onMoveRow={() => undefined}
      onRemoveRow={() => undefined}
      onAutoColumnWidth={handleFitColumnWidth}
      onFitColumnWidth={handleFitColumnWidth}
      onMoveColumn={handleMoveColumn}
      onResetColumns={handleResetColumns}
      onToggleColumnVisibility={handleToggleColumnVisibility}
      onUpdateColumnHeader={handleUpdateColumnHeader}
      onUpdateColumnWidth={handleUpdateColumnWidth}
      summaryRowHeader="Totals"
      summaryCells={{
        debit: formatRevolvingFundAmount(totalDebit),
        credit: formatRevolvingFundAmount(totalCredit),
      }}
    />
  );
}

function isAccountingColumnId(columnId: string): columnId is RevolvingFundAccountingColumnId {
  return RevolvingFundDefaultAccountingColumnIds.includes(columnId as RevolvingFundAccountingColumnId);
}
