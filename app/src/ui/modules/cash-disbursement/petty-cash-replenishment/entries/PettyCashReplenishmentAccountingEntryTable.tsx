import { useMemo } from "react";
import {
  PettyCashReplenishmentAccountingColumnLabels,
  PettyCashReplenishmentAccountingColumnOrder,
  PettyCashReplenishmentAccountingColumnWidths,
  PettyCashReplenishmentAccountingTablePreferencesStorageKey,
  PettyCashReplenishmentDefaultVisibleAccountingColumnIds,
  PettyCashReplenishmentProtectedAccountingColumnIds,
} from "@/app/src/constants/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentConstants";
import { formatPettyCashReplenishmentAmount } from "@/app/src/data/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentData";
import { useDataEntryTablePreferences } from "@/app/src/hooks/shared/module/useDataEntryTablePreferences";
import type {
  PettyCashReplenishmentAccountingColumnId,
  PettyCashReplenishmentAccountingEntryTableProps,
} from "@/app/src/types/modules/cash-disbursement/petty-cash-replenishment/PettyCashReplenishmentTypes";
import { createPettyCashReplenishmentAccountingColumns } from "@/app/src/ui/modules/cash-disbursement/petty-cash-replenishment/entries/PettyCashReplenishmentEntryColumns";
import { ModuleDataEntry } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";
import { joinClasses } from "@/app/src/ui/shared/module/module-table/utils";

export function PettyCashReplenishmentAccountingEntryTable({
  accountOptions = [],
  canAddResponsibilityCenter,
  canAddSupplierName,
  isReadonly = false,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  onSupplierLookupOpen,
  onSupplierSearchChange,
  onUpdateEntry,
  responsibilityCenterOptions = [],
  rows,
  supplierOptions = [],
  title,
  totalCredit = 0,
  totalDebit = 0,
  variance = 0,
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
        accountOptions,
        canAddResponsibilityCenter,
        canAddSupplierName,
        columnLabels,
        columnWidths,
        isReadonly,
        onOpenResponsibilityCenterDrawer,
        onOpenSupplierDrawer,
        onResponsibilityCenterLookupOpen,
        onResponsibilityCenterSearchChange,
        onSupplierLookupOpen,
        onSupplierSearchChange,
        onUpdateEntry,
        responsibilityCenterOptions,
        supplierOptions,
      }),
    [
      accountOptions,
      canAddResponsibilityCenter,
      canAddSupplierName,
      columnLabels,
      columnWidths,
      isReadonly,
      onOpenResponsibilityCenterDrawer,
      onOpenSupplierDrawer,
      onResponsibilityCenterLookupOpen,
      onResponsibilityCenterSearchChange,
      onSupplierLookupOpen,
      onSupplierSearchChange,
      onUpdateEntry,
      responsibilityCenterOptions,
      supplierOptions,
    ],
  );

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

  const effectiveRows =
    rows.length > 0
      ? rows
      : [
          {
            id: "pcfr-accounting-default-1",
            pettyCashNo: "",
            date: "",
            supplierCode: "",
            supplierName: "",
            particulars: "",
            accountCode: "",
            accountTitle: "",
            debit: "0.00",
            credit: "0.00",
            responsibilityCenterCode: "",
            responsibilityCenter: "",
          },
        ];

  return (
    <ModuleDataEntry
      title={title}
      emptyRowLabel="entry"
      footerDetails={
        <div className="flex items-center text-sm font-semibold">
          <span className={joinClasses(variance < 0.001 ? "text-emerald-700" : "text-coralpink")}>
            Variance: {formatPettyCashReplenishmentAmount(variance)}
          </span>
        </div>
      }
      columns={columns}
      columnOptions={columnOptions}
      rows={effectiveRows}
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
      summaryCells={{
        debit: formatPettyCashReplenishmentAmount(totalDebit),
        credit: formatPettyCashReplenishmentAmount(totalCredit),
      }}
    />
  );
}

function isAccountingColumnId(columnId: string): columnId is PettyCashReplenishmentAccountingColumnId {
  return PettyCashReplenishmentAccountingColumnOrder.includes(columnId as PettyCashReplenishmentAccountingColumnId);
}
