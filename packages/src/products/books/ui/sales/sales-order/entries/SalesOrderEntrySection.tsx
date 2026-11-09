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
import type { Discount } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import { createSalesQuotationLineColumns } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/entries/SalesQuotationLineColumns";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";

const DefaultVisibleSalesOrderColumnIds = [
  "itemCode",
  "itemName",
  "uom",
  "quantity",
  "itemPrice",
  "grossAmount",
  "vatAmount",
  "grossWithVatAmount",
  "discountMaintenanceId",
  "discountValue",
  "netAmount",
];

type SalesOrderEntrySectionProps = {
  error?: string;
  isReadonly: boolean;
  itemOptions: ItemRecord[];
  discountOptions: Discount[];
  rows: SalesQuotationItem[];
  onRowsChange: (rows: SalesQuotationItem[]) => void;
};

export function SalesOrderEntrySection({ discountOptions, error, isReadonly, itemOptions, onRowsChange, rows }: SalesOrderEntrySectionProps) {
  const [visibleColumnIds, setVisibleColumnIds] = useState<string[]>(() => [...DefaultVisibleSalesOrderColumnIds]);
  const cwtVisibilityChanged = useRef(false);
  useEffect(() => {
    if (!cwtVisibilityChanged.current && rows.some((row) => Number(row.ewtRate) > 0)) {
      setVisibleColumnIds((current) => [...new Set([...current, "ewtRate", "ewtAmount"])]);
    }
  }, [rows]);
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<SalesQuotationItem>) => {
      onRowsChange(
        rows.map((row) => {
          if (row.id !== rowId) return row;
          const nextRow = { ...row, ...updates };
          const discount = discountOptions.find((option) => option.id === nextRow.discountMaintenanceId);
          return recalculateSalesQuotationItem(discount
            ? {
                ...nextRow,
                discountValueType: discount.discountType,
                discountPercent: discount.discountType === "Percentage" ? discount.amount : 0,
                discountAmount: discount.discountType === "Fixed" ? discount.amount : 0,
              }
            : nextRow);
        }),
      );
    },
    [onRowsChange, rows],
  );
  const totals = useMemo(() => getSalesQuotationTotals({ items: rows }), [rows]);
  const columns = useMemo<ModuleDataEntryColumn<SalesQuotationItem>[]>(
    () => createSalesQuotationLineColumns(isReadonly, updateEntry, itemOptions, discountOptions, false, true),
    [discountOptions, isReadonly, itemOptions, updateEntry],
  );

  function toggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (columnId === "ewtRate" || columnId === "ewtAmount") {
      if (!isVisible) {
        cwtVisibilityChanged.current = true;
        onRowsChange(rows.map((row) => recalculateSalesQuotationItem({ ...row, ewtRate: 0, ewtAmount: 0 })));
      }
      setVisibleColumnIds((current) => isVisible
        ? [...new Set([...current, "ewtRate", "ewtAmount"])]
        : current.filter((id) => id !== "ewtRate" && id !== "ewtAmount"));
      return;
    }
    setVisibleColumnIds((current) => isVisible
      ? (current.includes(columnId) ? current : [...current, columnId])
      : current.filter((id) => id !== columnId));
  }
  const visibleColumns = useMemo(() => columns.filter((column) => visibleColumnIds.includes(column.id)), [columns, visibleColumnIds]);
  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        isHideable: !["itemCode", "itemName", "quantity"].includes(column.id),
        isVisible: visibleColumnIds.includes(column.id),
        label: column.header,
        width: column.width,
        widthMode: column.widthMode,
      })),
    [columns, visibleColumnIds],
  );

  function addRows(count: number) {
    onRowsChange([...rows, ...Array.from({ length: count }, createBlankSalesOrderItem)]);
  }

  function clearRows(action: ModuleDataEntryClearAction) {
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
    const nextRows = rows.filter((row) => row.id !== rowId);
    onRowsChange(nextRows.length ? nextRows : [createBlankSalesOrderItem()]);
  }

  return (
    <ModuleDataEntry
      columns={visibleColumns}
      columnOptions={columnOptions}
      description=""
      emptyRowLabel="sales order line"
      error={error}
      exportOptions={[
        { id: "csv", label: "CSV", onSelect: () => undefined },
        { id: "excel", label: "Excel", onSelect: () => undefined },
        { id: "pdf", label: "PDF", onSelect: () => undefined },
      ]}
      isDraggable
      isReadonly={isReadonly}
      rows={rows}
      summaryCells={{
        grossAmount: formatSalesQuotationCurrency(totals.grossAmount),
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
      onClearRows={clearRows}
      onDuplicateRow={duplicateRow}
      onFitColumnWidth={() => undefined}
      onImport={() => undefined}
      onInsertRow={insertRow}
      onMoveRow={moveRow}
      onRemoveRow={removeRow}
      onResetColumns={() => {
        cwtVisibilityChanged.current = true;
        onRowsChange(rows.map((row) => recalculateSalesQuotationItem({ ...row, ewtRate: 0, ewtAmount: 0 })));
        setVisibleColumnIds([...DefaultVisibleSalesOrderColumnIds]);
      }}
      onToggleColumnVisibility={toggleColumnVisibility}
      onUpdateColumnHeader={() => undefined}
      onUpdateColumnWidth={() => undefined}
    />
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
