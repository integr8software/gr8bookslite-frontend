import { useCallback, useMemo, useState } from "react";
import {
  calculateGoodsIssueTotals,
  createBlankGoodsIssueAccountingEntry,
  createBlankGoodsIssueLineEntry,
  formatGoodsIssueAmount,
  goodsIssueEntryHasData,
  goodsIssueEntryIsComplete,
} from "@gr8books/frontend/products/books/data/inventory/goods-issue/GoodsIssueData";
import type {
  GoodsIssueAccountingEntry,
  GoodsIssueEntryTab,
  GoodsIssueLineEntry,
} from "@gr8books/frontend/products/books/types/inventory/goods-issue/GoodsIssueTypes";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
  type ModuleDataEntryExportOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { AccountingEntryTable } from "@gr8books/frontend/products/books/ui/transactions/accounting-entries/AccountingEntryTable";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { createGoodsIssueLineColumns } from "@gr8books/frontend/products/books/ui/inventory/goods-issue/entries/GoodsIssueLineColumns";
import { GoodsIssueEntryTabs } from "@gr8books/frontend/products/books/ui/inventory/goods-issue/entries/GoodsIssueEntryTabs";
import { GoodsDetailImportPanel } from "@gr8books/frontend/products/books/ui/inventory/GoodsDetailImportPanel";
import { mergeGoodsDetailRows, type GoodsDetailColumn, type GoodsDetailField } from "@gr8books/frontend/products/books/data/inventory/GoodsDetailImportData";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";

type GoodsIssueEntrySectionProps = {
  accountingRows: GoodsIssueAccountingEntry[];
  isReadonly: boolean;
  rows: GoodsIssueLineEntry[];
  onAccountingRowsChange: (rows: GoodsIssueAccountingEntry[]) => void;
  onRowsChange: (rows: GoodsIssueLineEntry[]) => void;
};

