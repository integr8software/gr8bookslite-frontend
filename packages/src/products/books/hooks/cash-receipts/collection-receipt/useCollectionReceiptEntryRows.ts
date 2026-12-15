import { useCallback } from "react";
import {
  createBlankCollectionReceiptLineEntry,
  shouldClearCollectionReceiptEntry,
} from "@gr8books/frontend/products/books/data/cash-receipts/collection-receipt/CollectionReceiptData";
import type { CollectionReceiptLineEntry } from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";

export function useCollectionReceiptEntryRows({
  onRowsChange,
  rows,
}: {
  onRowsChange: (rows: CollectionReceiptLineEntry[]) => void;
  rows: CollectionReceiptLineEntry[];
}) {
  const updateEntry = useCallback(
    (rowId: string, updates: Partial<CollectionReceiptLineEntry>) => {
      onRowsChange(rows.map((row) => (row.id === rowId ? { ...row, ...updates } : row)));
    },
    [onRowsChange, rows],
  );

  function addRows(count: number) {
    onRowsChange([...rows, ...Array.from({ length: count }, () => createBlankCollectionReceiptLineEntry())]);
  }

  function clearRows(action: ModuleDataEntryClearAction) {
    if (action === "all") {
      onRowsChange([createBlankCollectionReceiptLineEntry()]);
      return;
    }

    const nextRows = rows.filter((row) => !shouldClearCollectionReceiptEntry(row, action));
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankCollectionReceiptLineEntry()]);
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
      id: createBlankCollectionReceiptLineEntry().id,
    });
    onRowsChange(nextRows);
  }

  function insertRow(rowId: string, position: "above" | "below") {
    const rowIndex = rows.findIndex((row) => row.id === rowId);

    if (rowIndex < 0) {
      return;
    }

    const nextRows = [...rows];
    nextRows.splice(position === "above" ? rowIndex : rowIndex + 1, 0, createBlankCollectionReceiptLineEntry());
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
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankCollectionReceiptLineEntry()]);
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
