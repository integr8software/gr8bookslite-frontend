import { useEffect, useMemo } from "react";
import {
  PettyCashReplenishmentDetailTablePreferencesStorageKey,
  PettyCashReplenishmentEntryColumnOrder,
  PettyCashReplenishmentDefaultVisibleEntryColumnIds,
  PettyCashReplenishmentEntryColumnLabels,
  PettyCashReplenishmentEntryColumnWidths,
  PettyCashReplenishmentProtectedEntryColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import {
  createBlankPettyCashReplenishmentEntry,
  formatPettyCashReplenishmentAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type {
  PettyCashReplenishmentDetailEntryTableProps,
  PettyCashReplenishmentEntryColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { createPettyCashReplenishmentLineColumns } from "@gr8books/frontend/products/books/ui/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntryColumns";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export function PettyCashReplenishmentDetailEntryTable({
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
  title = "Petty Cash Replenishment",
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
  const resolvedColumnLabels = useMemo(
    () =>
      ({
        ...columnLabels,
        employee: ["Party/Custodian Name", "Party/Requestor Name"].includes(columnLabels.employee)
          ? PettyCashReplenishmentEntryColumnLabels.employee
          : columnLabels.employee,
        responsibilityCenter: ["Responsibility Name", "Responsibility Center Name"].includes(columnLabels.responsibilityCenter)
          ? PettyCashReplenishmentEntryColumnLabels.responsibilityCenter
          : columnLabels.responsibilityCenter,
        atcTreatment: columnLabels.atcTreatment === "ATC Treatment"
          ? PettyCashReplenishmentEntryColumnLabels.atcTreatment
          : columnLabels.atcTreatment,
      }),
    [columnLabels],
  );

  useEffect(() => {
    if (["Party/Custodian Name", "Party/Requestor Name"].includes(columnLabels.employee)) {
      updateColumnHeader("employee", PettyCashReplenishmentEntryColumnLabels.employee);
    }
    if (["Responsibility Name", "Responsibility Center Name"].includes(columnLabels.responsibilityCenter)) {
      updateColumnHeader("responsibilityCenter", PettyCashReplenishmentEntryColumnLabels.responsibilityCenter);
    }
    if (columnLabels.atcTreatment === "ATC Treatment") {
      updateColumnHeader("atcTreatment", PettyCashReplenishmentEntryColumnLabels.atcTreatment);
    }
  }, [columnLabels.employee, columnLabels.responsibilityCenter, columnLabels.atcTreatment, updateColumnHeader]);

  const allColumns = useMemo(
    () =>
      createPettyCashReplenishmentLineColumns({
        canAddResponsibilityCenter,
        columnLabels: resolvedColumnLabels,
        columnWidths,
        employeeOptions,
        onEmployeeLookupOpen,
        onEmployeeSearchChange,
        onOpenResponsibilityCenterDrawer,
        onResponsibilityCenterLookupOpen,
        onResponsibilityCenterSearchChange,
        page: { ...page, isReadonly: isReadonly || page.isReadonly },
        responsibilityCenterOptions,
      }),
    [
      canAddResponsibilityCenter,
      resolvedColumnLabels,
      columnWidths,
      employeeOptions,
      onEmployeeLookupOpen,
      onEmployeeSearchChange,
      onOpenResponsibilityCenterDrawer,
      onResponsibilityCenterLookupOpen,
      onResponsibilityCenterSearchChange,
      page,
      responsibilityCenterOptions,
      isReadonly,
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
            header: resolvedColumnLabels[id] || col.header,
            width: columnWidths[id] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [allColumns, resolvedColumnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columnOrder.map((columnId) => ({
        id: columnId,
        isHideable: !PettyCashReplenishmentProtectedEntryColumnIds.has(columnId),
        isVisible: visibleColumnIds.includes(columnId),
        label: resolvedColumnLabels[columnId],
        width: columnWidths[columnId],
      })),
    [resolvedColumnLabels, columnOrder, columnWidths, visibleColumnIds],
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
    <ModuleDataEntry rowNumberColumnWidth={48} bordered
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
      }}
    />
  );
}

function isLineColumnId(columnId: string): columnId is PettyCashReplenishmentEntryColumnId {
  return PettyCashReplenishmentEntryColumnOrder.includes(columnId as PettyCashReplenishmentEntryColumnId);
}
