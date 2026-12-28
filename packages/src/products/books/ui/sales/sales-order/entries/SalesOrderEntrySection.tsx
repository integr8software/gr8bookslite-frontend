import { usePersistedColumnVisibility } from "@gr8books/frontend/shared/hooks/module/usePersistedColumnVisibility";
import { SalesEntryMaintenanceDrawers } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesEntryMaintenanceDrawers";
import { useSalesEntryMaintenance } from "@gr8books/frontend/products/books/hooks/sales/useSalesEntryMaintenance";
import toast from "react-hot-toast";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createSalesQuotationId,
  emptySalesQuotationItem,
  formatSalesQuotationCurrency,
  getSalesQuotationItemGrossAmount,
  getSalesQuotationTotals,
  recalculateSalesQuotationItem,
} from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import type { SalesQuotationItem } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";
import { createSalesQuotationLineColumns } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/entries/SalesQuotationLineColumns";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { mergeSalesQuotationImportedItems } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationImportData";
import { SalesQuotationImportPanel } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/entries/SalesQuotationImportPanel";

const DefaultVisibleSalesOrderColumnIds = [
  "itemCode",
  "itemName",
  "uom",
  "quantity",
  "itemPrice",
  "grossAmount",
  "discountMaintenanceId",
  "discountValue",
  "discountAmount",
  "vatAmount",
  "netAmount",
];

const SalesOrderDiscountColumnIds = ["discountMaintenanceId", "discountValue", "discountAmount"];

type SalesOrderEntrySectionProps = {
  error?: string;
  isQuotationLinked: boolean;
  canEditDiscount: boolean;
  quotedQuantities: ReadonlyMap<string, number>;
  remainingQuantities: ReadonlyMap<string, number>;
  deliveredQuantities: ReadonlyMap<string, number>;
  quantityLimits: ReadonlyMap<string, number>;
  isReadonly: boolean;
  itemOptions: ItemRecord[];
  discountOptions: Discount[];
  rows: SalesQuotationItem[];
  onRowsChange: (rows: SalesQuotationItem[]) => void;
};

