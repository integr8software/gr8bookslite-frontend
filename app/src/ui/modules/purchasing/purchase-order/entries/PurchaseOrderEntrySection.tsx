import { useCallback, useMemo, useState } from "react";
import {
  createBlankPurchaseOrderAccountingEntry,
  createBlankPurchaseOrderItem,
  createPurchaseOrderId,
  formatPurchaseOrderAmount,
  getPurchaseOrderTotals,
  recalculatePurchaseOrderItem,
} from "@/app/src/data/modules/purchasing/purchase-order/PurchaseOrderData";
import type { PurchaseOrderAccountingEntry, PurchaseOrderCopySource, PurchaseOrderItem } from "@/app/src/types/modules/purchasing/purchase-order/PurchaseOrderTypes";
import type { PurchasingAccountingColumnId, PurchasingEntryTab } from "@/app/src/types/modules/purchasing/PurchasingAccountingTypes";
import type { ItemRecord } from "@/app/src/types/modules/item-management/items/ItemManagementTypes";
import type { ServiceMaintenanceOptionResponseDto } from "@/app/src/generated/api/gR8BooksNeoAPI.schemas";
import { useAlphanumericTaxCodes } from "@/app/src/hooks/shared/tax/useAlphanumericTaxCodeOptions";
import { createEwtOptions } from "@/app/src/data/shared/tax/TaxData";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
  type ModuleDataEntryExportOption,
} from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntry";
import {
  createPurchaseOrderLineColumns,
  getPurchaseOrderDefaultVisibleColumnIds,
} from "@/app/src/ui/modules/purchasing/purchase-order/entries/PurchaseOrderLineColumns";
import {
  duplicateEntryRow,
  insertEntryRow,
  moveEntryRow,
  normalizePurchaseOrderEntry as normalizeEntry,
  removeEntryRow,
  shouldClearPurchaseOrderAccountingEntry as shouldClearAccountingEntry,
  shouldClearPurchaseOrderEntry as shouldClearEntry,
} from "@/app/src/ui/modules/purchasing/purchase-order/entries/PurchaseOrderEntrySectionUtils";
import {
  createPurchasingAccountingEntryColumns,
  PurchasingAccountingDefaultVisibleColumnIds,
  PurchasingAccountingProtectedColumnIds,
} from "@/app/src/ui/modules/purchasing/shared/PurchasingAccountingEntryColumns";

type PurchaseOrderEntrySectionProps = {
	tab?: PurchasingEntryTab;
  accountingRows: PurchaseOrderAccountingEntry[];
  error?: string;
  itemDescriptionOptions: ItemRecord[];
  isReadonly: boolean;
  purchaseType: string;
  vatInclusiveMode: "VAT Inc" | "VAT Ex";
  copyFromSource?: PurchaseOrderCopySource;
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
  rows,
  serviceDescriptionOptions,
}: PurchaseOrderEntrySectionProps) {
  const activeTab = tab;
  const [lineColumnIdsByPurchaseType, setLineColumnIdsByPurchaseType] = useState<Record<string, string[]>>({});
  const purchaseTypeKey = purchaseType.toLowerCase();
  const sourceHiddenColumnId = copyFromSource === "Purchase Request" ? "canvassNo" : copyFromSource === "Canvass" ? "linePrNo" : "";
  const visibleLineColumnIds = (lineColumnIdsByPurchaseType[purchaseTypeKey] ?? getPurchaseOrderDefaultVisibleColumnIds(purchaseType)).filter(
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
  const weightedAveragePrice = quantityTotals.poQuantity > 0 ? totals.grossAmount / quantityTotals.poQuantity : 0;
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
      ),
    [atcOptions, isReadonly, itemDescriptionOptions, purchaseType, serviceDescriptionOptions, taxCodes, updateEntry],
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
        isSquare
        columns={columns}
        columnOptions={columnOptions}
        description=""
        emptyRowLabel="purchase order line"
        error={error}
        exportOptions={[...EntryExportOptions]}
        isDraggable
        isReadonly={isReadonly}
        rows={rows}
        summaryCells={{
          cost: formatPurchaseOrderAmount(weightedAveragePrice),
          ewt: formatPurchaseOrderAmount(totals.ewtAmount),
          discountAmount: formatPurchaseOrderAmount(totals.discountAmount),
          grossAmount: formatPurchaseOrderAmount(totals.grossAmount),
          netAmount: formatPurchaseOrderAmount(totals.netAmount),
          netOfVatAmount: formatPurchaseOrderAmount(totals.netOfVatAmount),
          prQuantity: formatPurchaseOrderAmount(quantityTotals.prQuantity),
          quantity: formatPurchaseOrderAmount(quantityTotals.poQuantity),
          vatAmount: formatPurchaseOrderAmount(totals.vatAmount),
        }}
        summaryRowHeader="Totals"
        title="Purchase Order Details"
        onAddRows={addRows}
        onAutoColumnWidth={() => undefined}
        onClearRows={clearRows}
        onDuplicateRow={duplicateRow}
        onFitColumnWidth={() => undefined}
        onImport={() => undefined}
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
