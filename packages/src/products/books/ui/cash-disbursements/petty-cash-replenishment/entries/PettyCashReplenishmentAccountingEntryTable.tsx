import { useMemo } from "react";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import {
  PettyCashReplenishmentAccountingColumnLabels,
  PettyCashReplenishmentAccountingColumnOrder,
  PettyCashReplenishmentAccountingColumnWidths,
  PettyCashReplenishmentAccountingTablePreferencesStorageKey,
  PettyCashReplenishmentDefaultVisibleAccountingColumnIds,
  PettyCashReplenishmentProtectedAccountingColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import { createPettyCashReplenishmentAccountingColumns } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-replenishment/entries/PettyCashReplenishmentEntryColumns";
import type {
  PettyCashReplenishmentAccountingColumnId,
  PettyCashReplenishmentAccountingEntryTableProps,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export function PettyCashReplenishmentAccountingEntryTable({
  canAddResponsibilityCenter,
  isReadonly = false,
  onOpenResponsibilityCenterDrawer,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  onUpdateEntry,
  responsibilityCenterOptions = [],
  rows,
  title = "Accounting Entries",
  totalCredit = 0,
  totalDebit = 0,
}: PettyCashReplenishmentAccountingEntryTableProps) {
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
  } = useDataEntryTablePreferences<PettyCashReplenishmentAccountingColumnId>({
    storageKey: PettyCashReplenishmentAccountingTablePreferencesStorageKey,
    defaultColumnOrder: PettyCashReplenishmentAccountingColumnOrder,
    defaultVisibleColumnIds: PettyCashReplenishmentDefaultVisibleAccountingColumnIds,
    defaultColumnWidths: PettyCashReplenishmentAccountingColumnWidths,
    defaultColumnLabels: PettyCashReplenishmentAccountingColumnLabels,
    protectedColumnIds: PettyCashReplenishmentProtectedAccountingColumnIds,
  });

  const allColumns = useMemo(
    () =>
      createPettyCashReplenishmentAccountingColumns({
        canAddResponsibilityCenter,
        columnLabels,
        columnWidths,
        isReadonly,
        onOpenResponsibilityCenterDrawer,
        onResponsibilityCenterLookupOpen,
        onResponsibilityCenterSearchChange,
        onUpdateEntry,
        responsibilityCenterOptions,
      }),
    [
      canAddResponsibilityCenter,
      columnLabels,
      columnWidths,
      isReadonly,
      onOpenResponsibilityCenterDrawer,
      onResponsibilityCenterLookupOpen,
      onResponsibilityCenterSearchChange,
      onUpdateEntry,
      responsibilityCenterOptions,
    ],
  );

  const columns = useMemo(
    () =>
      columnOrder
        .filter((columnId) => visibleColumnIds.includes(columnId))
        .map((columnId) => {
          const column = allColumns[columnId];
          if (!column) return null;
          return {
            ...column,
            header: columnLabels[columnId] || column.header,
            width: columnWidths[columnId] ?? column.width,
          };
        })
        .filter((column): column is NonNullable<typeof column> => column !== null),
    [allColumns, columnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columnOrder.map((columnId) => ({
        id: columnId,
        isHideable: !PettyCashReplenishmentProtectedAccountingColumnIds.has(columnId),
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

  return (
    <ModuleDataEntry manualWidthColumnIds={manualWidthColumnIds} rowNumberColumnWidth={48} bordered
      sectionNumber={5}
      integratedHeader
      collapsible
      collapseOnHeaderClick
      hideAddButton
      autoGrow
      title={title}
      emptyRowLabel="row"
      columns={columns}
      columnOptions={columnOptions}
      rows={rows}
      canConfigureColumnsWhenReadonly
      isDraggable={false}
      isReadonly={isReadonly}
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
      summaryEndColumnId="credit"
      summaryEndContent={<span className="text-sm font-semibold text-darknavy">Variance: {formatAmount(Math.abs(totalDebit - totalCredit))}</span>}
      summaryCells={{ debit: formatAmount(totalDebit), credit: formatAmount(totalCredit) }}
    />
  );
}

function isAccountingColumnId(columnId: string): columnId is PettyCashReplenishmentAccountingColumnId {
  return PettyCashReplenishmentAccountingColumnOrder.includes(columnId as PettyCashReplenishmentAccountingColumnId);
}
