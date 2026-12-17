import { useCallback, useMemo, useState } from "react";
import {
  createBlankPurchaseRequestAccountingEntry,
  createPurchaseRequestId,
  emptyPurchaseRequestItem,
  formatPurchaseRequestCurrency,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import type {
  PurchaseRequestAccountingEntry,
  PurchaseRequestItem,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { ResponsibilityCenter } from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import type { ServiceMaintenanceOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { PurchasingAccountingColumnId, PurchasingEntryTab } from "@gr8books/frontend/products/books/types/purchasing/PurchasingAccountingTypes";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
  type ModuleDataEntryExportOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import toast from "react-hot-toast";
import { ItemActiveStatus } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import { ItemMaintenanceDrawer } from "@gr8books/frontend/products/books/ui/item-management/items/form/ItemMaintenanceDrawer";
import { PurchaseRequestInvalidServiceMessage } from "@gr8books/frontend/products/books/constants/purchasing/purchase-request/PurchaseRequestConstants";
import { ServicesStatuses } from "@gr8books/frontend/products/books/constants/financial-setup/services/ServicesConstants";
import { useSalesEntryMaintenance } from "@gr8books/frontend/products/books/hooks/sales/useSalesEntryMaintenance";
import { ServicesDrawer } from "@gr8books/frontend/products/books/ui/financial-setup/services/ServicesDrawer";
import {
  createPurchaseRequestLineColumns,
  getPurchaseRequestItemUpdates,
  getPurchaseRequestServiceUpdatesFromService,
} from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/entries/PurchaseRequestLineColumns";
import {
  createPurchasingAccountingEntryColumns,
  PurchasingAccountingDefaultVisibleColumnIds,
  PurchasingAccountingProtectedColumnIds,
} from "@gr8books/frontend/products/books/ui/purchasing/shared/PurchasingAccountingEntryColumns";
import { TransactionTotalsSummary } from "@gr8books/frontend/products/books/ui/transactions/layout/TransactionTotalsSummary";
import { mergePurchaseRequestImportedItems } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestImportData";
import { PurchaseRequestImportPanel } from "@gr8books/frontend/products/books/ui/purchasing/purchase-request/entries/PurchaseRequestImportPanel";

type PurchaseRequestEntrySectionProps = {
  tab?: PurchasingEntryTab;
  accountingRows: PurchaseRequestAccountingEntry[];
  defaultResponsibilityCenter?: { id: string; name: string };
  error?: string;
  itemDescriptionOptions: ItemRecord[];
  isReadonly: boolean;
  purchaseType?: string;
  responsibilityCenters: ResponsibilityCenter[];
  rows: PurchaseRequestItem[];
  serviceDescriptionOptions: ServiceMaintenanceOptionResponseDto[];
  onAccountingRowsChange: (rows: PurchaseRequestAccountingEntry[]) => void;
  onRowsChange: (rows: PurchaseRequestItem[]) => void;
};

export function PurchaseRequestEntrySection({
  tab = "details",
  accountingRows,
  defaultResponsibilityCenter,
  error,
  itemDescriptionOptions,
  isReadonly,
  purchaseType,
  responsibilityCenters,
  serviceDescriptionOptions,
  onAccountingRowsChange,
  onRowsChange,
  rows,
}: PurchaseRequestEntrySectionProps) {
  const activeTab = tab;
  const [visibleAccountingColumnIds, setVisibleAccountingColumnIds] = useState<PurchasingAccountingColumnId[]>([
    ...PurchasingAccountingDefaultVisibleColumnIds,
  ]);
  const [visibleLineColumnIds, setVisibleLineColumnIds] = useState<string[] | null>(null);
  const [addItemRowId, setAddItemRowId] = useState<string | null>(null);
  const [addServiceRowId, setAddServiceRowId] = useState<string | null>(null);
  const { canCreateService } = useSalesEntryMaintenance();
  const isServices = purchaseType?.toLowerCase() === "services";
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<PurchaseRequestItem>) => {
      onRowsChange(rows.map((row) => (row.id === rowId ? normalizeEntry({ ...row, ...updates }) : row)));
    },
    [onRowsChange, rows],
  );
  const updateAccountingEntry = useCallback(
    (rowId: string, updates: Partial<Omit<PurchaseRequestAccountingEntry, "id">>) => {
      onAccountingRowsChange(accountingRows.map((row) => (row.id === rowId ? { ...row, ...updates } : row)));
    },
    [accountingRows, onAccountingRowsChange],
  );
  const defaultCenterId = defaultResponsibilityCenter?.id ?? "";
  const defaultCenterName = defaultResponsibilityCenter?.name ?? "";
  const columns = useMemo<ModuleDataEntryColumn<PurchaseRequestItem>[]>(
    () =>
      createPurchaseRequestLineColumns(
        isReadonly,
        updateEntry,
        purchaseType,
        serviceDescriptionOptions,
        itemDescriptionOptions,
        responsibilityCenters,
        { id: defaultCenterId, name: defaultCenterName },
        setAddItemRowId,
        canCreateService ? setAddServiceRowId : undefined,
      ),
    [canCreateService, defaultCenterId, defaultCenterName, isReadonly, itemDescriptionOptions, purchaseType, responsibilityCenters, serviceDescriptionOptions, updateEntry],
  );
  const defaultVisibleLineColumnIds = useMemo(() => columns.filter((column) => column.id !== "lotNo").map((column) => column.id), [columns]);
  const visibleColumns = useMemo(
    () => columns.filter((column) => (visibleLineColumnIds ?? defaultVisibleLineColumnIds).includes(column.id)),
    [columns, defaultVisibleLineColumnIds, visibleLineColumnIds],
  );
  const totalCost = useMemo(() => rows.reduce((total, row) => total + (Number(row.quantity) || 0) * (Number(row.cost) || 0), 0), [rows]);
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
      columns.map((column) => ({
        id: column.id,
        isVisible: (visibleLineColumnIds ?? defaultVisibleLineColumnIds).includes(column.id),
        label: column.header,
        width: column.width,
        widthMode: column.widthMode,
      })),
    [columns, defaultVisibleLineColumnIds, visibleLineColumnIds],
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
          onAccountingRowsChange([...accountingRows, ...Array.from({ length: count }, () => createBlankPurchaseRequestAccountingEntry())])
        }
        onAutoColumnWidth={() => undefined}
        onClearRows={(action) =>
          onAccountingRowsChange(clearAccountingRows(accountingRows, action, createBlankPurchaseRequestAccountingEntry))
        }
        onDuplicateRow={(rowId) =>
          onAccountingRowsChange(duplicateEntryRow(accountingRows, rowId, () => createBlankPurchaseRequestAccountingEntry().id))
        }
        onFitColumnWidth={() => undefined}
        onImport={() => undefined}
        onInsertRow={(rowId, position) =>
          onAccountingRowsChange(insertEntryRow(accountingRows, rowId, position, createBlankPurchaseRequestAccountingEntry))
        }
        onMoveRow={(fromRowId, toRowId) => onAccountingRowsChange(moveEntryRow(accountingRows, fromRowId, toRowId))}
        onRemoveRow={(rowId) => onAccountingRowsChange(removeEntryRow(accountingRows, rowId, createBlankPurchaseRequestAccountingEntry))}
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
    onRowsChange([...rows, ...Array.from({ length: count }, () => createBlankPurchaseRequestItem(defaultResponsibilityCenter))]);
  }

  function clearRows(action: ModuleDataEntryClearAction) {
    const fallbackItem = createBlankPurchaseRequestItem(defaultResponsibilityCenter);
    if (action === "all") {
      onRowsChange([fallbackItem]);
      return;
    }

    const nextRows = rows.filter((row) => !shouldClearEntry(row, action, isServices));
    onRowsChange(nextRows.length > 0 ? nextRows : [fallbackItem]);
  }

  function duplicateRow(rowId: string) {
    const rowIndex = rows.findIndex((row) => row.id === rowId);
    const row = rows[rowIndex];

    if (!row) return;

    const nextRows = [...rows];
    nextRows.splice(rowIndex + 1, 0, {
      ...row,
      id: createPurchaseRequestId("item"),
    });
    onRowsChange(nextRows);
  }

  function insertRow(rowId: string, position: "above" | "below") {
    const rowIndex = rows.findIndex((row) => row.id === rowId);

    if (rowIndex < 0) return;

    const nextRows = [...rows];
    nextRows.splice(position === "above" ? rowIndex : rowIndex + 1, 0, createBlankPurchaseRequestItem(defaultResponsibilityCenter));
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
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankPurchaseRequestItem(defaultResponsibilityCenter)]);
  }

  return (
    <section className="grid gap-3">
      <ModuleDataEntry
        disableClipboardShortcuts
        isSquare
        isRowNumberColumnFixed
        stickySummaryRow
        columns={visibleColumns}
        columnOptions={columnOptions}
        description="Paste spreadsheet rows or upload a CSV/TSV file to import details, or enter rows directly."
        emptyRowLabel="purchase request row"
        error={error}
        exportOptions={[...EntryExportOptions]}
        isDraggable
        isReadonly={isReadonly}
        headerActions={<PurchaseRequestImportPanel isReadonly={isReadonly} purchaseType={purchaseType} itemOptions={itemDescriptionOptions} serviceOptions={serviceDescriptionOptions} responsibilityCenters={responsibilityCenters} defaultResponsibilityCenter={defaultResponsibilityCenter} onImport={(imported) => onRowsChange(mergePurchaseRequestImportedItems(rows, imported))} />}
        rows={rows}
        summaryCells={{ cost: formatPurchaseRequestCurrency(totalCost) }}
        summaryRowHeader="Totals"
        title="Purchase Request Details"
        onAddRows={addRows}
        onAutoColumnWidth={() => undefined}
        onClearRows={clearRows}
        onDuplicateRow={duplicateRow}
        onFitColumnWidth={() => undefined}
        onInsertRow={insertRow}
        onMoveRow={moveRow}
        onRemoveRow={removeRow}
        onResetColumns={() => setVisibleLineColumnIds(null)}
        onToggleColumnVisibility={(columnId, isVisible) =>
          setVisibleLineColumnIds((current) => {
            const currentIds = current ?? defaultVisibleLineColumnIds;
            const column = columns.find((candidate) => candidate.id === columnId);

            if (!column || (!isVisible && currentIds.length <= 1)) {
              return current;
            }

            const nextIds = isVisible
              ? currentIds.includes(columnId)
                ? currentIds
                : [...currentIds, columnId]
              : currentIds.filter((id) => id !== columnId);

            if (nextIds.length === 0) {
              return current;
            }

            const orderedIds = columns.map((candidate) => candidate.id).filter((id) => nextIds.includes(id));
            return orderedIds.length === defaultVisibleLineColumnIds.length && defaultVisibleLineColumnIds.every((id) => orderedIds.includes(id))
              ? null
              : orderedIds;
          })
        }
        onUpdateColumnHeader={() => undefined}
        onUpdateColumnWidth={() => undefined}
      />
      {addItemRowId && !isReadonly ? (
        <ItemMaintenanceDrawer
          onClose={() => setAddItemRowId(null)}
          onCreated={(item) => {
            if (item.status === ItemActiveStatus && item.purchasable && !item.service) {
              const updates = getPurchaseRequestItemUpdates(item);
              // Header Responsibility Center wins over the new item's default, same as picking an item.
              updateEntry(
                addItemRowId,
                defaultCenterId || defaultCenterName
                  ? { ...updates, responsibilityCenterId: defaultCenterId, responsibilityCenter: defaultCenterName }
                  : updates,
              );
            } else {
              toast("Only active, purchasable items can be selected here.");
            }
            setAddItemRowId(null);
          }}
        />
      ) : null}
      {addServiceRowId && !isReadonly ? (
        <ServicesDrawer
          isOpen
          mode="add"
          onClose={() => setAddServiceRowId(null)}
          onSaved={(service) => {
            if (service.status === ServicesStatuses.Active && service.serviceType === "Purchase of Service") {
              updateEntry(addServiceRowId, getPurchaseRequestServiceUpdatesFromService(service.id, service.serviceName));
            } else {
              toast(PurchaseRequestInvalidServiceMessage);
            }
            setAddServiceRowId(null);
          }}
        />
      ) : null}
    </section>
  );
}

