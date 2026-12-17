import { useCallback, useMemo, useState } from "react";
import {
  createBlankPurchaseOrderAccountingEntry,
  createBlankPurchaseOrderItem,
  createPurchaseOrderId,
  formatPurchaseOrderAmount,
  formatPurchaseOrderDetailAmount,
  getPurchaseOrderTotals,
  recalculatePurchaseOrderItem,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import type { PurchaseOrderAccountingEntry, PurchaseOrderCopySource, PurchaseOrderItem, PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { PurchaseRequestRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import type { PurchasingAccountingColumnId, PurchasingEntryTab } from "@gr8books/frontend/products/books/types/purchasing/PurchasingAccountingTypes";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { ServiceMaintenanceOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { useAlphanumericTaxCodes } from "@gr8books/frontend/shared/hooks/tax/useAlphanumericTaxCodeOptions";
import { createEwtOptions } from "@gr8books/frontend/shared/data/tax/TaxData";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
  type ModuleDataEntryExportOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import {
  createPurchaseOrderLineColumns,
  getPurchaseOrderDefaultVisibleColumnIds,
} from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/entries/PurchaseOrderLineColumns";
import {
  duplicateEntryRow,
  insertEntryRow,
  moveEntryRow,
  normalizePurchaseOrderEntry as normalizeEntry,
  removeEntryRow,
  shouldClearPurchaseOrderAccountingEntry as shouldClearAccountingEntry,
  shouldClearPurchaseOrderEntry as shouldClearEntry,
} from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/entries/PurchaseOrderEntrySectionUtils";
import {
  createPurchasingAccountingEntryColumns,
  PurchasingAccountingDefaultVisibleColumnIds,
  PurchasingAccountingProtectedColumnIds,
} from "@gr8books/frontend/products/books/ui/purchasing/shared/PurchasingAccountingEntryColumns";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { mergePurchaseOrderImportedItems } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderImportData";
import { PurchaseOrderImportPanel } from "@gr8books/frontend/products/books/ui/purchasing/purchase-order/entries/PurchaseOrderImportPanel";

type PurchaseOrderEntrySectionProps = {
	tab?: PurchasingEntryTab;
  accountingRows: PurchaseOrderAccountingEntry[];
  error?: string;
  itemDescriptionOptions: ItemRecord[];
  isReadonly: boolean;
  purchaseType: string;
  vatInclusiveMode: "VAT Inc" | "VAT Ex";
  copyFromSource?: PurchaseOrderCopySource;
  currentOrderId?: string;
  orders: PurchaseOrderRecord[];
  purchaseRequests: PurchaseRequestRecord[];
  rows: PurchaseOrderItem[];
  serviceDescriptionOptions: ServiceMaintenanceOptionResponseDto[];
  onAccountingRowsChange: (rows: PurchaseOrderAccountingEntry[]) => void;
  onRowsChange: (rows: PurchaseOrderItem[]) => void;
};

export function PurchaseOrderEntrySection({
	tab = "details",
  accountingRows,
  error,
  itemDescriptionOptions,
  isReadonly,
  onAccountingRowsChange,
  onRowsChange,
  purchaseType,
  vatInclusiveMode,
  copyFromSource = "",
  currentOrderId,
  orders,
  purchaseRequests,
  rows,
  serviceDescriptionOptions,
}: PurchaseOrderEntrySectionProps) {
  const activeTab = tab;
  const [lineColumnIdsByPurchaseType, setLineColumnIdsByPurchaseType] = useState<Record<string, string[]>>({});
  const purchaseTypeKey = purchaseType.toLowerCase();
  const sourceHiddenColumnId = copyFromSource === "Purchase Request" ? "canvassNo" : copyFromSource === "Canvass" ? "linePrNo" : "";
  const defaultVisibleColumnIds = getPurchaseOrderDefaultVisibleColumnIds(purchaseType);
  if (copyFromSource === "Purchase Request") defaultVisibleColumnIds.push("barcode", "responsibilityCenter");
  // Lines prefilled with a Responsibility Center (e.g. by the AI assistant) show that column too.
  else if (rows.some((row) => row.responsibilityCenter.trim())) defaultVisibleColumnIds.push("responsibilityCenter");
  const visibleLineColumnIds = (lineColumnIdsByPurchaseType[purchaseTypeKey] ?? defaultVisibleColumnIds).filter(
    (columnId) => columnId !== sourceHiddenColumnId,
  );
  const [visibleAccountingColumnIds, setVisibleAccountingColumnIds] = useState<PurchasingAccountingColumnId[]>([
    ...PurchasingAccountingDefaultVisibleColumnIds,
  ]);
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<PurchaseOrderItem>) => {
      onRowsChange(
        rows.map((row) => {
          if (row.id !== rowId) return row;

          return recalculatePurchaseOrderItem(normalizeEntry({ ...row, ...updates }));
        }),
      );
    },
    [onRowsChange, rows],
  );
  const updateAccountingEntry = useCallback(
    (rowId: string, updates: Partial<Omit<PurchaseOrderAccountingEntry, "id">>) => {
      onAccountingRowsChange(accountingRows.map((row) => (row.id === rowId ? { ...row, ...updates } : row)));
    },
    [accountingRows, onAccountingRowsChange],
  );
  const taxCodesQuery = useAlphanumericTaxCodes();
  const taxCodes = useMemo(() => taxCodesQuery.data ?? [], [taxCodesQuery.data]);
  const atcOptions = useMemo(() => createEwtOptions(taxCodes), [taxCodes]);
  const totals = useMemo(() => getPurchaseOrderTotals({ items: rows }), [rows]);
  const remainingPrQuantityByEntryId = useMemo(() => {
    const requestLineQuantities = new Map<string, number>();
    purchaseRequests.forEach((request) => request.items.forEach((item) => requestLineQuantities.set(item.id, Number(item.quantity) || 0)));
    rows.forEach((row) => {
      if (row.purchaseRequestEntryId && !requestLineQuantities.has(row.purchaseRequestEntryId)) {
        requestLineQuantities.set(row.purchaseRequestEntryId, Number(row.prQuantity) || 0);
      }
    });

    const reservedQuantities = new Map<string, number>();
    orders
      .filter((order) => order.id !== currentOrderId && ["For Approval", "Closed"].includes(order.status))
      .forEach((order) => order.items.forEach((item) => {
        if (!item.purchaseRequestEntryId) return;
        reservedQuantities.set(
          item.purchaseRequestEntryId,
          (reservedQuantities.get(item.purchaseRequestEntryId) ?? 0) + (Number(item.quantity) || 0),
        );
      }));

    return new Map(
      [...requestLineQuantities].map(([entryId, requestQty]) => [
        entryId,
        Math.max(requestQty - (reservedQuantities.get(entryId) ?? 0), 0),
      ]),
    );
  }, [currentOrderId, orders, purchaseRequests, rows]);
  const quantityTotals = useMemo(
    () =>
      rows.reduce(
        (current, row) => ({
          poQuantity: current.poQuantity + (Number(row.quantity) || 0),
          prQuantity: current.prQuantity + (Number(row.prQuantity) || 0),
        }),
        { poQuantity: 0, prQuantity: 0 },
      ),
    [rows],
  );
  const totalPrice = rows.reduce((sum, row) => sum + (Number(row.cost) || 0), 0);
  const allColumns = useMemo<ModuleDataEntryColumn<PurchaseOrderItem>[]>(
    () =>
      createPurchaseOrderLineColumns(
        isReadonly,
        updateEntry,
        purchaseType,
        serviceDescriptionOptions,
        itemDescriptionOptions,
        atcOptions,
        taxCodes,
        remainingPrQuantityByEntryId,
      ),
    [atcOptions, isReadonly, itemDescriptionOptions, purchaseType, remainingPrQuantityByEntryId, serviceDescriptionOptions, taxCodes, updateEntry],
  );
  const columns = useMemo(
    () => allColumns.filter((column) => visibleLineColumnIds.includes(column.id)),
    [allColumns, visibleLineColumnIds],
  );
  const accountingColumns = useMemo(
    () => createPurchasingAccountingEntryColumns(isReadonly, updateAccountingEntry),
    [isReadonly, updateAccountingEntry],
  );
  const visibleAccountingColumns = useMemo(
    () => accountingColumns.filter((column) => visibleAccountingColumnIds.includes(column.id as PurchasingAccountingColumnId)),
    [accountingColumns, visibleAccountingColumnIds],
  );
  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      allColumns.map((column) => ({
        id: column.id,
        isHideable: !["itemName", "quantity"].includes(column.id),
        isVisible: visibleLineColumnIds.includes(column.id),
        label: column.header,
        width: column.width,
        widthMode: column.widthMode,
      })),
    [allColumns, visibleLineColumnIds],
  );

  if (activeTab === "accounting") {
    return (
      <ModuleDataEntry
        isSquare
        isRowNumberColumnFixed
        columns={visibleAccountingColumns}
        columnOptions={createAccountingColumnOptions(accountingColumns, visibleAccountingColumnIds)}
        description=""
        emptyRowLabel="accounting entry"
        error={error}
        exportOptions={EntryExportOptions}
        isDraggable
        isReadonly={isReadonly}
        rows={accountingRows}
        summaryCells={createAccountingSummaryCells(accountingRows)}
        title="Accounting Entries"
        onAddRows={(count) =>
          onAccountingRowsChange([...accountingRows, ...Array.from({ length: count }, () => createBlankPurchaseOrderAccountingEntry())])
        }
        onAutoColumnWidth={() => undefined}
        onClearRows={(action) =>
          onAccountingRowsChange(clearAccountingRows(accountingRows, action, createBlankPurchaseOrderAccountingEntry))
        }
        onDuplicateRow={(rowId) =>
          onAccountingRowsChange(duplicateEntryRow(accountingRows, rowId, () => createBlankPurchaseOrderAccountingEntry().id))
        }
        onFitColumnWidth={() => undefined}
        onImport={() => undefined}
        onInsertRow={(rowId, position) =>
          onAccountingRowsChange(insertEntryRow(accountingRows, rowId, position, createBlankPurchaseOrderAccountingEntry))
        }
        onMoveRow={(fromRowId, toRowId) => onAccountingRowsChange(moveEntryRow(accountingRows, fromRowId, toRowId))}
        onRemoveRow={(rowId) => onAccountingRowsChange(removeEntryRow(accountingRows, rowId, createBlankPurchaseOrderAccountingEntry))}
        onToggleColumnVisibility={(columnId, isVisible) =>
          setVisibleAccountingColumnIds((current) =>
            toggleAccountingColumnVisibility(current, columnId as PurchasingAccountingColumnId, isVisible),
          )
        }
        onUpdateColumnHeader={() => undefined}
        onUpdateColumnWidth={() => undefined}
      />
    );
  }

  function addRows(count: number) {
    const defaultVatable = rows.some((r) => r.vatable === "True") ? "True" : (rows[0]?.vatable ?? "False");
    const defaultVatInc = vatInclusiveMode === "VAT Inc" ? "True" : "False";
    const defaultAtc = rows.find((r) => r.atcCode)?.atcCode ?? "";
    const defaultEwt = rows.find((r) => r.ewt)?.ewt ?? "";

    onRowsChange([
      ...rows,
      ...Array.from({ length: count }, () =>
        createBlankPurchaseOrderItem({
          vatable: defaultVatable,
          vatInclusive: defaultVatInc,
          atcCode: defaultAtc,
          ewt: defaultEwt,
        }),
      ),
    ]);
  }

  function clearRows(action: ModuleDataEntryClearAction) {
    if (action === "all") {
      onRowsChange([createBlankPurchaseOrderItem({ vatInclusive: vatInclusiveMode === "VAT Inc" ? "True" : "False" })]);
      return;
    }

    const nextRows = rows.filter((row) => !shouldClearEntry(row, action));
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankPurchaseOrderItem({ vatInclusive: vatInclusiveMode === "VAT Inc" ? "True" : "False" })]);
  }

  function duplicateRow(rowId: string) {
    const rowIndex = rows.findIndex((row) => row.id === rowId);
    const row = rows[rowIndex];

    if (!row) return;

    const nextRows = [...rows];
    nextRows.splice(rowIndex + 1, 0, {
      ...row,
      id: createPurchaseOrderId("item"),
    });
    onRowsChange(nextRows);
  }

  function insertRow(rowId: string, position: "above" | "below") {
    const rowIndex = rows.findIndex((row) => row.id === rowId);

    if (rowIndex < 0) return;

    const baseRow = rows[rowIndex];
    const newBlank = createBlankPurchaseOrderItem({
      vatable: baseRow?.vatable ?? "False",
      vatInclusive: vatInclusiveMode === "VAT Inc" ? "True" : "False",
      atcCode: baseRow?.atcCode ?? "",
      ewt: baseRow?.ewt ?? "",
    });

    const nextRows = [...rows];
    nextRows.splice(position === "above" ? rowIndex : rowIndex + 1, 0, newBlank);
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
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankPurchaseOrderItem({ vatInclusive: vatInclusiveMode === "VAT Inc" ? "True" : "False" })]);
  }

  return (
    <section className="grid gap-3">
      <ModuleDataEntry
        disableClipboardShortcuts
        embedded
        isSquare
        isRowNumberColumnFixed
        rowNumberColumnWidth={isReadonly ? 64 : undefined}
        columns={columns}
        columnOptions={columnOptions}
        description="Paste spreadsheet rows or upload a CSV/TSV file to import details, or enter rows directly."
        emptyRowLabel="purchase order row"
        error={error}
        exportOptions={[...EntryExportOptions]}
        isDraggable
        isReadonly={isReadonly}
        headerActions={<PurchaseOrderImportPanel isReadonly={isReadonly} purchaseType={purchaseType} vatInclusiveMode={vatInclusiveMode} itemOptions={itemDescriptionOptions} serviceOptions={serviceDescriptionOptions} onImport={(imported) => onRowsChange(mergePurchaseOrderImportedItems(rows, imported))} />}
        rows={rows}
        summaryCells={{
          cost: formatPurchaseOrderDetailAmount(totalPrice),
          ewt: formatPurchaseOrderDetailAmount(totals.ewtAmount),
          discountAmount: formatPurchaseOrderDetailAmount(totals.discountAmount),
          grossAmount: formatPurchaseOrderDetailAmount(totals.grossAmount),
          netAmount: formatPurchaseOrderDetailAmount(totals.netAmount),
          netOfVatAmount: formatPurchaseOrderDetailAmount(totals.netOfVatAmount),
          prQuantity: formatPurchaseOrderDetailAmount(quantityTotals.prQuantity),
          remainingPrQty: "",
          quantity: formatPurchaseOrderDetailAmount(quantityTotals.poQuantity),
          vatAmount: formatPurchaseOrderDetailAmount(totals.vatAmount),
        }}
        summaryRowHeader="Totals"
        title="Purchase Order Details"
        onAddRows={addRows}
        onAutoColumnWidth={() => undefined}
        onClearRows={clearRows}
        onDuplicateRow={duplicateRow}
        onFitColumnWidth={() => undefined}
        onInsertRow={insertRow}
        onMoveRow={moveRow}
        onRemoveRow={removeRow}
        onResetColumns={() =>
          setLineColumnIdsByPurchaseType((current) => {
            const next = { ...current };
            delete next[purchaseTypeKey];
            return next;
          })
        }
        onToggleColumnVisibility={(columnId, isVisible) =>
          setLineColumnIdsByPurchaseType((current) => ({
            ...current,
            [purchaseTypeKey]: toggleLineColumnVisibility(
              current[purchaseTypeKey] ?? visibleLineColumnIds,
              allColumns,
              columnId,
              isVisible,
            ),
          }))
        }
        onUpdateColumnHeader={() => undefined}
        onUpdateColumnWidth={() => undefined}
      />
    </section>
  );
}

