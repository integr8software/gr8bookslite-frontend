import { usePersistedColumnVisibility, useStickyFlag } from "@gr8books/frontend/shared/hooks/module/usePersistedColumnVisibility";
import { useCallback, useMemo, type ReactNode } from "react";
import { createBlankSalesInvoiceLineItem } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { recalculateSalesInvoiceLineItem } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";
import { useDiscountsStore } from "@gr8books/frontend/products/books/hooks/financial-setup/discounts/useDiscounts";
import { mergeSalesInvoiceImportedItems } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceImportData";
import { SalesQuotationImportPanel } from "@gr8books/frontend/products/books/ui/sales/sales-quotation/entries/SalesQuotationImportPanel";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { SalesInvoiceLineItem } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import type { SalesInvoiceReceiptLineBalance, SalesInvoiceVatContext } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryExportOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import {
  createSalesInvoiceItemColumns,
  type SalesInvoiceDiscountControls,
} from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceEntryColumns";
import {
  calculateSalesInvoiceItemEntrySummary,
  createSalesInvoiceColumnOptions,
  shouldClearSalesInvoiceLineItem,
} from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceEntryRowUtils";

type SalesInvoiceItemEntryTableProps = {
  isReadonly: boolean;
  receiptLineBalances?: Record<string, SalesInvoiceReceiptLineBalance>;
  rows: SalesInvoiceLineItem[];
  title: ReactNode;
  vatContext?: SalesInvoiceVatContext;
  discountControls?: SalesInvoiceDiscountControls;
  onRowsChange: (rows: SalesInvoiceLineItem[]) => void;
};

export function SalesInvoiceItemEntryTable({
  discountControls,
  isReadonly,
  onRowsChange,
  receiptLineBalances,
  rows,
  title,
  vatContext,
}: SalesInvoiceItemEntryTableProps) {
  const sellableItems = useItemManagementStore(selectSellableItems);
  const discountOptions = useDiscountsStore((state) => state.discounts);
  // Column groups stay hidden while every line is empty for them, and show once a line has a value.
  const hasDiscount = useStickyFlag(rows.some((row) => Boolean(row.discountMaintenanceId) || Number(row.discount) > 0));
  const hasCwt = useStickyFlag(rows.some((row) => Number(row.ewtType) > 0 || Number(row.ewtAmount) > 0));
  const hasDeliveryReceipt = useStickyFlag(rows.some((row) => Boolean(row.sourceDeliveryReceiptLineId)));
  const [visibleColumnList, setVisibleColumnIds] = usePersistedColumnVisibility<string>("sales-invoice:details", [
    ...new Set([
      ...SalesInvoiceDefaultItemColumnIds,
      ...(hasDiscount ? SalesInvoiceDiscountColumnIds : []),
      ...(hasCwt ? SalesInvoiceCwtColumnIds : []),
      ...(hasDeliveryReceipt ? SalesInvoiceDeliveryReceiptColumnIds : []),
    ]),
  ]);
  const visibleColumnIds = useMemo(() => new Set(visibleColumnList), [visibleColumnList]);
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<SalesInvoiceLineItem>) => {
      onRowsChange(rows.map((row) => (row.id === rowId ? recalculateSalesInvoiceLineItem({ ...row, ...updates }) : row)));
    },
    [onRowsChange, rows],
  );
  const columns = useMemo(
    () => createSalesInvoiceItemColumns(isReadonly, updateEntry, sellableItems, receiptLineBalances, vatContext, discountOptions, discountControls),
    [discountControls, discountOptions, isReadonly, receiptLineBalances, sellableItems, updateEntry, vatContext],
  );
  const columnOptions = useMemo(() => createSalesInvoiceColumnOptions(columns, columns.map((column) => column.id)).map((option) => ({ ...option, isVisible: visibleColumnIds.has(option.id) })), [columns, visibleColumnIds]);
  const summary = useMemo(() => calculateSalesInvoiceItemEntrySummary(rows), [rows]);

  return (
    <div className="sales-invoice-entry [&_[data-module-data-entry-table]_th]:!border-[#102a5c]/45 [&_[data-module-data-entry-table]_td]:!border-[#102a5c]/35">
      <ModuleDataEntry
        disableClipboardShortcuts
        columns={columns.filter((column) => visibleColumnIds.has(column.id))}
        columnOptions={columnOptions}
        canConfigureColumnsWhenReadonly
        headerActions={<SalesQuotationImportPanel documentName="Sales Invoice" isReadonly={isReadonly} discountReadonly={false} itemOptions={sellableItems} discountOptions={discountOptions} onImport={(imported) => onRowsChange(mergeSalesInvoiceImportedItems(rows, imported, sellableItems))} />}
        emptyRowLabel="item"
        exportOptions={EntryExportOptions}
        fitColumnsToContainer
        isDraggable
        isReadonly={isReadonly}
        rows={rows}
        rowNumberColumnWidth={64}
        summaryCells={summary.summaryCells}
        summaryRowHeader="Total"
        title={title}
        onAddRows={(count) => onRowsChange([...rows, ...Array.from({ length: count }, () => createBlankSalesInvoiceLineItem())])}
        onAutoColumnWidth={() => undefined}
        onClearRows={(action) => clearRows(action, rows, onRowsChange)}
        onDuplicateRow={(rowId) => duplicateRow(rowId, rows, onRowsChange)}
        onFitColumnWidth={() => undefined}
        onInsertRow={(rowId, position) => insertRow(rowId, position, rows, onRowsChange)}
        onMoveRow={(fromRowId, toRowId) => moveRow(fromRowId, toRowId, rows, onRowsChange)}
        onRemoveRow={(rowId) => removeRow(rowId, rows, onRowsChange)}
        onToggleColumnVisibility={(columnId, isVisible) => setVisibleColumnIds((current) => {
          const next = new Set(current);
          if (isVisible) next.add(columnId);
          else next.delete(columnId);
          return next;
        })}
        onUpdateColumnHeader={() => undefined}
        onUpdateColumnWidth={() => undefined}
      />
    </div>
  );
}

