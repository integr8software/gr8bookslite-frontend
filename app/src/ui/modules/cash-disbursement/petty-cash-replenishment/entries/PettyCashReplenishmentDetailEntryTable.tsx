import { useMemo } from "react";
import {
  PettyCashReplenishmentDetailTablePreferencesStorageKey,
  PettyCashReplenishmentEntryColumnOrder,
  PettyCashReplenishmentDefaultVisibleEntryColumnIds,
  PettyCashReplenishmentEntryColumnLabels,
  PettyCashReplenishmentEntryColumnWidths,
  PettyCashReplenishmentProtectedEntryColumnIds,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import {
  createBlankPettyCashReplenishmentEntry,
  formatPettyCashReplenishmentAmount,
} from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import { useDataEntryTablePreferences } from "@/app/src/hooks/shared/module/useDataEntryTablePreferences";
import type {
  PettyCashReplenishmentDetailEntryTableProps,
  PettyCashReplenishmentEntryColumnId,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { createPettyCashReplenishmentLineColumns } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntryColumns";
import { ModuleDataEntry } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";

export function PettyCashReplenishmentDetailEntryTable({
  canAddResponsibilityCenter,
  employeeOptions = [],
  onEmployeeLookupOpen,
  onEmployeeSearchChange,
  onOpenResponsibilityCenterDrawer,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  page,
  responsibilityCenterOptions = [],
  title = "Petty Cash Voucher Summary",
}: PettyCashReplenishmentDetailEntryTableProps) {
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
  } = useDataEntryTablePreferences<PettyCashReplenishmentEntryColumnId>({
    storageKey: PettyCashReplenishmentDetailTablePreferencesStorageKey,
    defaultColumnOrder: PettyCashReplenishmentEntryColumnOrder,
    defaultVisibleColumnIds: PettyCashReplenishmentDefaultVisibleEntryColumnIds,
    defaultColumnWidths: PettyCashReplenishmentEntryColumnWidths,
    defaultColumnLabels: PettyCashReplenishmentEntryColumnLabels,
    protectedColumnIds: PettyCashReplenishmentProtectedEntryColumnIds,
  });

  const allColumns = useMemo(
    () =>
      createPettyCashReplenishmentLineColumns({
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
        isHideable: !PettyCashReplenishmentProtectedEntryColumnIds.has(columnId),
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
    <ModuleDataEntry
      addButtonLabel="Add Entry"
      title={title}
      emptyRowLabel="entry"
      error={page.errors.entries}
      footerDetails={
        <span className="text-sm font-semibold text-darknavy">
          Replenishment Amount: {formatPettyCashReplenishmentAmount(page.totals.disburseAmount)}
        </span>
      }
      columns={columns}
      columnOptions={columnOptions}
      rows={page.values.entries}
      canConfigureColumnsWhenReadonly
      isDraggable={!page.isReadonly}
      isReadonly={page.isReadonly}
      onAddRows={page.addEntries}
      onClearRow={(rowId) =>
        page.updateEntries(
          page.values.entries.map((row) =>
            row.id === rowId ? { ...createBlankPettyCashReplenishmentEntry(page.values.remarks), id: rowId } : row,
          ),
        )
      }
      onClearRows={() => page.updateEntries([createBlankPettyCashReplenishmentEntry(page.values.remarks)])}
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
        grossAmount: formatPettyCashReplenishmentAmount(page.totals.totalAmount),
        netAmount: formatPettyCashReplenishmentAmount(page.totals.netAmount),
        vatAmount: formatPettyCashReplenishmentAmount(page.totals.vatAmount),
        ewtAmount: formatPettyCashReplenishmentAmount(page.totals.ewtAmount),
        cashReleased: formatPettyCashReplenishmentAmount(page.totals.disburseAmount),
      }}
    />
  );
}

function isLineColumnId(columnId: string): columnId is PettyCashReplenishmentEntryColumnId {
  return PettyCashReplenishmentEntryColumnOrder.includes(columnId as PettyCashReplenishmentEntryColumnId);
}