export function SalesOrderEntrySection({
  canEditDiscount,
  deliveredQuantities,
  discountOptions,
  error,
  isQuotationLinked,
  isReadonly,
  itemOptions,
  onRowsChange,
  quantityLimits,
  quotedQuantities,
  remainingQuantities,
  rows,
}: SalesOrderEntrySectionProps) {
  const maintenance = useSalesEntryMaintenance();
  const { canCreateDiscount, canCreateItem, setDrawer } = maintenance;
  const [savedColumnIds, setVisibleColumnIds, resetVisibleColumnIds] = usePersistedColumnVisibility<string>(
    "sales-order:details",
    DefaultVisibleSalesOrderColumnIds,
  );
  // Hiding EWT clears the EWT of this order, so it follows the document instead of the saved column choice.
  const [showEwt, setShowEwt] = useState(false);
  const visibleColumnIds = useMemo(() => (showEwt ? [...savedColumnIds, "ewtRate", "ewtAmount"] : savedColumnIds), [savedColumnIds, showEwt]);
  const cwtVisibilityChanged = useRef(false);
  useEffect(() => {
    if (!cwtVisibilityChanged.current && rows.some((row) => Number(row.ewtRate) > 0)) {
      setShowEwt(true);
    }
  }, [rows]);
  const updateEntry = useCallback(
    (rowId: string, requested: Partial<SalesQuotationItem>) => {
      const limit = quantityLimits.get(rowId);
      const isOverLimit = requested.quantity !== undefined && limit !== undefined && requested.quantity > limit;
      if (isOverLimit) showQuantityLimitError(limit);
      const updates = isOverLimit ? { ...requested, quantity: limit } : requested;
      if (updates.quantity !== undefined && updates.quantity < (deliveredQuantities.get(rowId) ?? 0)) {
        toast.error("Order quantity cannot be less than the delivered quantity.", { id: "sales-order-delivered-limit" });
        return;
      }
      onRowsChange(rows.map((row) => (row.id === rowId ? recalculateSalesQuotationItem({ ...row, ...updates }) : row)));
    },
    [deliveredQuantities, onRowsChange, quantityLimits, rows],
  );
  const totals = useMemo(() => getSalesQuotationTotals({ items: rows }), [rows]);
  const columns = useMemo<ModuleDataEntryColumn<SalesQuotationItem>[]>(() => {
    const lineColumns = createSalesQuotationLineColumns(isReadonly, updateEntry, itemOptions, discountOptions, false, true, {
      isItemLocked: isQuotationLinked,
      getQuantityLimit: (rowId) => quantityLimits.get(rowId),
      onQuantityLimitExceeded: showQuantityLimitError,
      isDiscountLocked: !canEditDiscount,
      isVatInclusiveLocked: true,
      onAddItem: canCreateItem && !isQuotationLinked ? (rowId) => setDrawer({ rowId, type: "item" }) : undefined,
      onAddDiscount: canCreateDiscount && canEditDiscount ? (rowId) => setDrawer({ rowId, type: "discount" }) : undefined,
    });
    for (const column of lineColumns) {
      if (column.id === "discountMaintenanceId") column.header = "Discount Type";
      if (column.id === "discountValue") column.header = "Discount Value";
      if (["discountMaintenanceId", "discountValue", "discountAmount"].includes(column.id)) column.wrapHeader = true;
    }
    const quantityIndex = lineColumns.findIndex((column) => column.id === "quantity");
    if (isQuotationLinked) lineColumns.splice(quantityIndex, 0, quantityColumn("sqQuantity", "SQ Qty", quotedQuantities));
    if (isQuotationLinked) {
      const orderQuantityIndex = lineColumns.findIndex((column) => column.id === "quantity");
      lineColumns.splice(orderQuantityIndex + 1, 0, quantityColumn("remainingQuantity", "Rem. Qty", remainingQuantities));
    }
    if (isQuotationLinked) {
      const orderQty = lineColumns.find((column) => column.id === "quantity");
      if (orderQty) orderQty.header = "SO Qty";
    }
    if (deliveredQuantities.size) {
      lineColumns.splice(
        lineColumns.findIndex((column) => column.id === "quantity") + 1,
        0,
        quantityColumn("deliveredQuantity", "Delivered Qty", deliveredQuantities),
      );
    }
    // No line has a discount and none can be added here (read-only, locked or no discount right): hide the discount columns.
    const hasDiscount = rows.some((row) => Boolean(row.discountMaintenanceId) || Number(row.discountAmount) > 0);
    if (!hasDiscount && (isReadonly || !canEditDiscount)) {
      return lineColumns.filter((column) => !SalesOrderDiscountColumnIds.includes(column.id));
    }
    return lineColumns;
  }, [
    rows,
    canCreateDiscount,
    canCreateItem,
    canEditDiscount,
    deliveredQuantities,
    discountOptions,
    isQuotationLinked,
    isReadonly,
    itemOptions,
    quantityLimits,
    quotedQuantities,
    remainingQuantities,
    setDrawer,
    updateEntry,
  ]);

  function toggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (columnId === "ewtRate" || columnId === "ewtAmount") {
      if (!isVisible) {
        cwtVisibilityChanged.current = true;
        onRowsChange(rows.map((row) => recalculateSalesQuotationItem({ ...row, ewtRate: 0, ewtAmount: 0 })));
      }
      setShowEwt(isVisible);
      return;
    }
    setVisibleColumnIds((current) =>
      isVisible ? (current.includes(columnId) ? current : [...current, columnId]) : current.filter((id) => id !== columnId),
    );
  }
  const visibleColumns = useMemo(
    () => columns.filter((column) => visibleColumnIds.includes(column.id) || ["sqQuantity", "remainingQuantity", "deliveredQuantity"].includes(column.id)),
    [columns, visibleColumnIds],
  );
  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        isHideable: !["itemCode", "itemName", "quantity", "sqQuantity", "remainingQuantity", "deliveredQuantity"].includes(column.id),
        isVisible: visibleColumns.some((visible) => visible.id === column.id),
        label: column.header,
        width: column.width,
        widthMode: column.widthMode,
      })),
    [columns, visibleColumns],
  );

  function addRows(count: number) {
    if (isQuotationLinked) return;
    onRowsChange([...rows, ...Array.from({ length: count }, createBlankSalesOrderItem)]);
  }

  function clearRows(action: ModuleDataEntryClearAction) {
    if (isQuotationLinked) return;
    if (action === "all") {
      onRowsChange([createBlankSalesOrderItem()]);
      return;
    }
    const nextRows = rows.filter((row) => !shouldClearEntry(row, action));
    onRowsChange(nextRows.length ? nextRows : [createBlankSalesOrderItem()]);
  }

  function duplicateRow(rowId: string) {
    const rowIndex = rows.findIndex((row) => row.id === rowId);
    const row = rows[rowIndex];
    if (!row) return;
    const nextRows = [...rows];
    nextRows.splice(rowIndex + 1, 0, { ...row, id: createSalesQuotationId("item") });
    onRowsChange(nextRows);
  }

  function insertRow(rowId: string, position: "above" | "below") {
    const rowIndex = rows.findIndex((row) => row.id === rowId);
    if (rowIndex < 0) return;
    const nextRows = [...rows];
    nextRows.splice(position === "above" ? rowIndex : rowIndex + 1, 0, createBlankSalesOrderItem());
    onRowsChange(nextRows);
  }

  function moveRow(fromRowId: string, toRowId: string) {
    const fromIndex = rows.findIndex((row) => row.id === fromRowId);
    const toIndex = rows.findIndex((row) => row.id === toRowId);
    if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return;
    const nextRows = [...rows];
    const [movedRow] = nextRows.splice(fromIndex, 1);
    if (!movedRow) return;
    nextRows.splice(toIndex, 0, movedRow);
    onRowsChange(nextRows);
  }

  function removeRow(rowId: string) {
    if ((deliveredQuantities.get(rowId) ?? 0) > 0) {
      toast.error("A delivered line cannot be removed.");
      return;
    }
    const nextRows = rows.filter((row) => row.id !== rowId);
    onRowsChange(nextRows.length || isQuotationLinked ? nextRows : [createBlankSalesOrderItem()]);
  }

  return (
    <>
      <ModuleDataEntry
        disableClipboardShortcuts
        columns={visibleColumns}
        columnOptions={columnOptions}
        headerActions={!isQuotationLinked ? <SalesQuotationImportPanel documentName="Sales Order" isReadonly={isReadonly} discountReadonly={!canEditDiscount} itemOptions={itemOptions} discountOptions={discountOptions} onImport={(imported) => onRowsChange(mergeSalesQuotationImportedItems(rows, imported))} /> : undefined}
        emptyRowLabel="sales order line"
        error={error}
        exportOptions={[
          { id: "csv", label: "CSV", onSelect: () => undefined },
          { id: "excel", label: "Excel", onSelect: () => undefined },
          { id: "pdf", label: "PDF", onSelect: () => undefined },
        ]}
        fitColumnsToContainer
        hideAddButton={isQuotationLinked}
        isDraggable
        isReadonly={isReadonly}
        rows={rows}
        summaryCells={{
          quantity: formatQuantity(rows.reduce((sum, row) => sum + Number(row.quantity), 0)),
          sqQuantity: formatQuantity(rows.reduce((sum, row) => sum + (quotedQuantities.get(row.id) ?? 0), 0)),
          remainingQuantity: formatQuantity(rows.reduce((sum, row) => sum + (remainingQuantities.get(row.id) ?? 0), 0)),
          deliveredQuantity: formatQuantity(rows.reduce((sum, row) => sum + (deliveredQuantities.get(row.id) ?? 0), 0)),          grossAmount: formatSalesQuotationCurrency(totals.grossAmount),
          vatAmount: formatSalesQuotationCurrency(totals.vatAmount),
          grossWithVatAmount: formatSalesQuotationCurrency(rows.reduce((total, item) => total + getSalesQuotationItemGrossAmount(item), 0)),
          ewtAmount: formatSalesQuotationCurrency(totals.ewtAmount),
          discountAmount: formatSalesQuotationCurrency(totals.discountAmount),
          netOfVatAmount: formatSalesQuotationCurrency(totals.netOfVatAmount),
          netAmount: formatSalesQuotationCurrency(totals.netAmount),
        }}
        title="Items"
        onAddRows={addRows}
        onAutoColumnWidth={() => undefined}
        onClearRows={isQuotationLinked || [...deliveredQuantities.values()].some((quantity) => quantity > 0) ? undefined : clearRows}
        onDuplicateRow={isQuotationLinked ? undefined : duplicateRow}
        onFitColumnWidth={() => undefined}
        onInsertRow={isQuotationLinked ? undefined : insertRow}
        onMoveRow={moveRow}
        onRemoveRow={removeRow}
        onResetColumns={() => {
          cwtVisibilityChanged.current = true;
          onRowsChange(rows.map((row) => recalculateSalesQuotationItem({ ...row, ewtRate: 0, ewtAmount: 0 })));
          setShowEwt(false);
          resetVisibleColumnIds();
        }}
        onToggleColumnVisibility={toggleColumnVisibility}
        onUpdateColumnHeader={() => undefined}
        onUpdateColumnWidth={() => undefined}
      />
      <SalesEntryMaintenanceDrawers drawer={maintenance.drawer} onClose={() => setDrawer(undefined)} onUpdateEntry={updateEntry} />
    </>
  );
}