function selectSellableItems({ items }: { items: ItemRecord[] }) {
  return items.filter((item) => item.status === "Active" && item.sellable);
}

function clearRows(action: ModuleDataEntryClearAction, rows: SalesInvoiceLineItem[], onRowsChange: (rows: SalesInvoiceLineItem[]) => void) {
  if (action === "all") {
    onRowsChange([createBlankSalesInvoiceLineItem()]);
    return;
  }

  const nextRows = rows.filter((row) => !shouldClearSalesInvoiceLineItem(row, action));
  onRowsChange(nextRows.length > 0 ? nextRows : [createBlankSalesInvoiceLineItem()]);
}

function duplicateRow(rowId: string, rows: SalesInvoiceLineItem[], onRowsChange: (rows: SalesInvoiceLineItem[]) => void) {
  const rowIndex = rows.findIndex((row) => row.id === rowId);
  const row = rows[rowIndex];

  if (!row) {
    return;
  }

  const nextRows = [...rows];
  nextRows.splice(rowIndex + 1, 0, {
    ...row,
    id: createBlankSalesInvoiceLineItem().id,
  });
  onRowsChange(nextRows);
}

function insertRow(
  rowId: string,
  position: "above" | "below",
  rows: SalesInvoiceLineItem[],
  onRowsChange: (rows: SalesInvoiceLineItem[]) => void,
) {
  const rowIndex = rows.findIndex((row) => row.id === rowId);

  if (rowIndex < 0) {
    return;
  }

  const nextRows = [...rows];
  nextRows.splice(position === "above" ? rowIndex : rowIndex + 1, 0, createBlankSalesInvoiceLineItem());
  onRowsChange(nextRows);
}

function moveRow(fromRowId: string, toRowId: string, rows: SalesInvoiceLineItem[], onRowsChange: (rows: SalesInvoiceLineItem[]) => void) {
  const fromIndex = rows.findIndex((row) => row.id === fromRowId);
  const toIndex = rows.findIndex((row) => row.id === toRowId);

  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) {
    return;
  }

  const nextRows = [...rows];
  const [movedRow] = nextRows.splice(fromIndex, 1);

  if (!movedRow) {
    return;
  }

  nextRows.splice(toIndex, 0, movedRow);
  onRowsChange(nextRows);
}

function removeRow(rowId: string, rows: SalesInvoiceLineItem[], onRowsChange: (rows: SalesInvoiceLineItem[]) => void) {
  const nextRows = rows.filter((row) => row.id !== rowId);
  onRowsChange(nextRows.length > 0 ? nextRows : [createBlankSalesInvoiceLineItem()]);
}

const EntryExportOptions = [
  { id: "csv", label: "CSV", onSelect: () => undefined },
  { id: "excel", label: "Excel", onSelect: () => undefined },
  { id: "pdf", label: "PDF", onSelect: () => undefined },
] satisfies ModuleDataEntryExportOption[];

const SalesInvoiceDefaultItemColumnIds = ["itemCode", "name", "uom", "quantity", "price", "vatRate", "vatAmount", "lineTotal", "netAmount"];
const SalesInvoiceDiscountColumnIds = ["discountMaintenanceId", "discountValueType", "discountRate", "discount"];
const SalesInvoiceCwtColumnIds = ["ewtType", "ewtAmount"];
const SalesInvoiceDeliveryReceiptColumnIds = ["drQty", "unservedDrQty"];
