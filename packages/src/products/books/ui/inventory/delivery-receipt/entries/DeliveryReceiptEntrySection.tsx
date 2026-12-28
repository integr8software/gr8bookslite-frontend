import { usePersistedColumnVisibility } from "@gr8books/frontend/shared/hooks/module/usePersistedColumnVisibility";
import { useCallback, useMemo } from "react";
import {
  calculateDeliveryReceiptTotalQuantity,
  createBlankDeliveryReceiptAccountingEntry,
  formatDeliveryReceiptQuantity,
} from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import { mergeImportedDeliveryReceiptLines } from "@gr8books/frontend/products/books/data/inventory/InventoryReceiptImportData";
import { useItemManagementStore } from "@gr8books/frontend/products/books/hooks/item-management/items/useItemManagement";
import { InventoryReceiptImportPanel } from "@gr8books/frontend/products/books/ui/inventory/InventoryReceiptImportPanel";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import type {
  DeliveryReceiptAccountingEntry,
  DeliveryReceiptEntryTab,
  DeliveryReceiptLineEntry,
} from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
  type ModuleDataEntryExportOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { AccountingEntryTable } from "@gr8books/frontend/products/books/ui/transactions/accounting-entries/AccountingEntryTable";
import { createDeliveryReceiptLineColumns } from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/entries/DeliveryReceiptLineColumns";
import {
  clearDeliveryReceiptLines,
  createDeliveryReceiptLineEntries,
  duplicateDeliveryReceiptLine,
  insertDeliveryReceiptLine,
  moveDeliveryReceiptLine,
  removeDeliveryReceiptLine,
} from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/entries/utils/DeliveryReceiptEntryRowUtils";

type DeliveryReceiptEntrySectionProps = {
  accountingRows: DeliveryReceiptAccountingEntry[];
  entryView: DeliveryReceiptEntryTab;
  isReadonly: boolean;
  rows: DeliveryReceiptLineEntry[];
  onAccountingRowsChange: (rows: DeliveryReceiptAccountingEntry[]) => void;
  onRowsChange: (rows: DeliveryReceiptLineEntry[]) => void;
  partyOptions: AppAdvancedDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  uomOptions: AppAdvancedDropdownOption[];
  orderedQuantityByLineId?: Record<string, number>;
  previouslyDeliveredQuantityByLineId?: Record<string, number>;
  vatTypeOptions: AppAdvancedDropdownOption[];
  atcCodeOptions: AppAdvancedDropdownOption[];
};