export function PurchaseRequestTotalsSummary({ currency, rows }: { currency: string; rows: PurchaseRequestItem[] }) {
  const totalCost = rows.reduce((total, row) => total + (Number(row.quantity) || 0) * (Number(row.cost) || 0), 0);

  return (
    <TransactionTotalsSummary
      number={5}
      title="Purchase Request Totals"
      rows={[{ label: "Subtotal (Gross)", value: `${currency} ${formatPurchaseRequestCurrency(totalCost)}` }]}
      totalLabel="Total PR Amount"
      totalValue={`${currency} ${formatPurchaseRequestCurrency(totalCost)}`}
    />
  );
}

function createAccountingColumnOptions(
  columns: ModuleDataEntryColumn<PurchaseRequestAccountingEntry>[],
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

function createAccountingSummaryCells(rows: PurchaseRequestAccountingEntry[]) {
  const totals = rows.reduce(
    (summary, entry) => ({
      credit: summary.credit + entry.credit,
      debit: summary.debit + entry.debit,
    }),
    { credit: 0, debit: 0 },
  );

  return {
    accountTitle: "Totals",
    credit: formatPurchaseRequestCurrency(totals.credit),
    debit: formatPurchaseRequestCurrency(totals.debit),
  };
}

function clearAccountingRows(
  rows: PurchaseRequestAccountingEntry[],
  action: ModuleDataEntryClearAction,
  createFallbackRow: () => PurchaseRequestAccountingEntry,
) {
  if (action === "all") return [createFallbackRow()];
  const nextRows = rows.filter((row) => !shouldClearAccountingEntry(row, action));
  return nextRows.length > 0 ? nextRows : [createFallbackRow()];
}

function shouldClearAccountingEntry(entry: PurchaseRequestAccountingEntry, action: Exclude<ModuleDataEntryClearAction, "all">) {
  const hasData =
    entry.accountCode.trim() !== "" ||
    entry.accountTitle.trim() !== "" ||
    entry.partyCode.trim() !== "" ||
    entry.partyName.trim() !== "" ||
    entry.particulars.trim() !== "" ||
    entry.vatType.trim() !== "" ||
    entry.atcCode.trim() !== "" ||
    entry.responsibilityCenter.trim() !== "" ||
    entry.refNo.trim() !== "" ||
    entry.debit > 0 ||
    entry.credit > 0;

  if (action === "with-data") return hasData;
  if (action === "incomplete") return hasData && !entry.accountTitle.trim();
  return !hasData;
}

function duplicateEntryRow<TRow extends { id: string }>(rows: TRow[], rowId: string, createId: () => string) {
  const rowIndex = rows.findIndex((row) => row.id === rowId);
  const row = rows[rowIndex];
  if (!row) return rows;
  const nextRows = [...rows];
  nextRows.splice(rowIndex + 1, 0, { ...row, id: createId() });
  return nextRows;
}

function insertEntryRow<TRow extends { id: string }>(rows: TRow[], rowId: string, position: "above" | "below", createRow: () => TRow) {
  const rowIndex = rows.findIndex((row) => row.id === rowId);
  const insertIndex = rowIndex < 0 ? rows.length : rowIndex + (position === "below" ? 1 : 0);
  const nextRows = [...rows];
  nextRows.splice(insertIndex, 0, createRow());
  return nextRows;
}

function moveEntryRow<TRow extends { id: string }>(rows: TRow[], fromRowId: string, toRowId: string) {
  const fromIndex = rows.findIndex((row) => row.id === fromRowId);
  const toIndex = rows.findIndex((row) => row.id === toRowId);
  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return rows;
  const nextRows = [...rows];
  const [movedRow] = nextRows.splice(fromIndex, 1);
  if (!movedRow) return rows;
  nextRows.splice(toIndex, 0, movedRow);
  return nextRows;
}

function removeEntryRow<TRow extends { id: string }>(rows: TRow[], rowId: string, createFallbackRow: () => TRow) {
  const nextRows = rows.filter((row) => row.id !== rowId);
  return nextRows.length > 0 ? nextRows : [createFallbackRow()];
}

const EntryExportOptions = [
  { id: "csv", label: "CSV", onSelect: () => undefined },
  { id: "excel", label: "Excel", onSelect: () => undefined },
  { id: "pdf", label: "PDF", onSelect: () => undefined },
] satisfies ModuleDataEntryExportOption[];

function createBlankPurchaseRequestItem(defaultResponsibilityCenter?: { id: string; name: string }): PurchaseRequestItem {
  return {
    ...emptyPurchaseRequestItem,
    id: createPurchaseRequestId("item"),
    responsibilityCenterId: defaultResponsibilityCenter?.id ?? "",
    responsibilityCenter: defaultResponsibilityCenter?.name ?? "",
  };
}

function normalizeEntry(entry: PurchaseRequestItem): PurchaseRequestItem {
  return {
    ...entry,
    cost: Number(entry.cost) || 0,
    quantity: Number(entry.quantity) || 0,
  };
}

function shouldClearEntry(entry: PurchaseRequestItem, action: Exclude<ModuleDataEntryClearAction, "all">, isServices = false) {
  const hasData = purchaseRequestEntryHasData(entry);

  if (action === "with-data") {
    return hasData;
  }

  if (action === "incomplete") {
    return hasData && !purchaseRequestEntryIsComplete(entry, isServices);
  }

  return !hasData;
}

function purchaseRequestEntryHasData(entry: PurchaseRequestItem) {
  return Boolean(
    entry.itemCode.trim() ||
    entry.barcode.trim() ||
    entry.description.trim() ||
    entry.lotNo.trim() ||
    entry.expiryDate.trim() ||
    entry.responsibilityCenter.trim() ||
    Number(entry.quantity) ||
    Number(entry.cost),
  );
}

function purchaseRequestEntryIsComplete(entry: PurchaseRequestItem, isServices = false) {
  const isServiceRow = Boolean(entry.serviceMaintenanceId) || isServices;
  return Boolean(
    (isServiceRow || entry.itemCode.trim()) &&
    entry.description.trim() &&
    (isServiceRow || entry.uom.trim()) &&
    Number(entry.quantity) > 0 &&
    Number(entry.cost) >= 0,
  );
}
