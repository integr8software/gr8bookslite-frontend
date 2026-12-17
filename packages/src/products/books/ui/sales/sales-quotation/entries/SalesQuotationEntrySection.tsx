import { SalesEntryMaintenanceDrawers, type SalesEntryItemSource } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesEntryMaintenanceDrawers";
import { useSalesEntryMaintenance } from "@gr8books/frontend/products/books/hooks/sales/useSalesEntryMaintenance";
import { useCallback, useEffect, useMemo, useState } from "react";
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
import type { ItemType } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-setup/discounts/DiscountsTypes";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { createSalesQuotationLineColumns } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/entries/SalesQuotationLineColumns";
import { pasteModuleDataEntryExcelRows } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryExcelPaste";
import { SalesQuotationImportPanel } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/entries/SalesQuotationImportPanel";
import { mergeSalesQuotationImportedItems } from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationImportData";

type SalesQuotationEntrySectionProps = {
  error?: string;
  isReadonly: boolean;
  discountReadonly?: boolean;
  isCwtRateFromParty: boolean;
  cwtEnabled: boolean;
  itemOptions: ItemRecord[];
  discountOptions: Discount[];
  title?: string;
  requiredItemType?: ItemType;
  /** Master record the line "Add" action creates: Item Master (goods, default) or Services. */
  itemSource?: SalesEntryItemSource;
  /** Show amount columns in the SQ totals order (DISCT AMT, LESS DISCR, NET AMT, VAT, TOTAL AMT). */
  useSummaryColumnOrder?: boolean;
  enableImport?: boolean;
  rows: SalesQuotationItem[];
  onCwtEnabledChange: (enabled: boolean) => void;
  onRowsChange: (rows: SalesQuotationItem[]) => void;
};

const DefaultVisibleSalesQuotationColumnIds = [
  "itemCode",
  "itemName",
  "uom",
  "quantity",
  "itemPrice",
  "grossAmount",
  "vatAmount",
  "netAmount",
];

const SummaryVisibleSalesQuotationColumnIds = [
  "itemCode",
  "itemName",
  "uom",
  "quantity",
  "itemPrice",
  "grossAmount",
  "netOfVatAmount",
  "vatAmount",
  "grossWithVatAmount",
];

const DefaultSalesQuotationColumnWidths: Record<string, number> = {
  itemCode: 96,
  itemName: 160,
  uom: 80,
  quantity: 80,
  itemPrice: 100,
  grossAmount: 120,
  vatAmount: 100,
  grossWithVatAmount: 120,
  discountMaintenanceId: 180,
  discountValue: 140,
  netAmount: 110,
};

/** Discount columns stay hidden until a line has a discount (or the user shows them from Column). */
const SalesQuotationDiscountColumnIds = ["discountMaintenanceId", "discountValue", "discountAmount"];

/** Services records have no item code, barcode, or category, so those inventory columns are dropped. */
const ServiceSourceHiddenColumnIds = ["itemCode", "barcode", "itemCategory"];

const ServiceSourceColumnHeaders: Record<string, string> = {
  itemName: "Service",
  uom: "Unit",
  itemPrice: "Service Rate",
};

