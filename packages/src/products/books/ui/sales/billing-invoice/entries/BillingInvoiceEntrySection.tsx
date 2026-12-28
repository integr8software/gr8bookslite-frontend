import { usePersistedColumnVisibility } from "@gr8books/frontend/shared/hooks/module/usePersistedColumnVisibility";
import { useCallback, useMemo } from "react";
import {
  BillingInvoiceTaxTypeOptions,
  BillingInvoiceVatTypeOptions,
  calculateBillingInvoiceTotals,
  createBillingInvoiceAccountingEntries,
  createBlankBillingInvoiceAccountEntry,
  createBlankBillingInvoiceLineEntry,
  formatBillingInvoiceAmount,
} from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type {
  BillingInvoiceAccountEntry,
  BillingInvoiceEntriesTab,
  BillingInvoiceLineEntry,
} from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import { AccountingEntryTable } from "@gr8books/frontend/products/books/ui/transactions/accounting-entries/AccountingEntryTable";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
  type ModuleDataEntryExportOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { createBillingInvoiceServiceDetailColumns } from "@gr8books/frontend/products/books/ui/sales/billing-invoice/entries/BillingInvoiceServiceDetailColumns";
import {
  duplicateEntryRow,
  insertEntryRow,
  moveEntryRow,
  recalculateServiceInvoiceEntry,
  removeEntryRow,
  shouldClearServiceInvoiceLineEntry,
} from "@gr8books/frontend/products/books/ui/sales/service-invoice/entries/utils/ServiceInvoiceEntryRowUtils";
import type { ServiceInvoiceLineEntry } from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";

type BillingInvoiceEntrySectionProps = {
  entryView: BillingInvoiceEntriesTab;
  accountRows: BillingInvoiceAccountEntry[];
  customerPartyOptions: AppAdvancedDropdownOption[];
  isReadonly: boolean;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  rows: BillingInvoiceLineEntry[];
  onAccountRowsChange: (rows: BillingInvoiceAccountEntry[]) => void;
  onRowsChange: (rows: BillingInvoiceLineEntry[]) => void;
};