function createBlankSalesOrderItem(): SalesQuotationItem {
  return { ...emptySalesQuotationItem, id: createSalesQuotationId("item") };
}

function shouldClearEntry(entry: SalesQuotationItem, action: Exclude<ModuleDataEntryClearAction, "all">) {
  const hasData = entryHasData(entry);
  if (action === "with-data") return hasData;
  if (action === "incomplete") return hasData && !entryIsComplete(entry);
  return !hasData;
}

function entryHasData(entry: SalesQuotationItem) {
  return Boolean(
    entry.itemCode.trim() ||
    entry.barcode.trim() ||
    entry.itemName.trim() ||
    entry.itemCategory.trim() ||
    entry.responsibilityCenter.trim() ||
    Number(entry.quantity) ||
    Number(entry.itemPrice),
  );
}

function entryIsComplete(entry: SalesQuotationItem) {
  return Boolean(
    entry.itemCode.trim() && entry.itemName.trim() && entry.uom.trim() && Number(entry.quantity) > 0 && Number(entry.itemPrice) >= 0,
  );
}

function quantityColumn(id: string, header: string, quantities: ReadonlyMap<string, number>): ModuleDataEntryColumn<SalesQuotationItem> {
  return {
    id,
    header,
    width: 108,
    widthClassName: "w-[6.75rem]",
    renderCell: (row) => <ModuleDataEntryReadonlyCell align="right" value={formatQuantity(quantities.get(row.id) ?? 0)} />,
  };
}

function formatQuantity(quantity: number) {
  return quantity.toLocaleString("en-US", { maximumFractionDigits: 6 });
}

function showQuantityLimitError(limit: number) {
  toast.error("Order quantity cannot exceed " + formatQuantity(limit) + ".", { id: "sales-order-quantity-limit" });
}
