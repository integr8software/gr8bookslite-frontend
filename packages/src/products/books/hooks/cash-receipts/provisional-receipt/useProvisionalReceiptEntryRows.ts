import { useCallback } from "react";
import {
  createBlankProvisionalReceiptLineEntry,
  shouldClearProvisionalReceiptEntry,
} from "@gr8books/frontend/products/books/data/cash-receipts/provisional-receipt/ProvisionalReceiptData";
import type { ProvisionalReceiptLineEntry } from "@gr8books/frontend/products/books/types/cash-receipts/provisional-receipt/ProvisionalReceiptTypes";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";

export function useProvisionalReceiptEntryRows({
  onRowsChange,
  rows,
}: {
  onRowsChange: (rows: ProvisionalReceiptLineEntry[]) => void;
  rows: ProvisionalReceiptLineEntry[];
}) {
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<ProvisionalReceiptLineEntry>) => {
      onRowsChange(rows.map((row) => (row.id === rowId ? { ...row, ...updates } : row)));
    },
    [onRowsChange, rows],
  );

  function addRows(count: number) {
    onRowsChange([...rows, ...Array.from({ length: count }, () => createBlankProvisionalReceiptLineEntry())]);
  }

  function clearRows(action: ModuleDataEntryClearAction) {
    if (action === "all") {
      onRowsChange([createBlankProvisionalReceiptLineEntry()]);
      return;
    }

    const nextRows = rows.filter((row) => !shouldClearProvisionalReceiptEntry(row, action));
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankProvisionalReceiptLineEntry()]);
  }

  function duplicateRow(rowId: string) {
    const rowIndex = rows.findIndex((row) => row.id === rowId);
    const row = rows[rowIndex];

    if (!row) {
      return;
    }

    const nextRows = [...rows];
    nextRows.splice(rowIndex + 1, 0, {
      ...row,
      id: createBlankProvisionalReceiptLineEntry().id,
    });
    onRowsChange(nextRows);
  }

  function insertRow(rowId: string, position: "above" | "below") {
    const rowIndex = rows.findIndex((row) => row.id === rowId);

    if (rowIndex < 0) {
      return;
    }

    const nextRows = [...rows];
    nextRows.splice(position === "above" ? rowIndex : rowIndex + 1, 0, createBlankProvisionalReceiptLineEntry());
    onRowsChange(nextRows);
  }

  function moveRow(fromRowId: string, toRowId: string) {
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

  function removeRow(rowId: string) {
    const nextRows = rows.filter((row) => row.id !== rowId);
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankProvisionalReceiptLineEntry()]);
  }

  return {
    addRows,
    clearRows,
    duplicateRow,
    insertRow,
    moveRow,
    removeRow,
    updateEntry,
  };
}
