"use client";

import { usePersistedColumnVisibility } from "@gr8books/frontend/shared/hooks/module/usePersistedColumnVisibility";
import { useCallback, useMemo, type ReactNode } from "react";
import { Gift } from "lucide-react";
import { createReceivingReportLine } from "@gr8books/frontend/products/books/data/inventory/receiving-report/ReceivingReportData";
import { mergeImportedReceivingReportLines } from "@gr8books/frontend/products/books/data/inventory/InventoryReceiptImportData";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";
import { InventoryReceiptImportPanel } from "@gr8books/frontend/products/books/ui/inventory/InventoryReceiptImportPanel";
import {
  DefaultHiddenReceivingReportItemColumns,
  ReceivingReportItemColumnConfigs,
} from "@gr8books/frontend/products/books/constants/inventory/receiving-report/ReceivingReportConstants";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ErrorText } from "@gr8books/frontend/products/books/ui/inventory/receiving-report/action/ReceivingReportFields";
import { ReceivingReportEntryCell } from "@gr8books/frontend/products/books/ui/inventory/receiving-report/entries/ReceivingReportEntryCells";
import {
  formatReceivingReportEntryAmount,
  shouldClearReceivingReportEntry,
} from "@gr8books/frontend/products/books/ui/inventory/receiving-report/ReceivingReportUtils";
import type {
  ReceivingReportColumnConfig,
  ReceivingReportEntryUpdater,
  ReceivingReportLine,
  ReceivingReportLineField,
  ReceivingReportTotals,
} from "@gr8books/frontend/products/books/types/inventory/receiving-report/ReceivingReportTypes";

