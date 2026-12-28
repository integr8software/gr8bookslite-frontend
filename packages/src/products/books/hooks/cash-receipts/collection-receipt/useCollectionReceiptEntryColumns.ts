import { usePersistedColumnVisibility } from "@gr8books/frontend/shared/hooks/module/usePersistedColumnVisibility";
import { useMemo, useState } from "react";
import {
  CollectionReceiptAccountingColumnIds,
  CollectionReceiptAccountingColumnLabels,
  CollectionReceiptAccountingColumnWidths,
  CollectionReceiptAccountingDefaultVisibleColumnIds,
  CollectionReceiptAccountingEntryView,
  CollectionReceiptAccountingProtectedColumnIds,
  CollectionReceiptCollectionColumnIds,
  CollectionReceiptCollectionColumnLabels,
  CollectionReceiptCollectionColumnWidths,
  CollectionReceiptCollectionDefaultVisibleColumnIds,
  CollectionReceiptCollectionEntryView,
  CollectionReceiptCollectionProtectedColumnIds,
  type CollectionReceiptAccountingColumnId,
  type CollectionReceiptCollectionColumnId,
} from "@gr8books/frontend/products/books/constants/cash-receipts/collection-receipt/CollectionReceiptEntryColumns";
import type {
  CollectionReceiptEntryView,
  CollectionReceiptLineEntry,
} from "@gr8books/frontend/products/books/types/cash-receipts/collection-receipt/CollectionReceiptTypes";
import type { ModuleDataEntryColumnOption } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { clampColumnWidth } from "@gr8books/frontend/shared/utils/entry-table-state.util";
import {
  calculateAccountingColumnFitWidth,
  calculateCollectionColumnFitWidth,
  isCollectionReceiptAccountingColumnId,
  isCollectionReceiptCollectionColumnId,
  moveColumnId,
  updateVisibleColumnIds,
} from "@gr8books/frontend/products/books/data/cash-receipts/collection-receipt/CollectionReceiptEntryColumnUtils";