export function PurchaseOrderTotalsSummary({ currency, rows }: { currency: string; rows: PurchaseOrderItem[] }) {
  const totals = getPurchaseOrderTotals({ items: rows });

  return (
    <TransactionTotalsSummary
      title="Purchase Order Totals"
      rows={[
        { label: "Subtotal (Gross)", value: `${currency} ${formatPurchaseOrderAmount(totals.grossAmount)}` },
        { label: "Discount", value: `(${currency} ${formatPurchaseOrderAmount(totals.discountAmount)})` },
        { label: "VAT", value: `${currency} ${formatPurchaseOrderAmount(totals.vatAmount)}` },
        { label: "EWT", value: `(${currency} ${formatPurchaseOrderAmount(totals.ewtAmount)})` },
      ]}
      totalLabel="Total PO Amount"
      totalValue={`${currency} ${formatPurchaseOrderAmount(totals.netAmount)}`}
    />
  );
}

function toggleLineColumnVisibility(
  current: string[],
  columns: ModuleDataEntryColumn<PurchaseOrderItem>[],
  columnId: string,
  isVisible: boolean,
) {
  const visibleIds = new Set(current);
  if (isVisible) visibleIds.add(columnId);
  else visibleIds.delete(columnId);
  return columns.map((column) => column.id).filter((id) => visibleIds.has(id));
}