export function SalesQuotationEntrySection({
  error,
  isReadonly,
  discountReadonly = false,
  isCwtRateFromParty,
  cwtEnabled,
  itemOptions,
  discountOptions,
  title = "Items",
  requiredItemType,
  itemSource = "item-master",
  useSummaryColumnOrder = false,
  enableImport = false,
  onCwtEnabledChange,
  onRowsChange,
  rows,
}: SalesQuotationEntrySectionProps) {
  const defaultVisibleColumnIds = useSummaryColumnOrder ? SummaryVisibleSalesQuotationColumnIds : DefaultVisibleSalesQuotationColumnIds;
  const maintenance = useSalesEntryMaintenance();
  const { canCreateDiscount, setDrawer } = maintenance;
  const isServiceSource = itemSource === "services";
  const canCreateItem = isServiceSource ? maintenance.canCreateService : maintenance.canCreateItem;
  const [visibleColumnIds, setVisibleColumnIds] = useState<string[]>(defaultVisibleColumnIds);
  useEffect(() => {
    setVisibleColumnIds((current) => cwtEnabled
      ? [...new Set([...current, "ewtRate", "ewtAmount"])]
      : current.filter((id) => id !== "ewtRate" && id !== "ewtAmount"));
  }, [cwtEnabled]);
  const hasDiscount = rows.some((row) => Boolean(row.discountMaintenanceId) || Number(row.discountAmount) > 0);
  useEffect(() => {
    if (hasDiscount) setVisibleColumnIds((current) => [...new Set([...current, ...SalesQuotationDiscountColumnIds])]);
  }, [hasDiscount]);
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<SalesQuotationItem>) => {
      onRowsChange(rows.map((row) => {
        if (row.id !== rowId) return row;
        const nextRow = { ...row, ...updates };
        const hasDiscountValues = updates.discountMaintenanceId !== undefined &&
          (updates.discountValueType !== undefined || updates.discountPercent !== undefined || updates.discountAmount !== undefined);
        const discount = hasDiscountValues ? undefined : discountOptions.find((option) => option.id === nextRow.discountMaintenanceId);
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
    () => {
      const lineColumns = createSalesQuotationLineColumns(isReadonly, updateEntry, itemOptions, discountOptions, isCwtRateFromParty, true, {
        isDiscountLocked: discountReadonly,
        isVatInclusiveLocked: !isServiceSource,
        addItemLabel: isServiceSource ? "Add Service" : undefined,
        itemPlaceholder: isServiceSource ? "Select service" : undefined,
        itemSearchPlaceholder: isServiceSource ? "Search service name" : undefined,
        useSummaryColumnOrder,
        onAddItem: canCreateItem ? (rowId) => setDrawer({ rowId, type: "item" }) : undefined,
        onAddDiscount: canCreateDiscount && !discountReadonly ? (rowId) => setDrawer({ rowId, type: "discount", mode: "add" }) : undefined,
      });
      if (!isServiceSource) return lineColumns;
      return lineColumns
        .filter((column) => !ServiceSourceHiddenColumnIds.includes(column.id))
        .map((column) => ({ ...column, header: ServiceSourceColumnHeaders[column.id] ?? column.header }));
    },
    [canCreateDiscount, canCreateItem, discountOptions, discountReadonly, isCwtRateFromParty, isReadonly, isServiceSource, itemOptions, setDrawer, updateEntry, useSummaryColumnOrder],
  );
  const visibleColumns = useMemo(
    () =>
      columns
        .filter((column) => visibleColumnIds.includes(column.id))
        .map((column) => ({ ...column, width: DefaultSalesQuotationColumnWidths[column.id] ?? column.width })),
    [columns, visibleColumnIds],
  );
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

  function pasteExcelRows(target: import("@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes").ModuleDataEntryCellTarget, pastedRows: string[][]) {
    if (isReadonly) return;
    const readonlyIds = new Set(["grossAmount", "grossWithVatAmount", "ewtAmount", "discountAmount", "vatAmount", "netOfVatAmount", "netAmount"]);
    onRowsChange(pasteModuleDataEntryExcelRows({
      rows,
      pastedRows,
      target,
      columns: visibleColumns.map((column) => ({ id: column.id, label: column.header, readonly: readonlyIds.has(column.id) })),
      createRow: createBlankSalesQuotationItem,
      updateRow: recalculateSalesQuotationItem,
    }));
  }

  function toggleColumnVisibility(columnId: string, isVisible: boolean) {
    if (columnId === "ewtRate" || columnId === "ewtAmount") {
      onCwtEnabledChange(isVisible);
      setVisibleColumnIds((current) => isVisible
        ? [...new Set([...current, "ewtRate", "ewtAmount"])]
        : current.filter((id) => id !== "ewtRate" && id !== "ewtAmount"));
      return;
    }
    setVisibleColumnIds((current) => isVisible
      ? (current.includes(columnId) ? current : [...current, columnId])
      : current.filter((id) => id !== columnId));
  }

  return (
    <div className="sales-quotation-entry">
      <ModuleDataEntry
        disableClipboardShortcuts={enableImport}
        addButtonLabel={isServiceSource ? "Add Service" : undefined}
        columns={visibleColumns}
        columnOptions={columnOptions}
        description={enableImport ? undefined : "Select a cell and paste rows copied from Excel. Column headers are matched automatically when included."}
        headerActions={enableImport ? <SalesQuotationImportPanel isReadonly={isReadonly} discountReadonly={discountReadonly} itemOptions={itemOptions} discountOptions={discountOptions} onImport={(imported) => {
          onRowsChange(mergeSalesQuotationImportedItems(rows, imported));
        }} /> : undefined}
        emptyRowLabel={title === "Services" ? "service" : "row"}
        error={error}
        exportOptions={[
          { id: "csv", label: "CSV", onSelect: () => undefined },
          { id: "excel", label: "Excel", onSelect: () => undefined },
          { id: "pdf", label: "PDF", onSelect: () => undefined },
        ]}
        fitColumnsToContainer
        isDraggable
        isReadonly={isReadonly}
        rows={rows}
        summaryCells={{
          quantity: rows.reduce((sum, row) => sum + Number(row.quantity), 0).toLocaleString("en-US", { maximumFractionDigits: 6 }),
          grossAmount: formatSummaryAmount(totals.grossAmount),
          vatAmount: formatSummaryAmount(totals.vatAmount),
          grossWithVatAmount: formatSummaryAmount(rows.reduce((total, item) => total + getSalesQuotationItemGrossAmount(item), 0)),
          ewtAmount: formatSummaryAmount(totals.ewtAmount),
          discountAmount: formatSummaryAmount(totals.discountAmount),
          netOfVatAmount: formatSummaryAmount(totals.netOfVatAmount),
          netAmount: formatSummaryAmount(totals.netAmount),
        }}
        summaryRowHeader="Totals"
        title={title}
        onAddRows={addRows}
        onAutoColumnWidth={() => undefined}
        onClearRows={clearRows}
        onDuplicateRow={duplicateRow}
        onFitColumnWidth={() => undefined}
        onPasteCells={enableImport ? undefined : pasteExcelRows}
        onInsertRow={insertRow}
        onMoveRow={moveRow}
        onRemoveRow={removeRow}
        onResetColumns={() => {
          onCwtEnabledChange(false);
          setVisibleColumnIds(hasDiscount ? [...defaultVisibleColumnIds, ...SalesQuotationDiscountColumnIds] : defaultVisibleColumnIds);
        }}
        onToggleColumnVisibility={toggleColumnVisibility}
        onUpdateColumnHeader={() => undefined}
        onUpdateColumnWidth={() => undefined}
      />
      <SalesEntryMaintenanceDrawers drawer={maintenance.drawer} onClose={() => setDrawer(undefined)} onUpdateEntry={updateEntry} requiredItemType={requiredItemType} itemSource={itemSource} />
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
