import { useCallback, useEffect, useMemo, useState } from "react";
import { CompactSalesLineColumnWidths, DefaultVisibleSalesQuotationColumnIds } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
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
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { createSalesQuotationLineColumns } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/entries/SalesQuotationLineColumns";
import type { SalesDiscountDisplay } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDiscountDisplayToggle";

type SalesQuotationEntrySectionProps = {
  error?: string;
  isReadonly: boolean;
  isCwtRateFromParty: boolean;
  cwtEnabled: boolean;
  itemOptions: ItemRecord[];
  discountOptions: Discount[];
  currency: string;
  discountDisplay?: SalesDiscountDisplay;
  rows: SalesQuotationItem[];
  onCwtEnabledChange: (enabled: boolean) => void;
  onRowsChange: (rows: SalesQuotationItem[]) => void;
};

export function SalesQuotationEntrySection({
  error,
  isReadonly,
  isCwtRateFromParty,
  cwtEnabled,
  itemOptions,
  discountOptions,
  currency,
  discountDisplay = "entries",
  onCwtEnabledChange,
  onRowsChange,
  rows,
}: SalesQuotationEntrySectionProps) {
  const [visibleColumnIds, setVisibleColumnIds] = useState<string[]>([...DefaultVisibleSalesQuotationColumnIds]);
  useEffect(() => {
    setVisibleColumnIds((current) => cwtEnabled
      ? [...new Set([...current, "ewtRate", "ewtAmount"])]
      : current.filter((id) => id !== "ewtRate" && id !== "ewtAmount"));
  }, [cwtEnabled]);
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<SalesQuotationItem>) => {
      onRowsChange(rows.map((row) => {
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
      }));
    },
    [discountOptions, onRowsChange, rows],
  );
  const totals = useMemo(() => getSalesQuotationTotals({ items: rows }), [rows]);
  const columns = useMemo<ModuleDataEntryColumn<SalesQuotationItem>[]>(
    () => createSalesQuotationLineColumns(isReadonly, updateEntry, itemOptions, discountOptions, isCwtRateFromParty, currency, false, true),
    [currency, discountOptions, isCwtRateFromParty, isReadonly, itemOptions, updateEntry],
  );
  const visibleColumns = useMemo(
    () =>
      columns
        .filter((column) => visibleColumnIds.includes(column.id) && (discountDisplay === "entries" || !column.id.toLowerCase().includes("discount")))
        .map((column) => ({
          ...column,
          width: CompactSalesLineColumnWidths[column.id] ?? column.width,
          // Keep numeric columns compact; give the item and discount names spare space.
          preserveWidth: column.id !== "itemName" && column.id !== "discountMaintenanceId",
        })),
    [columns, discountDisplay, visibleColumnIds],
  );
  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columns.filter((column) => discountDisplay === "entries" || !column.id.toLowerCase().includes("discount")).map((column) => ({
        id: column.id,
        isHideable: !["itemCode", "itemName", "quantity"].includes(column.id),
        isVisible: visibleColumnIds.includes(column.id),
        label: column.header,
        width: column.width,
        widthMode: column.widthMode,
      })),
    [columns, discountDisplay, visibleColumnIds],
  );

  function addRows(count: number) {
    onRowsChange([...rows, ...Array.from({ length: count }, createBlankSalesQuotationItem)]);
  }

  function clearRows(action: ModuleDataEntryClearAction) {
    if (action === "all") {
      onRowsChange([createBlankSalesQuotationItem()]);
      return;
    }

    const nextRows = rows.filter((row) => !shouldClearEntry(row, action));
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankSalesQuotationItem()]);
  }

  function duplicateRow(rowId: string) {
    const rowIndex = rows.findIndex((row) => row.id === rowId);
    const row = rows[rowIndex];

    if (!row) return;

    const nextRows = [...rows];
    nextRows.splice(rowIndex + 1, 0, {
      ...row,
      id: createSalesQuotationId("item"),
    });
    onRowsChange(nextRows);
  }

  function insertRow(rowId: string, position: "above" | "below") {
    const rowIndex = rows.findIndex((row) => row.id === rowId);

    if (rowIndex < 0) return;

    const nextRows = [...rows];
    nextRows.splice(position === "above" ? rowIndex : rowIndex + 1, 0, createBlankSalesQuotationItem());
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
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankSalesQuotationItem()]);
  }

  function toggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (columnId === "ewtRate" || columnId === "ewtAmount") {
      onCwtEnabledChange(isVisible);
      setVisibleColumnIds((current) =>
        isVisible
          ? [...new Set([...current, "ewtRate", "ewtAmount"])]
          : current.filter((id) => id !== "ewtRate" && id !== "ewtAmount"),
      );
      return;
    }
    setVisibleColumnIds((current) =>
      isVisible
        ? (current.includes(columnId) ? current : [...current, columnId])
        : current.filter((id) => id !== columnId),
    );
  }

  return (
    <div className="sales-quotation-entry">
      <ModuleDataEntry
        columns={visibleColumns}
        columnOptions={columnOptions}
        description=""
        emptyRowLabel="row"
        error={error}
        fitColumnsToContainer
        exportOptions={[
          { id: "csv", label: "CSV", onSelect: () => undefined },
          { id: "excel", label: "Excel", onSelect: () => undefined },
          { id: "pdf", label: "PDF", onSelect: () => undefined },
        ]}
        isDraggable
        isReadonly={isReadonly}
        rowNumberColumnWidth={64}
        rows={rows}
        summaryCells={{
          grossAmount: formatSummaryAmount(totals.grossAmount),
          vatAmount: formatSummaryAmount(totals.vatAmount),
          grossWithVatAmount: formatSummaryAmount(rows.reduce((total, item) => total + getSalesQuotationItemGrossAmount(item), 0)),
          ewtAmount: formatSummaryAmount(totals.ewtAmount),
          discountAmount: formatSummaryAmount(totals.discountAmount),
          netOfVatAmount: formatSummaryAmount(totals.netOfVatAmount),
          netAmount: formatSummaryAmount(totals.netAmount),
        }}
        summaryRowHeader="Totals"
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
          onCwtEnabledChange(false);
          setVisibleColumnIds([...DefaultVisibleSalesQuotationColumnIds]);
        }}
        onToggleColumnVisibility={toggleColumnVisibility}
        onUpdateColumnHeader={() => undefined}
        onUpdateColumnWidth={() => undefined}
      />
    </div>
  );
}

function formatSummaryAmount(amount: number) {
  return amount === 0 ? "" : formatSalesQuotationCurrency(amount);
}

function createBlankSalesQuotationItem(): SalesQuotationItem {
  return {
    ...emptySalesQuotationItem,
    id: createSalesQuotationId("item"),
  };
}

function shouldClearEntry(entry: SalesQuotationItem, action: Exclude<ModuleDataEntryClearAction, "all">) {
  const hasData = salesQuotationEntryHasData(entry);

  if (action === "with-data") {
    return hasData;
  }

  if (action === "incomplete") {
    return hasData && !salesQuotationEntryIsComplete(entry);
  }

  return !hasData;
}

function salesQuotationEntryHasData(entry: SalesQuotationItem) {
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

function salesQuotationEntryIsComplete(entry: SalesQuotationItem) {
  return Boolean(
    entry.itemCode.trim() && entry.itemName.trim() && entry.uom.trim() && Number(entry.quantity) > 0 && Number(entry.itemPrice) >= 0,
  );
}
