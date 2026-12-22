import { useMemo } from "react";
import {
  RevolvingFundDefaultItemColumnIds,
  RevolvingFundDefaultVisibleItemColumnIds,
  RevolvingFundDetailTablePreferencesStorageKey,
  RevolvingFundFrozenItemColumnIds,
  RevolvingFundItemColumnLabels,
  RevolvingFundItemColumnWidths,
  RevolvingFundProtectedItemColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/revolving-fund/RevolvingFundConstants";
import {
  createBlankRevolvingFundItem,
  formatRevolvingFundAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund/RevolvingFundData";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type {
  RevolvingFundDetailEntryTableProps,
  RevolvingFundItemColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import { createRevolvingFundItemColumns } from "@gr8books/frontend/products/books/ui/cash-disbursements/revolving-fund/entries/RevolvingFundEntryColumns";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export function RevolvingFundDetailEntryTable({
  canAddDisbursementType,
  canAddResponsibilityCenter,
  canAddSupplier,
  disbursementTypeOptions,
  ewtOptions,
  onDisbursementTypeLookupOpen,
  onDisbursementTypeSearchChange,
  onOpenDisbursementTypeDrawer,
  onOpenResponsibilityCenterDrawer,
  onOpenSupplierDrawer,
  onResponsibilityCenterLookupOpen,
  onResponsibilityCenterSearchChange,
  onSupplierLookupOpen,
  onSupplierSearchChange,
  onTaxLookupOpen,
  errors,
  isReadonly,
  items,
  onAddItems,
  onClearItems,
  onDuplicateItem,
  onInsertItem,
  onMoveItem,
  onRemoveItem,
  onUpdateItem,
  onUpdateItems,
  responsibilityCenterOptions,
  remarks,
  supplierOptions,
  taxCodes,
  totals,
  title = "Revolving Fund Details",
  vatOptions,
}: RevolvingFundDetailEntryTableProps) {
  const {
    columnOrder: savedColumnOrder,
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
  } = useDataEntryTablePreferences<RevolvingFundItemColumnId>({
    storageKey: RevolvingFundDetailTablePreferencesStorageKey,
    defaultColumnOrder: RevolvingFundDefaultItemColumnIds,
    defaultVisibleColumnIds: RevolvingFundDefaultVisibleItemColumnIds,
    defaultColumnWidths: RevolvingFundItemColumnWidths,
    defaultColumnLabels: RevolvingFundItemColumnLabels,
    protectedColumnIds: RevolvingFundProtectedItemColumnIds,
  });

  const columnOrder = useMemo(
    () => [
      ...savedColumnOrder.filter((id) => RevolvingFundFrozenItemColumnIds.has(id)),
      ...savedColumnOrder.filter((id) => !RevolvingFundFrozenItemColumnIds.has(id)),
    ],
    [savedColumnOrder],
  );

  const allColumns = useMemo(
    () =>
      createRevolvingFundItemColumns({
        hasItemErrors: Boolean(errors.items),
        canAddDisbursementType,
        canAddResponsibilityCenter,
        canAddSupplier,
        columnLabels,
        columnWidths,
        disbursementTypeOptions,
        ewtOptions,
        isReadonly,
        onDisbursementTypeLookupOpen,
        onDisbursementTypeSearchChange,
        onOpenDisbursementTypeDrawer,
        onOpenResponsibilityCenterDrawer,
        onOpenSupplierDrawer,
        onResponsibilityCenterLookupOpen,
        onResponsibilityCenterSearchChange,
        onSupplierLookupOpen,
        onSupplierSearchChange,
        onTaxLookupOpen,
        responsibilityCenterOptions,
        supplierOptions,
        taxCodes,
        updateItem: onUpdateItem,
        vatOptions,
      }),
    [
      canAddDisbursementType,
      canAddResponsibilityCenter,
      canAddSupplier,
      errors.items,
      columnLabels,
      columnWidths,
      disbursementTypeOptions,
      ewtOptions,
      isReadonly,
      onDisbursementTypeLookupOpen,
      onDisbursementTypeSearchChange,
      onOpenDisbursementTypeDrawer,
      onOpenResponsibilityCenterDrawer,
      onOpenSupplierDrawer,
      onResponsibilityCenterLookupOpen,
      onResponsibilityCenterSearchChange,
      onSupplierLookupOpen,
      onSupplierSearchChange,
      onTaxLookupOpen,
      onUpdateItem,
      responsibilityCenterOptions,
      supplierOptions,
      taxCodes,
      vatOptions,
    ],
  );

  function clearItemRow(rowId: string) {
    onUpdateItems(items.map((row) => (row.id === rowId ? { ...createBlankRevolvingFundItem(remarks), id: rowId } : row)));
  }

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
            stickyLeft: RevolvingFundFrozenItemColumnIds.has(columnId),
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
        isHideable: !RevolvingFundProtectedItemColumnIds.has(columnId),
        isVisible: visibleColumnIds.includes(columnId),
        label: columnLabels[columnId],
        width: columnWidths[columnId],
      })),
    [columnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  function handleMoveColumn(fromId: string, toId: string) {
    if (
      isItemColumnId(fromId) &&
      isItemColumnId(toId) &&
      RevolvingFundFrozenItemColumnIds.has(fromId) === RevolvingFundFrozenItemColumnIds.has(toId)
    ) {
      moveColumn(fromId, toId);
    }
  }

  function handleToggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (isItemColumnId(columnId)) {
      toggleColumnVisibility(columnId, isVisible);
    }
  }

  function handleUpdateColumnHeader(columnId: string, header: string) {
    if (isItemColumnId(columnId)) {
      updateColumnHeader(columnId, header);
    }
  }

  function handleUpdateColumnWidth(columnId: string, width: number) {
    if (isItemColumnId(columnId)) {
      updateColumnWidth(columnId, width);
    }
  }

  function handleFitColumnWidth(columnId: string) {
    if (isItemColumnId(columnId)) {
      fitColumnWidth(columnId, items);
    }
  }

  const effectiveItems = items.length > 0 ? items : [createBlankRevolvingFundItem(remarks)];

  return (
    <ModuleDataEntry manualWidthColumnIds={manualWidthColumnIds} rowNumberColumnWidth={48} bordered
      sectionNumber={4}
      integratedHeader
      collapsible
      collapseOnHeaderClick
      autoGrow
      addButtonLabel="Add Entry"
      title={title}
      emptyRowLabel="row"
      error={errors.items}
      columns={columns}
      columnOptions={columnOptions}
      rows={effectiveItems}
      canConfigureColumnsWhenReadonly
      isDraggable={false}
      isReadonly={isReadonly}
      onAddRows={onAddItems}
      onClearRow={clearItemRow}
      onClearSelectedRow={(rowId) => {
        if (rowId) clearItemRow(rowId);
      }}
      onClearRows={onClearItems}
      onDuplicateRow={onDuplicateItem}
      onInsertRow={onInsertItem}
      onMoveRow={onMoveItem}
      onRemoveRow={onRemoveItem}
      onAutoColumnWidth={handleFitColumnWidth}
      onFitColumnWidth={handleFitColumnWidth}
      onMoveColumn={handleMoveColumn}
      onResetColumns={handleResetColumns}
      onToggleColumnVisibility={handleToggleColumnVisibility}
      onUpdateColumnHeader={handleUpdateColumnHeader}
      onUpdateColumnWidth={handleUpdateColumnWidth}
      summaryRowHeader="Totals"
      summaryCells={{
        amount: formatRevolvingFundAmount(totals.amount),
        grossAmount: formatRevolvingFundAmount(totals.grossAmount),
        netAmount: formatRevolvingFundAmount(totals.netAmount),
        vatAmount: formatRevolvingFundAmount(totals.vatAmount),
        ewtAmount: formatRevolvingFundAmount(totals.ewtAmount),
        disburseAmount: formatRevolvingFundAmount(totals.disburseAmount),
      }}
    />
  );
}

function isItemColumnId(columnId: string): columnId is RevolvingFundItemColumnId {
  return RevolvingFundDefaultItemColumnIds.includes(columnId as RevolvingFundItemColumnId);
}
