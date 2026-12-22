"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  readDataEntryPreferences,
  writeDataEntryPreferences,
} from "@gr8books/frontend/products/books/data/module-data-entry/DataEntryTablePreferencesData";
import {
  calculateFitColumnWidth,
  reorderColumnIds,
  toggleVisibleColumnId,
} from "@gr8books/frontend/shared/utils/entry-table-state.util";
import { clampColumnWidth } from "@gr8books/frontend/shared/utils/entry-table-state.util";

export type UseDataEntryTablePreferencesOptions<TColumnId extends string> = {
  storageKey: string;
  defaultColumnOrder: TColumnId[];
  defaultVisibleColumnIds: TColumnId[];
  defaultColumnWidths: Record<TColumnId, number>;
  defaultColumnLabels?: Record<TColumnId, string>;
  protectedColumnIds?: Set<TColumnId>;
};

export function useDataEntryTablePreferences<TColumnId extends string>({
  storageKey,
  defaultColumnOrder,
  defaultVisibleColumnIds,
  defaultColumnWidths,
  defaultColumnLabels = {} as Record<TColumnId, string>,
  protectedColumnIds,
}: UseDataEntryTablePreferencesOptions<TColumnId>) {
  const [initial] = useState(() =>
    readDataEntryPreferences({
      storageKey,
      defaultColumnOrder,
      defaultVisibleColumnIds,
      defaultColumnWidths,
      defaultColumnLabels,
    }),
  );

  const [columnOrder, setColumnOrder] = useState<TColumnId[]>(initial.columnOrder);
  const [visibleColumnIds, setVisibleColumnIds] = useState<TColumnId[]>(initial.visibleColumnIds);
  const [columnWidths, setColumnWidths] = useState<Record<TColumnId, number>>(initial.columnWidths);
  const [columnLabels, setColumnLabels] = useState<Record<TColumnId, string>>(initial.columnLabels);

  const stateRef = useRef({
    columnOrder: initial.columnOrder,
    visibleColumnIds: initial.visibleColumnIds,
    columnWidths: initial.columnWidths,
    columnLabels: initial.columnLabels,
  });
  useEffect(() => {
    stateRef.current = {
      columnOrder,
      visibleColumnIds,
      columnWidths,
      columnLabels,
    };
  }, [columnLabels, columnOrder, columnWidths, visibleColumnIds]);

  const handleMoveColumn = useCallback(
    (fromId: TColumnId, toId: TColumnId) => {
      const nextOrder = reorderColumnIds(stateRef.current.columnOrder, fromId, toId);
      stateRef.current = { ...stateRef.current, columnOrder: nextOrder };
      setColumnOrder(nextOrder);
      writeDataEntryPreferences(storageKey, stateRef.current);
    },
    [storageKey],
  );

  const handleToggleColumnVisibility = useCallback(
    (columnId: TColumnId, isVisible: boolean) => {
      if (!isVisible && protectedColumnIds?.has(columnId)) {
        return;
      }
      const nextVisible = toggleVisibleColumnId(
        stateRef.current.visibleColumnIds,
        stateRef.current.columnOrder,
        columnId,
        isVisible,
      );
      stateRef.current = { ...stateRef.current, visibleColumnIds: nextVisible };
      setVisibleColumnIds(nextVisible);
      writeDataEntryPreferences(storageKey, stateRef.current);
    },
    [protectedColumnIds, storageKey],
  );

  const handleUpdateColumnWidth = useCallback(
    (columnId: TColumnId, width: number) => {
      const nextWidths = {
        ...stateRef.current.columnWidths,
        [columnId]: clampColumnWidth(width, Math.min(112, defaultColumnWidths[columnId])),
      };
      stateRef.current = { ...stateRef.current, columnWidths: nextWidths };
      setColumnWidths(nextWidths);
      writeDataEntryPreferences(storageKey, stateRef.current);
    },
    [defaultColumnWidths, storageKey],
  );

  const handleUpdateColumnHeader = useCallback(
    (columnId: TColumnId, header: string) => {
      const nextLabels = { ...stateRef.current.columnLabels, [columnId]: header };
      stateRef.current = { ...stateRef.current, columnLabels: nextLabels };
      setColumnLabels(nextLabels);
      writeDataEntryPreferences(storageKey, stateRef.current);
    },
    [storageKey],
  );

  const handleFitColumnWidth = useCallback(
    <TRow>(
      columnId: TColumnId,
      rows: TRow[],
      getValue?: (row: TRow, columnId: TColumnId) => unknown,
    ) => {
      const label = stateRef.current.columnLabels[columnId] || String(columnId);
      const width = calculateFitColumnWidth(label, rows, columnId, getValue);
      handleUpdateColumnWidth(columnId, width);
    },
    [handleUpdateColumnWidth],
  );

  const handleResetColumns = useCallback(() => {
    const nextColumnOrder = [...defaultColumnOrder];
    const nextVisibleColumnIds = [...defaultVisibleColumnIds];
    const nextColumnWidths = { ...defaultColumnWidths };
    const nextColumnLabels = { ...defaultColumnLabels };

    stateRef.current = {
      columnOrder: nextColumnOrder,
      visibleColumnIds: nextVisibleColumnIds,
      columnWidths: nextColumnWidths,
      columnLabels: nextColumnLabels,
    };

    setColumnOrder(nextColumnOrder);
    setVisibleColumnIds(nextVisibleColumnIds);
    setColumnWidths(nextColumnWidths);
    setColumnLabels(nextColumnLabels);
    writeDataEntryPreferences(storageKey, {
      columnOrder: nextColumnOrder,
      visibleColumnIds: nextVisibleColumnIds,
      columnWidths: nextColumnWidths,
      columnLabels: nextColumnLabels,
    });
  }, [
    defaultColumnLabels,
    defaultColumnOrder,
    defaultColumnWidths,
    defaultVisibleColumnIds,
    storageKey,
  ]);

  // Widths the user changed; the table fits every other column to its data.
  const manualWidthColumnIds = useMemo(
    () => columnOrder.filter((columnId) => columnWidths[columnId] !== defaultColumnWidths[columnId]),
    [columnOrder, columnWidths, defaultColumnWidths],
  );

  return {
    manualWidthColumnIds,
    columnOrder,
    setColumnOrder,
    visibleColumnIds,
    setVisibleColumnIds,
    columnWidths,
    setColumnWidths,
    columnLabels,
    setColumnLabels,
    handleMoveColumn,
    handleToggleColumnVisibility,
    handleUpdateColumnWidth,
    handleUpdateColumnHeader,
    handleFitColumnWidth,
    handleResetColumns,
  };
}
