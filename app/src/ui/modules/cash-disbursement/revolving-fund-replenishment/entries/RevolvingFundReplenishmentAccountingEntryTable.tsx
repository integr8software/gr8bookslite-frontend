import { useMemo } from "react";
import {
  RevolvingFundReplenishmentAccountingColumnLabels,
  RevolvingFundReplenishmentAccountingColumnOrder,
  RevolvingFundReplenishmentAccountingColumnWidths,
  RevolvingFundReplenishmentAccountingTablePreferencesStorageKey,
  RevolvingFundReplenishmentDefaultVisibleAccountingColumnIds,
  RevolvingFundReplenishmentProtectedAccountingColumnIds,
} from "@/app/src/constants/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentConstants";
import { formatRevolvingFundReplenishmentAmount } from "@/app/src/data/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentData";
import { useDataEntryTablePreferences } from "@/app/src/hooks/shared/module/useDataEntryTablePreferences";
import type {
  RevolvingFundReplenishmentAccountingColumnId,
  RevolvingFundReplenishmentAccountingEntryTableProps,
} from "@/app/src/types/modules/cash-disbursement/revolving-fund-replenishment/RevolvingFundReplenishmentTypes";
import { createRevolvingFundReplenishmentAccountingColumns } from "@/app/src/ui/modules/cash-disbursement/revolving-fund-replenishment/entries/RevolvingFundReplenishmentEntryColumns";
import { ModuleDataEntry } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";
import { joinClasses } from "@/app/src/ui/shared/module/module-table/utils";

export function RevolvingFundReplenishmentAccountingEntryTable({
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

  const effectiveRows =
    rows.length > 0
      ? rows
      : [
          {
            id: "rfr-accounting-default-1",
            revolvingFundNo: "",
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
            Variance: {formatRevolvingFundReplenishmentAmount(variance)}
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
        debit: formatRevolvingFundReplenishmentAmount(totalDebit),
        credit: formatRevolvingFundReplenishmentAmount(totalCredit),
      }}
    />
  );
}

function isAccountingColumnId(columnId: string): columnId is RevolvingFundReplenishmentAccountingColumnId {
  return RevolvingFundReplenishmentAccountingColumnOrder.includes(columnId as RevolvingFundReplenishmentAccountingColumnId);
}
