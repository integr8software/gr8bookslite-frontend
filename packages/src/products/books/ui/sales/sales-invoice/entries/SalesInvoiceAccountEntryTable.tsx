import { useCallback, useMemo, type ReactNode } from "react";
import { createBlankSalesInvoiceAccountEntry } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-maintenance/charts-of-accounts/useChartOfAccountsLookup";
import type { SalesInvoiceAccountEntry } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryExportOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { createSalesInvoiceAccountColumns } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceEntryColumns";
import {
  calculateSalesInvoiceAccountEntryTotals,
  createSalesInvoiceColumnOptions,
  formatSalesInvoiceEntryAmount,
  shouldClearSalesInvoiceAccountEntry,
} from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceEntryRowUtils";

type SalesInvoiceAccountEntryTableProps = {
  isReadonly: boolean;
  partyName: string;
  particulars: string;
  rows: SalesInvoiceAccountEntry[];
  title: ReactNode;
  onRowsChange: (rows: SalesInvoiceAccountEntry[]) => void;
};

export function SalesInvoiceAccountEntryTable({
  isReadonly,
  partyName,
  particulars,
  onRowsChange,
  rows,
  title,
}: SalesInvoiceAccountEntryTableProps) {
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<SalesInvoiceAccountEntry>) => {
      onRowsChange(rows.map((row) => (row.id === rowId ? { ...row, ...updates } : row)));
    },
    [onRowsChange, rows],
  );
  const totals = useMemo(() => calculateSalesInvoiceAccountEntryTotals(rows), [rows]);
  const accountLookupQuery = usePostingAccountLookup();
  const accounts = useMemo(() => {
    const options = new Map<string, { accountCode: string; accountTitle: string }>();

    (accountLookupQuery.data ?? []).forEach((account) => {
      options.set(account.accountCode, { accountCode: account.accountCode, accountTitle: account.accountTitle });
    });
    rows.forEach((row) => {
      const value = row.accountCode || row.accountTitle;
      if (value && !options.has(value)) {
        options.set(value, { accountCode: row.accountCode, accountTitle: row.accountTitle });
      }
    });

    return [...options.values()];
  }, [accountLookupQuery.data, rows]);
  const columns = useMemo(
    () => createSalesInvoiceAccountColumns(isReadonly, updateEntry, accounts, partyName, particulars),
    [accounts, isReadonly, partyName, particulars, updateEntry],
  );
  const columnOptions = useMemo(() => createSalesInvoiceColumnOptions(columns), [columns]);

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
      <ModuleDataEntry
        columns={columns}
        columnOptions={columnOptions}
        description=""
        emptyRowLabel="account"
        exportOptions={EntryExportOptions}
        footerDetails={
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-sm font-semibold text-darknavy">
            <span>Debit: {formatSalesInvoiceEntryAmount(totals.debit) || "0.00"}</span>
            <span>Credit: {formatSalesInvoiceEntryAmount(totals.credit) || "0.00"}</span>
            <span>Variance: {formatSalesInvoiceEntryAmount(Math.abs(totals.debit - totals.credit)) || "0.00"}</span>
          </div>
        }
        isDraggable
        isReadonly={isReadonly}
        rowNumberColumnWidth={64}
        rows={rows}
        summaryCells={{
          credit: formatSalesInvoiceEntryAmount(totals.credit) || "0.00",
          debit: formatSalesInvoiceEntryAmount(totals.debit) || "0.00",
        }}
        summaryRowHeader="Totals"
        title={title}
        onAddRows={(count) => onRowsChange([...rows, ...Array.from({ length: count }, () => createBlankSalesInvoiceAccountEntry())])}
        onAutoColumnWidth={() => undefined}
        onClearRows={(action) => clearRows(action, rows, onRowsChange)}
        onDuplicateRow={(rowId) => duplicateRow(rowId, rows, onRowsChange)}
        onFitColumnWidth={() => undefined}
        onImport={() => undefined}
        onInsertRow={(rowId, position) => insertRow(rowId, position, rows, onRowsChange)}
        onMoveRow={(fromRowId, toRowId) => moveRow(fromRowId, toRowId, rows, onRowsChange)}
        onRemoveRow={(rowId) => removeRow(rowId, rows, onRowsChange)}
        onToggleColumnVisibility={() => undefined}
        onUpdateColumnHeader={() => undefined}
        onUpdateColumnWidth={() => undefined}
      />
    </>
  );
}

function clearRows(
  action: ModuleDataEntryClearAction,
  rows: SalesInvoiceAccountEntry[],
  onRowsChange: (rows: SalesInvoiceAccountEntry[]) => void,
) {
  if (action === "all") {
    onRowsChange([createBlankSalesInvoiceAccountEntry()]);
    return;
  }

  const nextRows = rows.filter((row) => !shouldClearSalesInvoiceAccountEntry(row, action));
  onRowsChange(nextRows.length > 0 ? nextRows : [createBlankSalesInvoiceAccountEntry()]);
}

function duplicateRow(rowId: string, rows: SalesInvoiceAccountEntry[], onRowsChange: (rows: SalesInvoiceAccountEntry[]) => void) {
  const rowIndex = rows.findIndex((row) => row.id === rowId);
  const row = rows[rowIndex];

  if (!row) {
    return;
  }

  const nextRows = [...rows];
  nextRows.splice(rowIndex + 1, 0, {
    ...row,
    id: createBlankSalesInvoiceAccountEntry().id,
  });
  onRowsChange(nextRows);
}

function insertRow(
  rowId: string,
  position: "above" | "below",
  rows: SalesInvoiceAccountEntry[],
  onRowsChange: (rows: SalesInvoiceAccountEntry[]) => void,
) {
  const rowIndex = rows.findIndex((row) => row.id === rowId);

  if (rowIndex < 0) {
    return;
  }

  const nextRows = [...rows];
  nextRows.splice(position === "above" ? rowIndex : rowIndex + 1, 0, createBlankSalesInvoiceAccountEntry());
  onRowsChange(nextRows);
}

function moveRow(
  fromRowId: string,
  toRowId: string,
  rows: SalesInvoiceAccountEntry[],
  onRowsChange: (rows: SalesInvoiceAccountEntry[]) => void,
) {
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

function removeRow(rowId: string, rows: SalesInvoiceAccountEntry[], onRowsChange: (rows: SalesInvoiceAccountEntry[]) => void) {
  const nextRows = rows.filter((row) => row.id !== rowId);
  onRowsChange(nextRows.length > 0 ? nextRows : [createBlankSalesInvoiceAccountEntry()]);
}

const EntryExportOptions = [
  { id: "csv", label: "CSV", onSelect: () => undefined },
  { id: "excel", label: "Excel", onSelect: () => undefined },
  { id: "pdf", label: "PDF", onSelect: () => undefined },
] satisfies ModuleDataEntryExportOption[];
