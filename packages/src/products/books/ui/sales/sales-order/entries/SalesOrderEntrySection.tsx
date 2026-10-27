import { useCallback, useMemo, useState } from "react";
import { DefaultVisibleSalesOrderColumnIds } from "@gr8books/frontend/products/books/constants/sales/sales-order/SalesOrderConstants";
import {
  createSalesQuotationId,
  emptySalesQuotationItem,
  formatSalesQuotationCurrency,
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
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<SalesQuotationItem>) => {
      onRowsChange(
        rows.map((row) => {
          if (row.id !== rowId) return row;
          return recalculateSalesQuotationItem({ ...row, ...updates });
        }),
      );
    },
    [onRowsChange, rows],
  );
  const totals = useMemo(() => getSalesQuotationTotals({ items: rows }), [rows]);
  const columns = useMemo<ModuleDataEntryColumn<SalesQuotationItem>[]>(
    () => createSalesQuotationLineColumns(isReadonly, updateEntry, itemOptions, discountOptions),
    [discountOptions, isReadonly, itemOptions, updateEntry],
  );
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
      onResetColumns={() => setVisibleColumnIds([...DefaultVisibleSalesOrderColumnIds])}
      onToggleColumnVisibility={(columnId, isVisible) =>
        setVisibleColumnIds((current) =>
          isVisible ? (current.includes(columnId) ? current : [...current, columnId]) : current.filter((id) => id !== columnId),
        )
      }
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
