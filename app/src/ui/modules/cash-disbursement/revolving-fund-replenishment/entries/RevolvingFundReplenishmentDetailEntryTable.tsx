import { useMemo } from "react";
import {
  RevolvingFundReplenishmentDetailTablePreferencesStorageKey,
  RevolvingFundReplenishmentEntryColumnOrder,
  RevolvingFundReplenishmentDefaultVisibleEntryColumnIds,
  RevolvingFundReplenishmentEntryColumnLabels,
  RevolvingFundReplenishmentEntryColumnWidths,
  RevolvingFundReplenishmentProtectedEntryColumnIds,
} from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import {
  createBlankRevolvingFundReplenishmentEntry,
  formatRevolvingFundReplenishmentAmount,
} from "@/app/src/data/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentData";
import { useDataEntryTablePreferences } from "@/app/src/hooks/shared/module/useDataEntryTablePreferences";
import type {
  RevolvingFundReplenishmentDetailEntryTableProps,
  RevolvingFundReplenishmentEntryColumnId,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { createRevolvingFundReplenishmentLineColumns } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/entries/RevolvingFundReplenishmentEntryColumns";
import { ModuleDataEntry } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";

export function RevolvingFundReplenishmentDetailEntryTable({
  canAddResponsibilityCenter,
  employeeOptions = [],
  onEmployeeLookupOpen,
  onEmployeeSearchChange,
  onOpenResponsibilityCenterDrawer,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  page,
  responsibilityCenterOptions = [],
  title = "Revolving Fund Voucher Summary",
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
    <ModuleDataEntry
      addButtonLabel="Add Entry"
      title={title}
      emptyRowLabel="entry"
      error={page.errors.entries}
      footerDetails={
        <span className="text-sm font-semibold text-darknavy">
          Total Amount: {formatRevolvingFundReplenishmentAmount(page.totals.totalAmount)}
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
            row.id === rowId ? { ...createBlankRevolvingFundReplenishmentEntry(), id: rowId } : row,
          ),
        )
      }
      onClearRows={() => page.updateEntries([createBlankRevolvingFundReplenishmentEntry()])}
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
        amount: formatRevolvingFundReplenishmentAmount(page.totals.totalAmount),
      }}
    />
  );
}

function isLineColumnId(columnId: string): columnId is RevolvingFundReplenishmentEntryColumnId {
  return RevolvingFundReplenishmentEntryColumnOrder.includes(columnId as RevolvingFundReplenishmentEntryColumnId);
}