export function GoodsIssueEntrySection({
  accountingRows,
  isReadonly,
  onAccountingRowsChange,
  onRowsChange,
  rows,
}: GoodsIssueEntrySectionProps) {
  const [activeTab, setActiveTab] = useState<GoodsIssueEntryTab>("goods");
  const itemOptions = useItemManagementStore((state) => state.items);
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<GoodsIssueLineEntry>) => {
      onRowsChange(rows.map((row) => (row.id === rowId ? recalculateEntry({ ...row, ...updates }) : row)));
    },
    [onRowsChange, rows],
  );
  const totals = useMemo(() => calculateGoodsIssueTotals(rows), [rows]);
  const columns = useMemo<ModuleDataEntryColumn<GoodsIssueLineEntry>[]>(
    () => createGoodsIssueLineColumns(isReadonly, updateEntry),
    [isReadonly, updateEntry],
  );
  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        isHideable: !["itemCode", "itemName", "issueQuantity"].includes(column.id),
        isVisible: true,
        label: column.header,
        width: column.width,
        widthMode: column.widthMode,
      })),
    [columns],
  );

  if (activeTab === "accounting") {
    return (
      <AccountingEntryTable
        tableKey="goods-issue"
        createBlankRow={createBlankGoodsIssueAccountingEntry}
        description="Record goods issue accounting distributions."
        isReadonly={isReadonly}
        rows={accountingRows}
        title={<GoodsIssueEntryTabs activeTab={activeTab} onTabChange={setActiveTab} />}
        onRowsChange={onAccountingRowsChange}
      />
    );
  }

  function addRows(count: number) {
    onRowsChange([...rows, ...Array.from({ length: count }, () => createBlankGoodsIssueLineEntry())]);
  }

  function clearRows(action: ModuleDataEntryClearAction) {
    if (action === "all") {
      onRowsChange([createBlankGoodsIssueLineEntry()]);
      return;
    }

    const nextRows = rows.filter((row) => !shouldClearEntry(row, action));
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankGoodsIssueLineEntry()]);
  }

  function duplicateRow(rowId: string) {
    const rowIndex = rows.findIndex((row) => row.id === rowId);
    const row = rows[rowIndex];

    if (!row) return;

    const nextRows = [...rows];
    nextRows.splice(rowIndex + 1, 0, {
      ...row,
      id: createBlankGoodsIssueLineEntry().id,
    });
    onRowsChange(nextRows);
  }

  function insertRow(rowId: string, position: "above" | "below") {
    const rowIndex = rows.findIndex((row) => row.id === rowId);

    if (rowIndex < 0) return;

    const nextRows = [...rows];
    nextRows.splice(position === "above" ? rowIndex : rowIndex + 1, 0, createBlankGoodsIssueLineEntry());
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
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankGoodsIssueLineEntry()]);
  }

  return (
    <div
      onCopyCapture={(event) => {
        if ((event.target as Element).closest("[data-module-data-entry-table]")) event.preventDefault();
      }}
      onPasteCapture={(event) => {
        if ((event.target as Element).closest("[data-module-data-entry-table]")) event.preventDefault();
      }}
    >
      <ModuleDataEntry
      disableClipboardShortcuts
      isRowNumberColumnFixed
      columns={columns}
      columnOptions={columnOptions}
      description="Import spreadsheet rows or a CSV/TSV file, or enter details directly."
      emptyRowLabel="goods issue line"
      exportOptions={EntryExportOptions}
      footerDetails={
        <div className="flex flex-wrap items-center gap-3 text-sm font-semibold text-darknavy">
          <span>Issue Qty: {formatGoodsIssueAmount(totals.issueQuantity)}</span>
          <span>Amount: {formatGoodsIssueAmount(totals.amount)}</span>
        </div>
      }
      isDraggable
      isReadonly={isReadonly}
      rows={rows}
      summaryCells={{
        issueQuantity: formatGoodsIssueAmount(totals.issueQuantity),
      }}
      title={
        <GoodsIssueEntryTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          action={
            <GoodsDetailImportPanel
              kind="issue"
              isReadonly={isReadonly}
              itemOptions={itemOptions}
              columns={columns.map((column) => ({ id: column.id as GoodsDetailField, label: column.header })) satisfies GoodsDetailColumn[]}
              onImport={(imported: GoodsIssueLineEntry[]) => onRowsChange(mergeGoodsDetailRows(rows, imported))}
            />
          }
        />
      }
      onAddRows={addRows}
      onAutoColumnWidth={() => undefined}
      onClearRows={clearRows}
      onDuplicateRow={duplicateRow}
      onFitColumnWidth={() => undefined}
      onInsertRow={insertRow}
      onMoveRow={moveRow}
      onRemoveRow={removeRow}
      onToggleColumnVisibility={() => undefined}
      onUpdateColumnHeader={() => undefined}
      onUpdateColumnWidth={() => undefined}
      />
    </div>
  );
}

function recalculateEntry(entry: GoodsIssueLineEntry): GoodsIssueLineEntry {
  const issueQuantity = parseMoneyNumberInput(entry.issueQuantity);
  const unitCost = parseMoneyNumberInput(entry.unitCost);

  return {
    ...entry,
    amount: issueQuantity > 0 && unitCost > 0 ? (issueQuantity * unitCost).toFixed(2) : entry.amount,
  };
}

function shouldClearEntry(entry: GoodsIssueLineEntry, action: Exclude<ModuleDataEntryClearAction, "all">) {
  if (action === "with-data") {
    return goodsIssueEntryHasData(entry);
  }

  if (action === "incomplete") {
    return goodsIssueEntryHasData(entry) && !goodsIssueEntryIsComplete(entry);
  }

  return !goodsIssueEntryHasData(entry);
}

const EntryExportOptions = [
  { id: "csv", label: "CSV", onSelect: () => undefined },
  { id: "excel", label: "Excel", onSelect: () => undefined },
  { id: "pdf", label: "PDF", onSelect: () => undefined },
] satisfies ModuleDataEntryExportOption[];