function createAccountingColumnOptions(
  columns: ModuleDataEntryColumn<PurchaseOrderAccountingEntry>[],
  visibleColumnIds: PurchasingAccountingColumnId[],
): ModuleDataEntryColumnOption[] {
  return columns.map((column) => ({
    id: column.id,
    isHideable: !PurchasingAccountingProtectedColumnIds.has(column.id as PurchasingAccountingColumnId),
    isVisible: visibleColumnIds.includes(column.id as PurchasingAccountingColumnId),
    label: column.header,
    width: column.width,
    widthMode: column.widthMode,
  }));
}

function toggleAccountingColumnVisibility(
  current: PurchasingAccountingColumnId[],
  columnId: PurchasingAccountingColumnId,
  isVisible: boolean,
) {
  if (PurchasingAccountingProtectedColumnIds.has(columnId)) return current;
  if (isVisible) return current.includes(columnId) ? current : [...current, columnId];
  return current.filter((currentColumnId) => currentColumnId !== columnId);
}

function createAccountingSummaryCells(rows: PurchaseOrderAccountingEntry[]) {
  const totals = rows.reduce(
    (summary, entry) => ({
      credit: summary.credit + entry.credit,
      debit: summary.debit + entry.debit,
    }),
    { credit: 0, debit: 0 },
  );

  return {
    accountTitle: "Totals",
    credit: formatPurchaseOrderAmount(totals.credit),
    debit: formatPurchaseOrderAmount(totals.debit),
  };
}

function clearAccountingRows(
  rows: PurchaseOrderAccountingEntry[],
  action: ModuleDataEntryClearAction,
  createFallbackRow: () => PurchaseOrderAccountingEntry,
) {
  if (action === "all") return [createFallbackRow()];
  const nextRows = rows.filter((row) => !shouldClearAccountingEntry(row, action));
  return nextRows.length > 0 ? nextRows : [createFallbackRow()];
}

const EntryExportOptions = [
  { id: "csv", label: "CSV", onSelect: () => undefined },
  { id: "excel", label: "Excel", onSelect: () => undefined },
  { id: "pdf", label: "PDF", onSelect: () => undefined },
] satisfies ModuleDataEntryExportOption[];