export function ReceivingReportItemEntries({
  error,
  isReadonly,
  onRowsChange,
  onUpdateLine,
  rows,
  title,
  totals,
  warehouse,
}: {
  error?: string;
  isReadonly: boolean;
  onRowsChange: (rows: ReceivingReportLine[]) => void;
  onUpdateLine: ReceivingReportEntryUpdater;
  rows: ReceivingReportLine[];
  title: ReactNode;
  totals: ReceivingReportTotals;
  warehouse: string;
}) {
  const itemRecords = useItemManagementStore((state) => state.items);
  const itemOptions = useMemo(() => itemRecords.filter((item) => item.status === "Active" && item.purchasable), [itemRecords]);
  const updateEntry = useCallback(
    (rowId: string, field: ReceivingReportLineField, value: string) => {
      onUpdateLine(rowId, field, value);
    },
    [onUpdateLine],
  );
  const columns = useMemo<ModuleDataEntryColumn<ReceivingReportLine>[]>(
    () => createReceivingReportColumns(ReceivingReportItemColumnConfigs, isReadonly, updateEntry),
    [isReadonly, updateEntry],
  );
  const defaultVisibleColumnIds = columns.map((column) => column.id).filter((columnId) => !DefaultHiddenReceivingReportItemColumns.has(columnId));
  const [visibleColumnIdsList, setVisibleColumnIds] = usePersistedColumnVisibility<string>("receiving-report:details", defaultVisibleColumnIds);
  const visibleColumnIds = useMemo(() => new Set(visibleColumnIdsList), [visibleColumnIdsList]);
  const visibleColumns = useMemo(
    () => columns.filter((column) => visibleColumnIds.has(column.id)),
    [columns, visibleColumnIds],
  );
  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        isHideable: DefaultHiddenReceivingReportItemColumns.has(column.id),
        isVisible: visibleColumnIds.has(column.id),
        label: column.header,
        width: column.width,
        widthMode: column.widthMode,
      })),
    [columns, visibleColumnIds],
  );

  function toggleColumnVisibility(columnId: string, isVisible: boolean) {
    setVisibleColumnIds((current) => {
      if (!isVisible && !DefaultHiddenReceivingReportItemColumns.has(columnId)) {
        return current;
      }

      const next = new Set(current);
      if (isVisible) {
        next.add(columnId);
      } else {
        next.delete(columnId);
      }
      return next;
    });
  }

  function addRows(count: number) {
    onRowsChange([...rows, ...Array.from({ length: count }, () => createReceivingReportLine())]);
  }

  function addFreebies() {
    onRowsChange([
      ...rows,
      createReceivingReportLine({
        description: "Freebie item",
        itemCategory: "Freebies",
        cost: "0.00",
        grossAmount: "0.0000",
        netAmount: "0.0000",
        rrQty: "1.00",
      }),
    ]);
  }

  function clearRows(action: ModuleDataEntryClearAction) {
    if (action === "all") {
      onRowsChange([createReceivingReportLine()]);
      return;
    }

    const nextRows = rows.filter((row) => !shouldClearReceivingReportEntry(row, action));
    onRowsChange(nextRows.length > 0 ? nextRows : [createReceivingReportLine()]);
  }

  function duplicateRow(rowId: string) {
    const rowIndex = rows.findIndex((row) => row.id === rowId);
    const row = rows[rowIndex];

    if (!row) return;

    const nextRows = [...rows];
    nextRows.splice(rowIndex + 1, 0, { ...row, id: createReceivingReportLine().id });
    onRowsChange(nextRows);
  }

  function insertRow(rowId: string, position: "above" | "below") {
    const rowIndex = rows.findIndex((row) => row.id === rowId);

    if (rowIndex < 0) return;

    const nextRows = [...rows];
    nextRows.splice(position === "above" ? rowIndex : rowIndex + 1, 0, createReceivingReportLine());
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
    onRowsChange(nextRows.length > 0 ? nextRows : [createReceivingReportLine()]);
  }

  return (
    <div className="grid gap-5">
      {error ? <ErrorText message={error} /> : null}
      <ModuleDataEntry
        disableClipboardShortcuts
        addMenuActions={[
          {
            disabled: isReadonly,
            icon: Gift,
            id: "add-freebies",
            label: "Add Freebies",
            onSelect: addFreebies,
          },
        ]}
        columns={visibleColumns}
        columnOptions={columnOptions}
        description="Record received items, quantities, costs, VAT, and warehouse details."
        headerActions={<InventoryReceiptImportPanel kind="receiving" isReadonly={isReadonly} itemOptions={itemOptions} onImport={(imported) => onRowsChange(mergeImportedReceivingReportLines(rows, imported, warehouse))} />}
        emptyRowLabel="received item"
        exportOptions={[
          { id: "csv", label: "CSV", onSelect: () => undefined },
          { id: "excel", label: "Excel", onSelect: () => undefined },
          { id: "pdf", label: "PDF", onSelect: () => undefined },
        ]}
        isDraggable
        isReadonly={isReadonly}
        rows={rows}
        summaryCells={{
          discountAmount: formatReceivingReportEntryAmount(totals.discountAmount),
          ewtAmount: formatReceivingReportEntryAmount(totals.ewtAmount),
          grossAmount: formatReceivingReportEntryAmount(totals.grossAmount),
          netAmount: formatReceivingReportEntryAmount(totals.netAmount),
          vatAmount: formatReceivingReportEntryAmount(totals.vatAmount),
        }}
        title={title}
        onAddRows={addRows}
        onAutoColumnWidth={() => undefined}
        onClearRows={clearRows}
        onDuplicateRow={duplicateRow}
        onFitColumnWidth={() => undefined}
        onInsertRow={insertRow}
        onMoveRow={moveRow}
        onRemoveRow={removeRow}
        onToggleColumnVisibility={toggleColumnVisibility}
        onUpdateColumnHeader={() => undefined}
        onUpdateColumnWidth={() => undefined}
      />
    </div>
  );
}

function createReceivingReportColumns(
  columnConfigs: ReceivingReportColumnConfig[],
  isReadonly: boolean,
  onUpdateEntry: ReceivingReportEntryUpdater,
): ModuleDataEntryColumn<ReceivingReportLine>[] {
  return columnConfigs.map((column) => ({
    header: column.header,
    id: column.id,
    width: column.width,
    widthClassName: column.widthClassName,
    renderCell: (row) => (
      <ReceivingReportEntryCell
        column={column}
        isReadonly={isReadonly}
        row={row}
        onUpdateEntry={onUpdateEntry}
      />
    ),
  }));
}
