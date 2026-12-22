import { useMemo } from "react";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import {
  RevolvingFundReplenishmentAccountingColumnLabels,
  RevolvingFundReplenishmentAccountingColumnOrder,
  RevolvingFundReplenishmentAccountingColumnWidths,
  RevolvingFundReplenishmentAccountingTablePreferencesStorageKey,
  RevolvingFundReplenishmentDefaultVisibleAccountingColumnIds,
  RevolvingFundReplenishmentProtectedAccountingColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import { createRevolvingFundReplenishmentAccountingColumns } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/entries/RevolvingFundReplenishmentEntryColumns";
import type {
  RevolvingFundReplenishmentAccountingColumnId,
  RevolvingFundReplenishmentAccountingEntryTableProps,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export function RevolvingFundReplenishmentAccountingEntryTable({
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
}: RevolvingFundReplenishmentAccountingEntryTableProps) {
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
  } = useDataEntryTablePreferences<RevolvingFundReplenishmentAccountingColumnId>({
    storageKey: RevolvingFundReplenishmentAccountingTablePreferencesStorageKey,
    defaultColumnOrder: RevolvingFundReplenishmentAccountingColumnOrder,
    defaultVisibleColumnIds: RevolvingFundReplenishmentDefaultVisibleAccountingColumnIds,
    defaultColumnWidths: RevolvingFundReplenishmentAccountingColumnWidths,
    defaultColumnLabels: RevolvingFundReplenishmentAccountingColumnLabels,
    protectedColumnIds: RevolvingFundReplenishmentProtectedAccountingColumnIds,
  });

  const allColumns = useMemo(
    () =>
      createRevolvingFundReplenishmentAccountingColumns({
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
        isHideable: !RevolvingFundReplenishmentProtectedAccountingColumnIds.has(columnId),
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

function isAccountingColumnId(columnId: string): columnId is RevolvingFundReplenishmentAccountingColumnId {
  return RevolvingFundReplenishmentAccountingColumnOrder.includes(columnId as RevolvingFundReplenishmentAccountingColumnId);
}