export function DeliveryReceiptEntrySection({
  accountingRows,
  entryView,
  isReadonly,
  onAccountingRowsChange,
  onRowsChange,
  rows,
  partyOptions,
  responsibilityCenterOptions,
  uomOptions,
  orderedQuantityByLineId = {},
  previouslyDeliveredQuantityByLineId = {},
  vatTypeOptions,
  atcCodeOptions,
}: DeliveryReceiptEntrySectionProps) {
  const itemRecords = useItemManagementStore((state) => state.items);
  const itemOptions = useMemo(() => itemRecords.filter((item) => item.status === "Active" && item.sellable), [itemRecords]);
  const [visibleColumnIds, setVisibleColumnIds, resetVisibleColumnIds] = usePersistedColumnVisibility<string>("delivery-receipt:details", DefaultVisibleColumnIds);
  const accountLookupQuery = usePostingAccountLookup({}, { enabled: entryView === "accounting" });
  const accountOptions = useMemo<AppAdvancedDropdownOption[]>(() => {
    const options = new Map<string, AppAdvancedDropdownOption>();

    (accountLookupQuery.data ?? []).forEach((account) => {
      options.set(account.accountCode, {
        label: account.accountCode,
        name: account.accountTitle,
        value: account.accountCode,
      });
    });

    accountingRows.forEach((entry) => {
      const value = entry.accountCode || entry.accountTitle;
      if (value && !options.has(value)) {
        options.set(value, {
          label: entry.accountCode || entry.accountTitle,
          name: entry.accountTitle || entry.accountCode,
          value,
        });
      }
    });

    return [...options.values()];
  }, [accountLookupQuery.data, accountingRows]);
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<DeliveryReceiptLineEntry>) => {
      onRowsChange(rows.map((row) => (row.id === rowId ? { ...row, ...updates } : row)));
    },
    [onRowsChange, rows],
  );
  const totalQuantity = useMemo(() => calculateDeliveryReceiptTotalQuantity(rows), [rows]);
  const orderedQuantityTotal = useMemo(
    () => Object.values(orderedQuantityByLineId).reduce((total, quantity) => total + quantity, 0),
    [orderedQuantityByLineId],
  );
  const deliveryRows = useMemo(() => {
    const deliveredByLineId = new Map<string, number>();

    return rows.map((row) => {
      const lineId = row.sourceSalesOrderEntryId;
      if (!lineId) return { ...row, previouslyDeliveredQuantity: "", currentRemainingQuantity: "", remainingQuantity: "" };

      const deliveredBeforeRow = deliveredByLineId.get(lineId) ?? 0;
      const deliveredThroughRow = deliveredBeforeRow + parseMoneyNumberInput(row.quantity);
      deliveredByLineId.set(lineId, deliveredThroughRow);
      const ordered = orderedQuantityByLineId[lineId] ?? parseMoneyNumberInput(row.salesOrderQuantity);
      const previouslyDelivered = previouslyDeliveredQuantityByLineId[lineId] ?? 0;

      return {
        ...row,
        salesOrderQuantity: String(ordered),
        previouslyDeliveredQuantity: String(previouslyDelivered),
        currentRemainingQuantity: String(Math.max(ordered - previouslyDelivered - deliveredBeforeRow, 0)),
        // Not clamped: a negative projected qty flags an over-delivery in the grid.
        remainingQuantity: String(ordered - previouslyDelivered - deliveredThroughRow),
      };
    });
  }, [orderedQuantityByLineId, previouslyDeliveredQuantityByLineId, rows]);
  const remainingQuantityTotal = useMemo(() => {
    const currentDeliveredByLineId = new Map<string, number>();
    rows.forEach((row) => {
      const lineId = row.sourceSalesOrderEntryId;
      if (lineId) {
        currentDeliveredByLineId.set(
          lineId,
          (currentDeliveredByLineId.get(lineId) ?? 0) + parseMoneyNumberInput(row.quantity),
        );
      }
    });

    return Object.entries(orderedQuantityByLineId).reduce(
      (total, [lineId, ordered]) =>
        total + Math.max(
          ordered - (previouslyDeliveredQuantityByLineId[lineId] ?? 0) - (currentDeliveredByLineId.get(lineId) ?? 0),
          0,
        ),
      0,
    );
  }, [orderedQuantityByLineId, previouslyDeliveredQuantityByLineId, rows]);
  const currentRemainingQuantityTotal = useMemo(
    () =>
      Object.entries(orderedQuantityByLineId).reduce(
        (total, [lineId, ordered]) => total + Math.max(ordered - (previouslyDeliveredQuantityByLineId[lineId] ?? 0), 0),
        0,
      ),
    [orderedQuantityByLineId, previouslyDeliveredQuantityByLineId],
  );
  const previouslyDeliveredQuantityTotal = useMemo(
    () => Object.keys(orderedQuantityByLineId).reduce((total, lineId) => total + (previouslyDeliveredQuantityByLineId[lineId] ?? 0), 0),
    [orderedQuantityByLineId, previouslyDeliveredQuantityByLineId],
  );
  const hasSalesOrderLines = Object.keys(orderedQuantityByLineId).length > 0;
  // SO lines whose DR qty exceeds the remaining SO qty; every row on such a line is highlighted.
  const overDeliveredLineIds = useMemo(
    () =>
      new Set(
        deliveryRows
          .filter((row) => row.sourceSalesOrderEntryId && row.remainingQuantity !== "" && parseMoneyNumberInput(row.remainingQuantity) < -0.000001)
          .map((row) => row.sourceSalesOrderEntryId as string),
      ),
    [deliveryRows],
  );
  const isRowInvalid = useCallback(
    (row: DeliveryReceiptLineEntry) => !isReadonly && Boolean(row.sourceSalesOrderEntryId && overDeliveredLineIds.has(row.sourceSalesOrderEntryId)),
    [isReadonly, overDeliveredLineIds],
  );
  const isColumnVisible = useCallback((columnId: string) => visibleColumnIds.includes(columnId), [visibleColumnIds]);
  const columns = useMemo<ModuleDataEntryColumn<DeliveryReceiptLineEntry>[]>(
    () => createDeliveryReceiptLineColumns(isReadonly, updateEntry, uomOptions),
    [isReadonly, updateEntry, uomOptions],
  );
  const visibleColumns = useMemo(() => columns.filter((column) => isColumnVisible(column.id)), [columns, isColumnVisible]);
  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(
    () =>
      columns.map((column) => ({
        id: column.id,
        isHideable: !["itemCode", "name", "quantity"].includes(column.id),
        isVisible: isColumnVisible(column.id),
        label: column.header,
        width: column.width,
        widthMode: column.widthMode,
      })),
    [columns, isColumnVisible],
  );

  if (entryView === "accounting") {
    return (
      <>
        {accountLookupQuery.isError ? (
          <p role="alert" className="px-3 pt-3 text-sm text-red-700">
            Could not load accounts.{" "}
            <button type="button" className="font-semibold underline" onClick={() => void accountLookupQuery.refetch()}>
              Try again
            </button>
          </p>
        ) : null}
        <AccountingEntryTable
          tableKey="delivery-receipt"
          createBlankRow={createBlankDeliveryReceiptAccountingEntry}
          description="Record delivery receipt accounting distributions."
          fieldOptions={{
            accountTitle: accountOptions,
            partyName: partyOptions,
            vatType: vatTypeOptions,
            atcCode: atcCodeOptions,
            responsibilityCenter: responsibilityCenterOptions,
          }}
          isReadonly={isReadonly}
          readOnlyFields={["partyCode"]}
          rows={accountingRows}
          title="Accounting Entries"
          onFieldChange={(_row, columnId, value) => {
            if (columnId === "accountTitle") {
              const account = accountLookupQuery.data?.find((option) => option.accountCode === value);
              return account
                ? { accountCode: account.accountCode, accountTitle: account.accountTitle }
                : { accountCode: value, accountTitle: accountOptions.find((option) => option.value === value)?.name ?? value };
            }
            if (columnId !== "partyName") return undefined;

            return {
              partyCode: partyOptions.find((option) => option.value === value)?.value ?? "",
              partyName: value,
            };
          }}
          onRowsChange={onAccountingRowsChange}
        />
      </>
    );
  }

  function addRows(count: number) {
    onRowsChange([...rows, ...createDeliveryReceiptLineEntries(count)]);
  }

  return (
    <div className="[&_[data-module-data-entry-table]_th]:!border-[#102a5c]/40 [&_[data-module-data-entry-table]_td]:!border-[#102a5c]/30">
      <ModuleDataEntry
        disableClipboardShortcuts
        columns={visibleColumns}
        columnOptions={columnOptions}
        columnResetLabel="Reset columns"
        headerActions={<InventoryReceiptImportPanel kind="delivery" isReadonly={isReadonly} itemOptions={itemOptions} onImport={(imported) => onRowsChange(mergeImportedDeliveryReceiptLines(rows, imported, ""))} />}
        emptyRowLabel="DR Row"
        exportOptions={EntryExportOptions}
        isDraggable
        isReadonly={isReadonly}
        isRowInvalid={isRowInvalid}
        rows={deliveryRows}
        summaryCells={{
          salesOrderQuantity: formatDeliveryReceiptQuantity(orderedQuantityTotal),
          previouslyDeliveredQuantity: formatDeliveryReceiptQuantity(previouslyDeliveredQuantityTotal, { showZero: hasSalesOrderLines }),
          quantity: formatDeliveryReceiptQuantity(totalQuantity),
          currentRemainingQuantity: formatDeliveryReceiptQuantity(currentRemainingQuantityTotal, { showZero: hasSalesOrderLines }),
          remainingQuantity: formatDeliveryReceiptQuantity(remainingQuantityTotal, { showZero: hasSalesOrderLines }),
        }}
        summaryRowHeader="Totals"
        title="Delivery Details"
        onAddRows={addRows}
        onAutoColumnWidth={() => undefined}
        onClearRows={(action: ModuleDataEntryClearAction) => onRowsChange(clearDeliveryReceiptLines(rows, action))}
        onDuplicateRow={(rowId) => onRowsChange(duplicateDeliveryReceiptLine(rows, rowId))}
        onFitColumnWidth={() => undefined}
        onInsertRow={(rowId, position) => onRowsChange(insertDeliveryReceiptLine(rows, rowId, position))}
        onMoveRow={(fromRowId, toRowId) => onRowsChange(moveDeliveryReceiptLine(rows, fromRowId, toRowId))}
        onRemoveRow={(rowId) => onRowsChange(removeDeliveryReceiptLine(rows, rowId))}
        onResetColumns={() => resetVisibleColumnIds()}
        onToggleColumnVisibility={(columnId, isVisible) => {
          setVisibleColumnIds((current) =>
            isVisible ? [...new Set([...current, columnId])] : current.filter((id) => id !== columnId),
          );
        }}
        onUpdateColumnHeader={() => undefined}
        onUpdateColumnWidth={() => undefined}
      />
    </div>
  );
}

const EntryExportOptions = [
  { id: "csv", label: "CSV", onSelect: () => undefined },
  { id: "excel", label: "Excel", onSelect: () => undefined },
  { id: "pdf", label: "PDF", onSelect: () => undefined },
] satisfies ModuleDataEntryExportOption[];

// Accounting-Only DR: no warehouse, stock, lot, serial or expiry columns this release.
const DefaultVisibleColumnIds = [
  "sourceSalesOrderNo",
  "itemCode",
  "name",
  "uom",
  "salesOrderQuantity",
  "previouslyDeliveredQuantity",
  "quantity",
  "remainingQuantity",
];
