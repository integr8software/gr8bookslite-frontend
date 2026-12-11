import { useMemo } from "react";
import {
  RequestForPaymentDefaultItemColumnIds,
  RequestForPaymentDefaultVisibleItemColumnIds,
  RequestForPaymentDetailTablePreferencesStorageKey,
  RequestForPaymentFrozenItemColumnIds,
  RequestForPaymentItemColumnLabels,
  RequestForPaymentItemColumnWidths,
  RequestForPaymentProtectedItemColumnIds,
} from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import { formatRequestForPaymentAmount } from "@gr8books/frontend/products/books/data/cash-disbursements/request-for-payment/RequestForPaymentData";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type {
  RequestForPaymentDetailEntryTableProps,
  RequestForPaymentItemColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import { createRequestForPaymentItemColumns } from "@gr8books/frontend/products/books/ui/cash-disbursements/request-for-payment/entries/RequestForPaymentEntryColumns";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";

/** Section 4 "Payment Request Items". Same structure as the Petty Cash Voucher detail table. */
export function RequestForPaymentDetailEntryTable({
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
  page,
  responsibilityCenterOptions,
  supplierOptions,
  taxCodes,
  vatOptions,
}: RequestForPaymentDetailEntryTableProps) {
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
  } = useDataEntryTablePreferences<RequestForPaymentItemColumnId>({
    storageKey: RequestForPaymentDetailTablePreferencesStorageKey,
    defaultColumnOrder: RequestForPaymentDefaultItemColumnIds,
    defaultVisibleColumnIds: RequestForPaymentDefaultVisibleItemColumnIds,
    defaultColumnWidths: RequestForPaymentItemColumnWidths,
    defaultColumnLabels: RequestForPaymentItemColumnLabels,
    protectedColumnIds: RequestForPaymentProtectedItemColumnIds,
  });
  const columnOrder = useMemo(
    () => [
      ...savedColumnOrder.filter((id) => RequestForPaymentFrozenItemColumnIds.has(id)),
      ...savedColumnOrder.filter((id) => !RequestForPaymentFrozenItemColumnIds.has(id)),
    ],
    [savedColumnOrder],
  );

  const allColumns = useMemo(
    () =>
      createRequestForPaymentItemColumns({
        canAddDisbursementType,
        canAddResponsibilityCenter,
        canAddSupplier,
        columnLabels,
        columnWidths,
        disbursementTypeOptions,
        ewtOptions,
        hasItemErrors: Boolean(page.errors.items),
        isReadonly: page.isReadonly,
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
        updateItem: page.updateItem,
        vatOptions,
      }),
    [
      canAddDisbursementType,
      canAddResponsibilityCenter,
      canAddSupplier,
      columnLabels,
      columnWidths,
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
      page.errors.items,
      page.isReadonly,
      page.updateItem,
      responsibilityCenterOptions,
      supplierOptions,
      taxCodes,
      vatOptions,
    ],
  );

  const columns = useMemo(
    () =>
      columnOrder
        .filter((columnId) => visibleColumnIds.includes(columnId))
        .map((columnId) => ({
          ...allColumns[columnId],
          header: columnLabels[columnId] || allColumns[columnId].header,
          stickyLeft: RequestForPaymentFrozenItemColumnIds.has(columnId),
          width: columnWidths[columnId] ?? allColumns[columnId].width,
        })),
    [allColumns, columnLabels, columnOrder, columnWidths, visibleColumnIds],
  );

  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columnOrder.map((columnId) => ({
        id: columnId,
        isHideable: !RequestForPaymentProtectedItemColumnIds.has(columnId),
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
      RequestForPaymentFrozenItemColumnIds.has(fromId) === RequestForPaymentFrozenItemColumnIds.has(toId)
    ) {
      moveColumn(fromId, toId);
    }
  }

  function handleToggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (isItemColumnId(columnId)) toggleColumnVisibility(columnId, isVisible);
  }

  function handleUpdateColumnHeader(columnId: string, header: string) {
    if (isItemColumnId(columnId)) updateColumnHeader(columnId, header);
  }

  function handleUpdateColumnWidth(columnId: string, width: number) {
    if (isItemColumnId(columnId)) updateColumnWidth(columnId, width);
  }

  function handleFitColumnWidth(columnId: string) {
    if (isItemColumnId(columnId)) fitColumnWidth(columnId, page.values.items);
  }

  return (
    <ModuleDataEntry
      rowNumberColumnWidth={48}
      autoGrow
      fitColumnsToContainer
      integratedHeader
      bordered
      collapsible
      collapseOnHeaderClick
      addButtonLabel="Add Request Item"
      sectionNumber={4}
      title="Payment Request Items"
      emptyRowLabel="row"
      error={page.errors.items}
      columns={columns}
      columnOptions={columnOptions}
      rows={page.values.items}
      canConfigureColumnsWhenReadonly
      isDraggable={false}
      isReadonly={page.isReadonly}
      onAddRows={page.addItems}
      onClearRow={page.clearItem}
      onClearSelectedRow={(rowId) => {
        if (rowId) page.clearItem(rowId);
      }}
      onClearRows={page.clearItems}
      onDuplicateRow={page.duplicateItem}
      onInsertRow={page.insertItem}
      onMoveRow={page.moveItem}
      onRemoveRow={page.removeItem}
      onAutoColumnWidth={handleFitColumnWidth}
      onFitColumnWidth={handleFitColumnWidth}
      onMoveColumn={handleMoveColumn}
      onResetColumns={handleResetColumns}
      onToggleColumnVisibility={handleToggleColumnVisibility}
      onUpdateColumnHeader={handleUpdateColumnHeader}
      onUpdateColumnWidth={handleUpdateColumnWidth}
      summaryRowHeader="Totals"
      summaryCells={{
        amount: formatRequestForPaymentAmount(page.totals.amount),
        grossAmount: formatRequestForPaymentAmount(page.totals.grossAmount),
        vatAmount: formatRequestForPaymentAmount(page.totals.vatAmount),
        netAmount: formatRequestForPaymentAmount(page.totals.netAmount),
        atcAmount: formatRequestForPaymentAmount(page.totals.atcAmount),
        disburseAmount: formatRequestForPaymentAmount(page.totals.disburseAmount),
      }}
    />
  );
}

function isItemColumnId(columnId: string): columnId is RequestForPaymentItemColumnId {
  return RequestForPaymentDefaultItemColumnIds.includes(columnId as RequestForPaymentItemColumnId);
}