export function useCollectionReceiptEntryColumns({
  entryView,
  rows,
}: {
  entryView: CollectionReceiptEntryView;
  rows: CollectionReceiptLineEntry[];
}) {
  const [collectionColumnOrder, setCollectionColumnOrder] = useState<CollectionReceiptCollectionColumnId[]>([
    ...CollectionReceiptCollectionColumnIds,
  ]);
  const [visibleCollectionColumnIds, setVisibleCollectionColumnIds, resetVisibleCollectionColumnIds] = usePersistedColumnVisibility<CollectionReceiptCollectionColumnId>("collection-receipt:details", CollectionReceiptCollectionDefaultVisibleColumnIds);
  const [collectionColumnLabels, setCollectionColumnLabels] = useState<Record<CollectionReceiptCollectionColumnId, string>>({
    ...CollectionReceiptCollectionColumnLabels,
  });
  const [collectionColumnWidths, setCollectionColumnWidths] = useState<Record<CollectionReceiptCollectionColumnId, number>>({
    ...CollectionReceiptCollectionColumnWidths,
  });
  const [resizedCollectionColumnIds, setResizedCollectionColumnIds] = useState<Set<string>>(
    () => new Set<string>(),
  );
  const [accountingColumnOrder, setAccountingColumnOrder] = useState<CollectionReceiptAccountingColumnId[]>([
    ...CollectionReceiptAccountingColumnIds,
  ]);
  const [visibleAccountingColumnIds, setVisibleAccountingColumnIds, resetVisibleAccountingColumnIds] = usePersistedColumnVisibility<CollectionReceiptAccountingColumnId>("collection-receipt:accounting", CollectionReceiptAccountingDefaultVisibleColumnIds);
  const [accountingColumnLabels, setAccountingColumnLabels] = useState<Record<CollectionReceiptAccountingColumnId, string>>({
    ...CollectionReceiptAccountingColumnLabels,
  });
  const [accountingColumnWidths, setAccountingColumnWidths] = useState<Record<CollectionReceiptAccountingColumnId, number>>({
    ...CollectionReceiptAccountingColumnWidths,
  });
  const [resizedAccountingColumnIds, setResizedAccountingColumnIds] = useState<Set<string>>(
    () => new Set<string>(),
  );

  const columnOptions = useMemo<ModuleDataEntryColumnOption[]>(() => {
    if (entryView === CollectionReceiptCollectionEntryView) {
      return collectionColumnOrder.map((columnId) => ({
        id: columnId,
        isHideable: !CollectionReceiptCollectionProtectedColumnIds.has(columnId),
        isVisible: visibleCollectionColumnIds.includes(columnId),
        label: collectionColumnLabels[columnId],
        width: collectionColumnWidths[columnId],
        widthMode: "fixed",
      }));
    }

    return accountingColumnOrder.map((columnId) => ({
      id: columnId,
      isHideable: !CollectionReceiptAccountingProtectedColumnIds.has(columnId),
      isVisible: visibleAccountingColumnIds.includes(columnId),
      label: accountingColumnLabels[columnId],
      width: accountingColumnWidths[columnId],
      widthMode: "fixed",
    }));
  }, [
    accountingColumnLabels,
    accountingColumnOrder,
    accountingColumnWidths,
    collectionColumnLabels,
    collectionColumnOrder,
    collectionColumnWidths,
    entryView,
    visibleAccountingColumnIds,
    visibleCollectionColumnIds,
  ]);

  function updateCollectionColumnHeader(columnId: string, header: string) {
    if (!isCollectionReceiptCollectionColumnId(columnId)) {
      return;
    }

    setCollectionColumnLabels((currentLabels) => ({
      ...currentLabels,
      [columnId]: header,
    }));
  }

  function updateCollectionColumnWidth(columnId: string, width: number) {
    if (!isCollectionReceiptCollectionColumnId(columnId)) {
      return;
    }

    setCollectionColumnWidths((currentWidths) => ({
      ...currentWidths,
      [columnId]: clampColumnWidth(width),
    }));
    setResizedCollectionColumnIds((currentIds) => new Set(currentIds).add(columnId));
  }

  function fitCollectionColumnWidth(columnId: string) {
    if (!isCollectionReceiptCollectionColumnId(columnId)) {
      return;
    }

    updateCollectionColumnWidth(
      columnId,
      calculateCollectionColumnFitWidth({
        columnId,
        columnLabels: collectionColumnLabels,
        rows,
      }),
    );
  }

  function moveCollectionColumn(fromColumnId: string, toColumnId: string) {
    if (!isCollectionReceiptCollectionColumnId(fromColumnId) || !isCollectionReceiptCollectionColumnId(toColumnId)) {
      return;
    }

    setCollectionColumnOrder((currentOrder) => moveColumnId(currentOrder, fromColumnId, toColumnId));
  }

  function resetCollectionColumns() {
    setCollectionColumnOrder([...CollectionReceiptCollectionColumnIds]);
    resetVisibleCollectionColumnIds();
    setCollectionColumnLabels({ ...CollectionReceiptCollectionColumnLabels });
    setCollectionColumnWidths({ ...CollectionReceiptCollectionColumnWidths });
    setResizedCollectionColumnIds(new Set());
  }

  function toggleCollectionColumnVisibility(columnId: string, isVisible: boolean) {
    if (!isCollectionReceiptCollectionColumnId(columnId)) {
      return;
    }

    if (!isVisible && CollectionReceiptCollectionProtectedColumnIds.has(columnId)) {
      return;
    }

    setVisibleCollectionColumnIds((currentVisibleIds) =>
      updateVisibleColumnIds(currentVisibleIds, collectionColumnOrder, columnId, isVisible),
    );
  }

  function updateAccountingColumnHeader(columnId: string, header: string) {
    if (!isCollectionReceiptAccountingColumnId(columnId)) {
      return;
    }

    setAccountingColumnLabels((currentLabels) => ({
      ...currentLabels,
      [columnId]: header,
    }));
  }

  function updateAccountingColumnWidth(columnId: string, width: number) {
    if (!isCollectionReceiptAccountingColumnId(columnId)) {
      return;
    }

    setAccountingColumnWidths((currentWidths) => ({
      ...currentWidths,
      [columnId]: clampColumnWidth(width),
    }));
    setResizedAccountingColumnIds((currentIds) => new Set(currentIds).add(columnId));
  }

  function fitAccountingColumnWidth(columnId: string) {
    if (!isCollectionReceiptAccountingColumnId(columnId)) {
      return;
    }

    updateAccountingColumnWidth(
      columnId,
      calculateAccountingColumnFitWidth({
        columnId,
        columnLabels: accountingColumnLabels,
        rows,
      }),
    );
  }

  function moveAccountingColumn(fromColumnId: string, toColumnId: string) {
    if (!isCollectionReceiptAccountingColumnId(fromColumnId) || !isCollectionReceiptAccountingColumnId(toColumnId)) {
      return;
    }

    setAccountingColumnOrder((currentOrder) => moveColumnId(currentOrder, fromColumnId, toColumnId));
  }

  function resetAccountingColumns() {
    setAccountingColumnOrder([...CollectionReceiptAccountingColumnIds]);
    resetVisibleAccountingColumnIds();
    setAccountingColumnLabels({ ...CollectionReceiptAccountingColumnLabels });
    setAccountingColumnWidths({ ...CollectionReceiptAccountingColumnWidths });
    setResizedAccountingColumnIds(new Set());
  }

  function toggleAccountingColumnVisibility(columnId: string, isVisible: boolean) {
    if (!isCollectionReceiptAccountingColumnId(columnId)) {
      return;
    }

    if (!isVisible && CollectionReceiptAccountingProtectedColumnIds.has(columnId)) {
      return;
    }

    setVisibleAccountingColumnIds((currentVisibleIds) =>
      updateVisibleColumnIds(currentVisibleIds, accountingColumnOrder, columnId, isVisible),
    );
  }

  const columnHandlers =
    entryView === CollectionReceiptCollectionEntryView
      ? {
          onAutoColumnWidth: fitCollectionColumnWidth,
          onFitColumnWidth: fitCollectionColumnWidth,
          onMoveColumn: moveCollectionColumn,
          onResetColumns: resetCollectionColumns,
          onToggleColumnVisibility: toggleCollectionColumnVisibility,
          onUpdateColumnHeader: updateCollectionColumnHeader,
          onUpdateColumnWidth: updateCollectionColumnWidth,
        }
      : {
          onAutoColumnWidth: fitAccountingColumnWidth,
          onFitColumnWidth: fitAccountingColumnWidth,
          onMoveColumn: moveAccountingColumn,
          onResetColumns: resetAccountingColumns,
          onToggleColumnVisibility: toggleAccountingColumnVisibility,
          onUpdateColumnHeader: updateAccountingColumnHeader,
          onUpdateColumnWidth: updateAccountingColumnWidth,
        };

  return {
    accountingColumnLabels,
    accountingColumnOrder,
    accountingColumnWidths,
    collectionColumnLabels,
    collectionColumnOrder,
    collectionColumnWidths,
    columnHandlers,
    columnOptions,
    resizedAccountingColumnIds,
    resizedCollectionColumnIds,
    visibleAccountingColumnIds,
    visibleCollectionColumnIds,
  };
}

export { CollectionReceiptAccountingEntryView, CollectionReceiptCollectionEntryView };
