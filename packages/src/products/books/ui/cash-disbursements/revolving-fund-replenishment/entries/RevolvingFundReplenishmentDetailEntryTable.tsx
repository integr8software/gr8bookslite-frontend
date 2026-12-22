import { useMemo } from "react";
import {
  RevolvingFundReplenishmentDetailTablePreferencesStorageKey,
  RevolvingFundReplenishmentEntryColumnOrder,
  RevolvingFundReplenishmentDefaultVisibleEntryColumnIds,
  RevolvingFundReplenishmentEntryColumnLabels,
  RevolvingFundReplenishmentEntryColumnWidths,
  RevolvingFundReplenishmentProtectedEntryColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import {
  createBlankRevolvingFundReplenishmentEntry,
  formatRevolvingFundReplenishmentAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentData";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type {
  RevolvingFundReplenishmentDetailEntryTableProps,
  RevolvingFundReplenishmentEntryColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { createRevolvingFundReplenishmentLineColumns } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund-replenishment/entries/RevolvingFundReplenishmentEntryColumns";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export function RevolvingFundReplenishmentDetailEntryTable({
  canAddResponsibilityCenter,
  employeeOptions = [],
  isReadonly = false,
  onEmployeeLookupOpen,
  onEmployeeSearchChange,
  onOpenResponsibilityCenterDrawer,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  page,
  responsibilityCenterOptions = [],
  title = "Revolving Fund Replenishment",
}: RevolvingFundReplenishmentDetailEntryTableProps) {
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
  } = useDataEntryTablePreferences<RevolvingFundReplenishmentEntryColumnId>({
    storageKey: RevolvingFundReplenishmentDetailTablePreferencesStorageKey,
    defaultColumnOrder: RevolvingFundReplenishmentEntryColumnOrder,
    defaultVisibleColumnIds: RevolvingFundReplenishmentDefaultVisibleEntryColumnIds,
    defaultColumnWidths: RevolvingFundReplenishmentEntryColumnWidths,
    defaultColumnLabels: RevolvingFundReplenishmentEntryColumnLabels,
    protectedColumnIds: RevolvingFundReplenishmentProtectedEntryColumnIds,
  });

  const allColumns = useMemo(
    () =>
      createRevolvingFundReplenishmentLineColumns({
        canAddResponsibilityCenter,
        columnLabels,
        columnWidths,
        employeeOptions,
        onEmployeeLookupOpen,
        onEmployeeSearchChange,
        onOpenResponsibilityCenterDrawer,
        onResponsibilityCenterLookupOpen,
        onResponsibilityCenterSearchChange,
        page,
        responsibilityCenterOptions,
      }),
    [
      canAddResponsibilityCenter,
      columnLabels,
      columnWidths,
      employeeOptions,
      onEmployeeLookupOpen,
      onEmployeeSearchChange,
      onOpenResponsibilityCenterDrawer,
      onResponsibilityCenterLookupOpen,
      onResponsibilityCenterSearchChange,
      page,
      responsibilityCenterOptions,
    ],
  );

  const columns = useMemo(
    () =>
      columnOrder
        .filter((id) => visibleColumnIds.includes(id))
        .map((id) => {
          const col = allColumns[id];
          if (!col) return null;
          return {
            ...col,
            header: columnLabels[id] || col.header,
            width: columnWidths[id] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [allColumns, columnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columnOrder.map((columnId) => ({
        id: columnId,
        isHideable: !RevolvingFundReplenishmentProtectedEntryColumnIds.has(columnId),
        isVisible: visibleColumnIds.includes(columnId),
        label: columnLabels[columnId],
        width: columnWidths[columnId],
      })),
    [columnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  function handleMoveColumn(fromId: string, toId: string) {
    if (isLineColumnId(fromId) && isLineColumnId(toId)) {
      moveColumn(fromId, toId);
    }
  }

  function handleToggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (isLineColumnId(columnId)) {
      toggleColumnVisibility(columnId, isVisible);
    }
  }

  function handleUpdateColumnHeader(columnId: string, header: string) {
    if (isLineColumnId(columnId)) {
      updateColumnHeader(columnId, header);
    }
  }

  function handleUpdateColumnWidth(columnId: string, width: number) {
    if (isLineColumnId(columnId)) {
      updateColumnWidth(columnId, width);
    }
  }

  function handleFitColumnWidth(columnId: string) {
    if (isLineColumnId(columnId)) {
      fitColumnWidth(columnId, page.values.entries);
    }
  }

  return (
    <ModuleDataEntry manualWidthColumnIds={manualWidthColumnIds} rowNumberColumnWidth={48} bordered
      sectionNumber={3}
      integratedHeader
      collapsible
      collapseOnHeaderClick
      autoGrow
      addButtonLabel="Add Entry"
      title={title}
      emptyRowLabel="row"
      error={page.errors.entries}
      columns={columns}
      columnOptions={columnOptions}
      rows={page.values.entries}
      canConfigureColumnsWhenReadonly
      isDraggable={false}
      isReadonly={isReadonly}
      onAddRows={page.addEntries}
      onClearRow={(rowId) =>
        page.updateEntries(
          page.values.entries.map((row) =>
            row.id === rowId ? { ...createBlankRevolvingFundReplenishmentEntry(page.values.remarks), id: rowId } : row,
          ),
        )
      }
      onClearRows={() => page.updateEntries([createBlankRevolvingFundReplenishmentEntry(page.values.remarks)])}
      onDuplicateRow={page.duplicateEntry}
      onInsertRow={page.insertEntry}
      onMoveRow={page.moveEntry}
      onRemoveRow={page.removeEntry}
      onAutoColumnWidth={handleFitColumnWidth}
      onFitColumnWidth={handleFitColumnWidth}
      onMoveColumn={handleMoveColumn}
      onResetColumns={handleResetColumns}
      onToggleColumnVisibility={handleToggleColumnVisibility}
      onUpdateColumnHeader={handleUpdateColumnHeader}
      onUpdateColumnWidth={handleUpdateColumnWidth}
      summaryRowHeader="Totals"
      summaryCells={{
        grossAmount: formatRevolvingFundReplenishmentAmount(page.totals.totalAmount),
      }}
    />
  );
}

function isLineColumnId(columnId: string): columnId is RevolvingFundReplenishmentEntryColumnId {
  return RevolvingFundReplenishmentEntryColumnOrder.includes(columnId as RevolvingFundReplenishmentEntryColumnId);
}
