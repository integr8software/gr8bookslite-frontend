import { useMemo } from "react";
import {
  PettyCashVoucherDefaultItemColumnIds,
  PettyCashVoucherDefaultVisibleItemColumnIds,
  PettyCashVoucherDetailTablePreferencesStorageKey,
  PettyCashVoucherFrozenItemColumnIds,
  PettyCashVoucherItemColumnLabels,
  PettyCashVoucherItemColumnWidths,
  PettyCashVoucherProtectedItemColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";
import {
  createBlankPettyCashVoucherItem,
  formatPettyCashVoucherAmount,
} from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type {
  PettyCashVoucherDetailEntryTableProps,
  PettyCashVoucherItemColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import { createPettyCashVoucherItemColumns } from "@gr8books/frontend/products/books/ui/cash-disbursements/petty-cash-voucher/entries/PettyCashVoucherEntryColumns";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export function PettyCashVoucherDetailEntryTable({
  headerActions,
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
  vatOptions,
}: PettyCashVoucherDetailEntryTableProps) {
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
  } = useDataEntryTablePreferences<PettyCashVoucherItemColumnId>({
    storageKey: PettyCashVoucherDetailTablePreferencesStorageKey,
    defaultColumnOrder: PettyCashVoucherDefaultItemColumnIds,
    defaultVisibleColumnIds: PettyCashVoucherDefaultVisibleItemColumnIds,
    defaultColumnWidths: PettyCashVoucherItemColumnWidths,
    defaultColumnLabels: PettyCashVoucherItemColumnLabels,
    protectedColumnIds: PettyCashVoucherProtectedItemColumnIds,
  });
  const columnOrder = useMemo(
    () => [
      ...savedColumnOrder.filter((id) => PettyCashVoucherFrozenItemColumnIds.has(id)),
      ...savedColumnOrder.filter((id) => !PettyCashVoucherFrozenItemColumnIds.has(id)),
    ],
    [savedColumnOrder],
  );

  const resolvedColumnLabels = useMemo(
    () => ({
      ...columnLabels,
      atcCode: ["ATC", "ATC Code"].includes(columnLabels.atcCode)
        ? PettyCashVoucherItemColumnLabels.atcCode
        : columnLabels.atcCode,
      atcTreatment: columnLabels.atcTreatment === "ATC Treatment"
        ? PettyCashVoucherItemColumnLabels.atcTreatment
        : columnLabels.atcTreatment,
      atcPercent: columnLabels.atcPercent === "ATC %"
        ? PettyCashVoucherItemColumnLabels.atcPercent
        : columnLabels.atcPercent,
      atcAmount: columnLabels.atcAmount === "ATC Amount"
        ? PettyCashVoucherItemColumnLabels.atcAmount
        : columnLabels.atcAmount,
    }),
    [columnLabels],
  );

  const allColumns = useMemo(
    () =>
      createPettyCashVoucherItemColumns({
        hasItemErrors: Boolean(errors.items),
        canAddDisbursementType,
        canAddResponsibilityCenter,
        canAddSupplier,
        columnLabels: resolvedColumnLabels,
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
      resolvedColumnLabels,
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
    onUpdateItems(items.map((row) => (row.id === rowId ? { ...createBlankPettyCashVoucherItem(remarks), id: rowId } : row)));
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
            header: resolvedColumnLabels[columnId] || col.header,
            stickyLeft: PettyCashVoucherFrozenItemColumnIds.has(columnId),
            width: columnWidths[columnId] ?? col.width,
          };
        })
        .filter((col): col is NonNullable<typeof col> => col !== null),
    [allColumns, resolvedColumnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columnOrder.map((columnId) => ({
        id: columnId,
        isHideable: !PettyCashVoucherProtectedItemColumnIds.has(columnId),
        isVisible: visibleColumnIds.includes(columnId),
        label: resolvedColumnLabels[columnId],
        width: columnWidths[columnId],
      })),
    [resolvedColumnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  function handleMoveColumn(fromId: string, toId: string) {
    if (
      isItemColumnId(fromId) &&
      isItemColumnId(toId) &&
      PettyCashVoucherFrozenItemColumnIds.has(fromId) === PettyCashVoucherFrozenItemColumnIds.has(toId)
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

  const effectiveItems = items.length > 0 ? items : [createBlankPettyCashVoucherItem(remarks)];

  return (
    <ModuleDataEntry rowNumberColumnWidth={48}
      headerActions={headerActions}
      autoGrow
      fitColumnsToContainer
      integratedHeader
      bordered
      collapsible
      collapseOnHeaderClick
      addButtonLabel="Add Entry"
      sectionNumber={4}
      title="Petty Cash Details"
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
        amount: formatPettyCashVoucherAmount(totals.amount),
        grossAmount: formatPettyCashVoucherAmount(totals.grossAmount),
        netAmount: formatPettyCashVoucherAmount(totals.netAmount),
        vatAmount: formatPettyCashVoucherAmount(totals.vatAmount),
        atcAmount: formatPettyCashVoucherAmount(totals.atcAmount),
        disburseAmount: formatPettyCashVoucherAmount(totals.disburseAmount),
      }}
    />
  );
}

function isItemColumnId(columnId: string): columnId is PettyCashVoucherItemColumnId {
  return PettyCashVoucherDefaultItemColumnIds.includes(columnId as PettyCashVoucherItemColumnId);
}