export function BillingInvoiceEntrySection({
  entryView,
  accountRows,
  customerPartyOptions,
  isReadonly,
  onAccountRowsChange,
  onRowsChange,
  responsibilityCenterOptions,
  rows,
}: BillingInvoiceEntrySectionProps) {
  const [visibleItemColumnIdsList, setVisibleItemColumnIds] = usePersistedColumnVisibility<string>("billing-invoice:details", InvoiceDefaultDetailColumnIds);
  const visibleItemColumnIds = useMemo(() => new Set(visibleItemColumnIdsList), [visibleItemColumnIdsList]);
  const accountingRows = hasAccountingRows(accountRows)
    ? accountRows
    : createBillingInvoiceAccountingEntries({ code: "", lineEntries: rows, name: "", transactionNo: "" });
  const updateLineEntry = useCallback(
    (rowId: string, updates: Partial<BillingInvoiceLineEntry>) => {
      onRowsChange(
        rows.map((row) =>
          row.id === rowId
            ? (recalculateServiceInvoiceEntry(
                // Billing Invoice prices are always VAT inclusive.
                { ...row, ...updates, vatInclusive: "True" } as unknown as ServiceInvoiceLineEntry,
                { ...updates, vatInclusive: "True" } as unknown as Partial<ServiceInvoiceLineEntry>,
              ) as unknown as BillingInvoiceLineEntry)
            : row,
        ),
      );
    },
    [onRowsChange, rows],
  );
  const itemColumns = useMemo(() => createBillingInvoiceServiceDetailColumns(isReadonly, updateLineEntry), [isReadonly, updateLineEntry]);

  if (entryView === "accounts") {
    return (
      <AccountingEntryTable
        tableKey="billing-invoice"
        createBlankRow={createBlankBillingInvoiceAccountEntry}
        description="Record billing invoice accounting distributions."
        fieldOptions={{
          partyName: customerPartyOptions,
          vatType: BillingInvoiceVatTypeOptions,
          atcCode: BillingInvoiceTaxTypeOptions,
          responsibilityCenter: responsibilityCenterOptions,
        }}
        isReadonly
        columnIds={InvoiceAccountingColumnIds}
        visibleColumnIds={InvoiceAccountingColumnIds}
        rowNumberColumnWidth={64}
        readOnlyFields={["partyCode"]}
        rows={accountingRows}
        summaryRowHeader="Total"
        title="Accounting Entries"
        onFieldChange={(row, columnId, value) => {
          if (columnId !== "partyName") return undefined;

          const selectedParty = customerPartyOptions.find((option) => option.value === value);

          return {
            partyCode: selectedParty?.label ?? "",
            partyName: value,
          };
        }}
        onRowsChange={onAccountRowsChange}
      />
    );
  }

  function addRows(count: number) {
    onRowsChange([...rows, ...Array.from({ length: count }, () => createBlankBillingInvoiceLineEntry())]);
  }

  function clearRows(action: ModuleDataEntryClearAction) {
    if (action === "all") {
      onRowsChange([createBlankBillingInvoiceLineEntry()]);
      return;
    }

    const nextRows = rows.filter((row) => !shouldClearServiceInvoiceLineEntry(row as unknown as ServiceInvoiceLineEntry, action));
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankBillingInvoiceLineEntry()]);
  }

  return (
    <ModuleDataEntry
      columns={itemColumns.filter((column) => visibleItemColumnIds.has(column.id))}
      columnOptions={createColumnOptions(itemColumns, visibleItemColumnIds)}
      canConfigureColumnsWhenReadonly
      description=""
      emptyRowLabel="item"
      exportOptions={EntryExportOptions}
      isDraggable
      isReadonly={isReadonly}
      rows={rows}
      rowNumberColumnWidth={64}
      summaryCells={createBillingSummaryCells(rows)}
      summaryRowHeader="Total"
      title="Invoice Details"
      onAddRows={addRows}
      onAutoColumnWidth={() => undefined}
      onClearRows={clearRows}
      onDuplicateRow={(rowId) => onRowsChange(duplicateEntryRow(rows, rowId, () => createBlankBillingInvoiceLineEntry().id))}
      onFitColumnWidth={() => undefined}
      onImport={() => undefined}
      onInsertRow={(rowId, position) => onRowsChange(insertEntryRow(rows, rowId, position, createBlankBillingInvoiceLineEntry))}
      onMoveRow={(fromRowId, toRowId) => onRowsChange(moveEntryRow(rows, fromRowId, toRowId))}
      onRemoveRow={(rowId) => onRowsChange(removeEntryRow(rows, rowId, createBlankBillingInvoiceLineEntry))}
      onToggleColumnVisibility={(columnId, isVisible) => setVisibleItemColumnIds((current) => {
        const next = new Set(current);
        if (isVisible) next.add(columnId);
        else next.delete(columnId);
        return next;
      })}
      onUpdateColumnHeader={() => undefined}
      onUpdateColumnWidth={() => undefined}
    />
  );
}

function createColumnOptions<TRow>(
  columns: ModuleDataEntryColumn<TRow>[],
  visibleColumnIds: ReadonlySet<string>,
): ModuleDataEntryColumnOption[] {
  return columns.map((column) => ({
    id: column.id,
    isHideable: true,
    isVisible: visibleColumnIds.has(column.id),
    label: column.header,
    width: column.width,
    widthMode: column.widthMode,
  }));
}

function createBillingSummaryCells(rows: BillingInvoiceLineEntry[]) {
  const totals = calculateBillingInvoiceTotals(rows);

  return {
    discountAmount: formatBillingInvoiceAmount(totals.discountAmount),
    grossAmount: formatBillingInvoiceAmount(totals.grossAmount),
    netAmount: formatBillingInvoiceAmount(totals.netAmount),
    vatAmount: formatBillingInvoiceAmount(totals.vatAmount),
    wvatAmount: formatBillingInvoiceAmount(totals.wvatAmount),
  };
}

function hasAccountingRows(rows: BillingInvoiceAccountEntry[]) {
  return rows.some(
    (row) =>
      row.accountCode.trim() !== "" ||
      row.accountTitle.trim() !== "" ||
      parseMoneyNumberInput(row.debit) > 0 ||
      parseMoneyNumberInput(row.credit) > 0,
  );
}

const EntryExportOptions = [
  { id: "csv", label: "CSV", onSelect: () => undefined },
  { id: "excel", label: "Excel", onSelect: () => undefined },
  { id: "pdf", label: "PDF", onSelect: () => undefined },
] satisfies ModuleDataEntryExportOption[];

const InvoiceAccountingColumnIds = ["accountCode", "accountTitle", "debit", "credit", "partyName", "particulars"] as const;
const InvoiceDefaultDetailColumnIds = ["description", "amount", "quantity", "netAmount", "discountAmount", "vatAmount", "grossAmount"];
