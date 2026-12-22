"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ClipboardEvent as ReactClipboardEvent,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { ModuleDataEntryTableBody } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryTableBody";
import {
  createModuleDataEntrySelectionClipboardText,
  exitModuleDataEntryCellEditor,
  focusModuleDataEntryCell,
  focusModuleDataEntryCellEditor,
  getModuleDataEntryCellTarget,
  getModuleDataEntryEventCell,
  startModuleDataEntryCellEditorWithText,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryTableCommands";
import { ModuleDataEntryTableHeader } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryTableHeader";
import { clampIndex, createColumnWidthStyle, getColumnDisplayWidth, getStickyColumnLeftOffset, ModuleDataEntryRowNumberColumnWidth, isCellEditorElement, isMinusKey, isPlusKey, type ModuleDataEntryDisplayColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/utils";
import { MaximumAutoFitColumnWidth, measureColumnFitWidth } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryColumnFit";
import { clampColumnWidth } from "@gr8books/frontend/shared/utils/entry-table-state.util";
import { isTabularPaste, parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import type {
  ModuleDataEntryCellTarget,
  ModuleDataEntryColumn,
  ModuleDataEntrySelection,
  ModuleDataEntryTableProps,
} from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export function ModuleDataEntryTable<TRow extends { id: string }>({
  disableClipboardShortcuts = false,
  columns,
  emptyRowLabel,
  getCellValue,
  canConfigureColumnsWhenReadonly,
  stickySummaryRow = true,
  autoGrow = false,
  maxVisibleRows = 8,
  fitColumnsToContainer = false,
  manualWidthColumnIds,
  isDraggable,
  isReadonly,
  hideRowActionMenu = false,
  isRowReadonly,
  isRowInvalid,
  isRowNumberColumnFixed,
  rowNumberColumnWidth = ModuleDataEntryRowNumberColumnWidth,
  rows,
  scrollContainerRef,
  summaryCells,
  summaryEndContent,
  summaryEndColumnId,
  summaryRowHeader,
  onAddRows,
  onAutoColumnWidth,
  onClearCell,
  onClearRow,
  onSelectedRowChange,
  onDuplicateRow,
  onFitColumnWidth,
  onInsertRow,
  onHideColumn,
  onMoveColumn,
  onMoveRow,
  onPasteCells,
  onRemoveColumn,
  onRemoveRow,
  onUpdateColumnHeader,
  onUpdateColumnWidth,
}: ModuleDataEntryTableProps<TRow>) {
  const [draggedRowId, setDraggedRowId] = useState<string | null>(null);
  const [draggedColumnId, setDraggedColumnId] = useState<string | null>(null);
  const [rowDropTargetId, setRowDropTargetId] = useState<string | null>(null);
  const [columnDropTargetId, setColumnDropTargetId] = useState<string | null>(null);
  const [openMenuRowId, setOpenMenuRowId] = useState<string | null>(null);
  const [rowMenuStyle, setRowMenuStyle] = useState<CSSProperties>({});
  const [selection, setSelection] = useState<ModuleDataEntrySelection | null>(null);
  useEffect(() => {
    const selectedRowId = selection && (selection.type === "cell" || selection.type === "row") ? selection.rowId : null;
    onSelectedRowChange?.(selectedRowId && rows.some((row) => row.id === selectedRowId) ? selectedRowId : null);
  }, [onSelectedRowChange, rows, selection]);
  const tableRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const rowMenuTriggerRefs = useRef(new Map<string, HTMLButtonElement>());
  const pendingFocusTargetRef = useRef<{
    columnIndex: number;
    rowIndex: number;
  } | null>(null);
  const canEditRows = !isReadonly;
  const canEditColumns =
    (canEditRows || canConfigureColumnsWhenReadonly) && Boolean(onMoveColumn || onHideColumn || onRemoveColumn || onUpdateColumnHeader);
  const shouldEnableVerticalScroll = !autoGrow && rows.length > 8;
  const [fitWidths, setFitWidths] = useState<Record<string, number>>({});
  const fitWidthsRef = useRef(fitWidths);
  const measureFitWidths = useCallback(() => {
    const tableElement = tableRef.current;
    // Keep widths steady while the user types; they are measured again when focus leaves the table.
    if (!tableElement || fitColumnsToContainer || (tableElement.contains(document.activeElement) && isCellEditorElement(document.activeElement as HTMLElement))) return;

    const nextWidths: Record<string, number> = {};
    for (const header of tableElement.querySelectorAll<HTMLTableCellElement>("th[data-column-id]")) {
      const column = columns.find((item) => item.id === header.dataset.columnId);
      if (!column || column.preserveWidth) continue;
      const width = measureColumnFitWidth(header, column.header);
      if (width !== undefined) nextWidths[column.id] = Math.min(MaximumAutoFitColumnWidth, clampColumnWidth(width));
    }
    // Compare before setting state: a layout effect that always sets state crashes pages that re-render repeatedly while loading.
    const currentWidths = fitWidthsRef.current;
    const columnIds = Object.keys(nextWidths);
    if (columnIds.length === Object.keys(currentWidths).length && columnIds.every((id) => currentWidths[id] === nextWidths[id])) return;
    fitWidthsRef.current = nextWidths;
    setFitWidths(nextWidths);
  }, [columns, fitColumnsToContainer]);
  useLayoutEffect(measureFitWidths, [measureFitWidths, rows, summaryCells]);
  const displayColumns = useMemo(() => {
    const fittedColumns = columns.map((column) =>
      fitWidths[column.id] === undefined || manualWidthColumnIds?.includes(column.id) ? column : { ...column, width: fitWidths[column.id] },
    );
    const sizedColumns = createFullWidthColumns(fittedColumns, containerWidth, rowNumberColumnWidth, fitColumnsToContainer);
    const frozenWidth = sizedColumns.reduce(
      (width, column) => width + (column.stickyLeft ? getColumnDisplayWidth(column) ?? 0 : 0),
      0,
    );
    // Leave room for at least one scrollable column on narrow screens.
    if (frozenWidth > 0 && containerWidth > 0 && containerWidth - rowNumberColumnWidth - frozenWidth < clampColumnWidth(0)) {
      return sizedColumns.map((column) => column.stickyLeft ? { ...column, stickyLeft: false } : column);
    }
    return sizedColumns;
  }, [columns, containerWidth, fitWidths, manualWidthColumnIds, rowNumberColumnWidth, fitColumnsToContainer]);

  const updateRowMenuPosition = useCallback((rowId: string) => {
    const trigger = rowMenuTriggerRefs.current.get(rowId);

    if (!trigger) {
      return;
    }

    const rect = trigger.getBoundingClientRect();
    const menuWidth = 176;
    const menuHeight = 220;
    const viewportPadding = 8;
    const left = Math.min(Math.max(viewportPadding, rect.left), window.innerWidth - menuWidth - viewportPadding);
    const belowTop = rect.bottom + 6;
    const top =
      belowTop + menuHeight <= window.innerHeight - viewportPadding ? belowTop : Math.max(viewportPadding, rect.top - menuHeight - 6);

    setRowMenuStyle((currentStyle) => {
      if (currentStyle.left === left && currentStyle.top === top) {
        return currentStyle;
      }

      return { left, top };
    });
  }, []);

  function getCellTarget(cell: HTMLElement): ModuleDataEntryCellTarget | null {
    return getModuleDataEntryCellTarget(cell);
  }

  function getEventCellTarget(target: EventTarget | null) {
    return getModuleDataEntryEventCell(target);
  }

  function focusCell(rowIndex: number, columnIndex: number) {
    const nextCell = focusModuleDataEntryCell({
      columnIndex,
      rowIndex,
      tableElement: tableRef.current,
    });

    if (nextCell) {
      updateSelectionFromCell(nextCell);
    }

    return nextCell;
  }

  function focusRelativeCell(currentCell: HTMLElement, rowOffset: number, columnOffset: number) {
    const target = getCellTarget(currentCell);

    if (!target) {
      return;
    }

    focusCell(clampIndex(target.rowIndex + rowOffset, rows.length), clampIndex(target.columnIndex + columnOffset, columns.length));
  }

  function focusRelativeCellEditor(currentCell: HTMLElement, rowOffset: number, columnOffset: number) {
    const target = getCellTarget(currentCell);

    if (!target) {
      return;
    }

    const nextCell = focusCell(
      clampIndex(target.rowIndex + rowOffset, rows.length),
      clampIndex(target.columnIndex + columnOffset, columns.length),
    );

    if (nextCell) {
      focusCellEditor(nextCell);
    }
  }

  function focusLinearCell(currentCell: HTMLElement, offset: number) {
    const target = getCellTarget(currentCell);

    if (!target) {
      return;
    }

    const cellCount = rows.length * columns.length;
    const linearIndex = target.rowIndex * columns.length + target.columnIndex;
    const nextLinearIndex = clampIndex(linearIndex + offset, cellCount);
    const nextRowIndex = Math.floor(nextLinearIndex / columns.length);
    const nextColumnIndex = nextLinearIndex % columns.length;

    focusCell(nextRowIndex, nextColumnIndex);
  }

  function focusLinearCellEditor(currentCell: HTMLElement, offset: number) {
    const target = getCellTarget(currentCell);

    if (!target) {
      return;
    }

    const cellCount = rows.length * columns.length;
    const linearIndex = target.rowIndex * columns.length + target.columnIndex;
    const nextLinearIndex = linearIndex + offset;

    if (nextLinearIndex >= cellCount) {
      if (!canEditRows || !onAddRows) {
        return;
      }

      pendingFocusTargetRef.current = {
        columnIndex: 0,
        rowIndex: rows.length,
      };
      onAddRows(1);
      return;
    }

    const clampedLinearIndex = clampIndex(nextLinearIndex, cellCount);
    const nextRowIndex = Math.floor(clampedLinearIndex / columns.length);
    const nextColumnIndex = clampedLinearIndex % columns.length;
    const nextCell = focusCell(nextRowIndex, nextColumnIndex);

    if (nextCell) {
      focusCellEditor(nextCell);
    }
  }

  function focusCellEditor(cell: HTMLElement) {
    updateSelectionFromCell(cell);
    focusModuleDataEntryCellEditor(cell, tableRef.current);
  }

  function exitCellEditor(target: EventTarget | null) {
    exitModuleDataEntryCellEditor(target);
  }

  function updateSelectionFromCell(cell: HTMLElement) {
    const target = getCellTarget(cell);

    if (target) {
      setSelection({
        columnId: target.columnId,
        rowId: target.rowId,
        type: "cell",
      });
    }
  }

  function copySelection(focusedCell: HTMLElement) {
    const text = createModuleDataEntrySelectionClipboardText({
      columns,
      focusedCell,
      getCellValue,
      rows,
      selection,
      tableElement: tableRef.current,
    });

    if (!text || typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }

    void navigator.clipboard.writeText(text);
  }
  function handleGridPaste(event: ReactClipboardEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    const text = event.clipboardData.getData("text");

    if (!onPasteCells || (isCellEditorElement(target) && !isTabularPaste(text))) {
      return;
    }

    const cell = getEventCellTarget(event.target);

    if (!cell) {
      return;
    }

    const cellTarget = getCellTarget(cell);

    if (!cellTarget || !text.trim()) {
      return;
    }

    event.preventDefault();
    onPasteCells(cellTarget, parseClipboardRows(text));
  }

  function handleGridKeyDown(event: ReactKeyboardEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    const cell = getEventCellTarget(event.target);
    const isEditing = isCellEditorElement(target);

    if (event.key === "Escape") {
      setOpenMenuRowId(null);
      if (cell) {
        updateSelectionFromCell(cell);
      }
      exitCellEditor(event.target);
      return;
    }

    if (!cell) {
      return;
    }

    const cellTarget = getCellTarget(cell);

    if (!cellTarget) {
      return;
    }

    if (event.key === "Control") {
      updateSelectionFromCell(cell);
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      focusLinearCell(cell, event.shiftKey ? -1 : 1);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      focusLinearCellEditor(cell, event.shiftKey ? -1 : 1);
      return;
    }

    if (event.key === "F2") {
      event.preventDefault();
      updateSelectionFromCell(cell);
      focusModuleDataEntryCellEditor(cell, tableRef.current, {
        shouldSelect: false,
      });
      return;
    }

    if (isEditing) {
      if (event.key === "ArrowUp") {
        event.preventDefault();
        focusRelativeCellEditor(cell, -1, 0);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        focusRelativeCellEditor(cell, 1, 0);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        focusRelativeCellEditor(cell, 0, -1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        focusRelativeCellEditor(cell, 0, 1);
      }
      return;
    }

    if (event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === "a") {
      event.preventDefault();
      setSelection({ type: "all" });
      exitCellEditor(event.target);
      return;
    }

    if (!disableClipboardShortcuts && event.ctrlKey && !event.shiftKey && event.key.toLowerCase() === "c") {
      event.preventDefault();
      copySelection(cell);
      return;
    }

    if (event.shiftKey && event.key === " ") {
      event.preventDefault();
      setSelection({ rowId: cellTarget.rowId, type: "row" });
      exitCellEditor(event.target);
      return;
    }

    if (event.ctrlKey && event.key === " ") {
      event.preventDefault();
      setSelection({ columnId: cellTarget.columnId, type: "column" });
      exitCellEditor(event.target);
      return;
    }

    if (event.ctrlKey && isPlusKey(event.key, event.code)) {
      event.preventDefault();

      if (!canEditRows || !onInsertRow) {
        return;
      }

      exitCellEditor(event.target);
      pendingFocusTargetRef.current = {
        columnIndex: cellTarget.columnIndex,
        rowIndex: cellTarget.rowIndex + 1,
      };
      onInsertRow(cellTarget.rowId, "below");
      return;
    }

    if (event.ctrlKey && isMinusKey(event.key, event.code)) {
      event.preventDefault();

      if (!canEditRows || rows.length <= 1) {
        return;
      }

      exitCellEditor(event.target);
      pendingFocusTargetRef.current = {
        columnIndex: cellTarget.columnIndex,
        rowIndex: cellTarget.rowIndex,
      };
      onRemoveRow(cellTarget.rowId);
      return;
    }

    if (!isEditing && (event.key === "Backspace" || event.key === "Delete") && onClearCell) {
      event.preventDefault();
      onClearCell(cellTarget.rowId, cellTarget.columnId);
      return;
    }

    if (!isEditing) {
      if (isDataEntryTypingKey(event)) {
        event.preventDefault();
        updateSelectionFromCell(cell);
        startModuleDataEntryCellEditorWithText({
          cell,
          tableElement: tableRef.current,
          text: event.key,
        });
        return;
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        focusRelativeCell(cell, -1, 0);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        focusRelativeCell(cell, 1, 0);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        focusRelativeCell(cell, 0, -1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        focusRelativeCell(cell, 0, 1);
      }
    }
  }

  useLayoutEffect(() => {
    const tableElement = tableRef.current;

    if (!tableElement) {
      return;
    }

    const measuredElement = tableElement;

    function updateContainerWidth() {
      setContainerWidth(measuredElement.clientWidth);
    }

    updateContainerWidth();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", updateContainerWidth);

      return () => window.removeEventListener("resize", updateContainerWidth);
    }

    const observer = new ResizeObserver(updateContainerWidth);
    observer.observe(measuredElement);

    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!openMenuRowId) {
      return;
    }

    updateRowMenuPosition(openMenuRowId);
  }, [openMenuRowId, updateRowMenuPosition]);

  useLayoutEffect(() => {
    const target = pendingFocusTargetRef.current;

    if (!target) {
      return;
    }

    pendingFocusTargetRef.current = null;
    const rowIndex = clampIndex(target.rowIndex, rows.length);
    const columnIndex = clampIndex(target.columnIndex, columns.length);
    const row = rows[rowIndex];
    const column = columns[columnIndex];

    if (row && column) {
      setSelection({
        columnId: column.id,
        rowId: row.id,
        type: "cell",
      });
    }

    const nextCell = focusModuleDataEntryCell({
      columnIndex,
      rowIndex,
      tableElement: tableRef.current,
    });

    if (!nextCell) {
      return;
    }

    focusModuleDataEntryCellEditor(nextCell, tableRef.current);
  }, [columns, rows]);

  useEffect(() => {
    if (!openMenuRowId) {
      return;
    }

    const rowId = openMenuRowId;

    function closeMenu() {
      setOpenMenuRowId(null);
    }

    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      const trigger = rowMenuTriggerRefs.current.get(rowId);

      if (trigger?.contains(target) || (target instanceof Element && target.closest("[data-row-action-menu]"))) {
        return;
      }

      closeMenu();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeMenu();
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", closeMenu);
    window.addEventListener("scroll", closeMenu, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", closeMenu);
      window.removeEventListener("scroll", closeMenu, true);
    };
  }, [openMenuRowId]);

  return (
    <div
      ref={(node) => {
        tableRef.current = node;
        scrollContainerRef.current = node;
      }}
      className={shouldEnableVerticalScroll ? `isolate overflow-auto ${maxVisibleRows === 5 ? "max-h-[17rem]" : "max-h-[30rem]"}` : "isolate overflow-x-auto overflow-y-hidden"}
      data-module-data-entry-table
      onKeyDown={handleGridKeyDown}
      onPaste={handleGridPaste}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) window.setTimeout(measureFitWidths);
      }}
    >
      <table className={`${fitColumnsToContainer ? "w-full" : "w-max"} min-w-full table-fixed border-separate border-spacing-0 text-left text-sm text-darknavy`}>
        <colgroup>
          <col
            style={{
              width: `${rowNumberColumnWidth}px`,
              minWidth: `${rowNumberColumnWidth}px`,
              maxWidth: `${rowNumberColumnWidth}px`,
            }}
          />
          {displayColumns.map((column) => (
            <col key={column.id} style={createColumnWidthStyle(getColumnDisplayWidth(column), column.preserveWidth)} />
          ))}
        </colgroup>
        <ModuleDataEntryTableHeader
          canEditColumns={canEditColumns}
          columnDropTargetId={columnDropTargetId}
          columns={displayColumns}
          draggedColumnId={draggedColumnId}
          isRowNumberColumnFixed={isRowNumberColumnFixed}
          rowNumberColumnWidth={rowNumberColumnWidth}
          selection={selection}
          onAutoColumnWidth={onAutoColumnWidth}
          onColumnDragEnd={() => {
            setDraggedColumnId(null);
            setColumnDropTargetId(null);
          }}
          onColumnDragOver={setColumnDropTargetId}
          onColumnDrop={(columnId) => {
            if (draggedColumnId && draggedColumnId !== columnId && onMoveColumn) {
              onMoveColumn(draggedColumnId, columnId);
            }

            setDraggedColumnId(null);
            setColumnDropTargetId(null);
          }}
          onFitColumnWidth={onFitColumnWidth}
          onHideColumn={onHideColumn}
          onMoveColumn={onMoveColumn}
          onRemoveColumn={onRemoveColumn}
          onStartColumnDrag={setDraggedColumnId}
          onUpdateColumnHeader={onUpdateColumnHeader}
          onUpdateColumnWidth={onUpdateColumnWidth}
        />
        <ModuleDataEntryTableBody
          canEditRows={canEditRows}
          hideRowActionMenu={hideRowActionMenu}
          isRowReadonly={isRowReadonly}
          isRowInvalid={isRowInvalid}
          columnDropTargetId={columnDropTargetId}
          columns={displayColumns}
          draggedColumnId={draggedColumnId}
          draggedRowId={draggedRowId}
          emptyRowLabel={emptyRowLabel}
          isDraggable={isDraggable}
          isRowNumberColumnFixed={isRowNumberColumnFixed}
          rowNumberColumnWidth={rowNumberColumnWidth}
          openMenuRowId={openMenuRowId}
          rowDropTargetId={rowDropTargetId}
          rowMenuStyle={rowMenuStyle}
          rowMenuTriggerRefs={rowMenuTriggerRefs}
          rows={rows}
          selection={selection}
          onClearRow={onClearRow}
          onDuplicateRow={onDuplicateRow}
          onInsertRow={onInsertRow}
          onOpenMenuRowChange={setOpenMenuRowId}
          onRemoveRow={onRemoveRow}
          onRowDragEnd={() => {
            setDraggedRowId(null);
            setRowDropTargetId(null);
          }}
          onRowDragOver={setRowDropTargetId}
          onRowDrop={(rowId) => {
            if (draggedRowId && draggedRowId !== rowId) {
              onMoveRow(draggedRowId, rowId);
            }

            setDraggedRowId(null);
            setRowDropTargetId(null);
          }}
          onSelectionChange={updateSelectionFromCell}
          onStartRowDrag={setDraggedRowId}
        />
        {summaryCells ? (
          <tfoot
            className={`${stickySummaryRow ? "sticky bottom-0 z-[110] bg-offwhite" : "bg-offwhite/80"} text-sm font-semibold text-darknavy`}
          >
            <tr>
              <td className="sticky left-0 z-30 border-t border-darknavy/10 bg-offwhite px-2 py-3 text-center shadow-[6px_0_12px_rgba(33,39,56,0.08)]" style={{ width: rowNumberColumnWidth, minWidth: rowNumberColumnWidth, maxWidth: rowNumberColumnWidth }}>
                {summaryRowHeader}
              </td>
              {displayColumns.map((column, index) => {
                const isEndContentColumn = summaryEndColumnId ? column.id === summaryEndColumnId : index === displayColumns.length - 1;
                const cellSummary = summaryCells[column.id];

                return (
                  <td
                    key={column.id}
                    className={`border-t border-darknavy/10 px-3 py-3 text-right ${summaryEndColumnId === column.id ? "relative z-10" : ""} ${column.stickyLeft ? "sticky z-30 bg-offwhite" : ""}`}
                    style={{
                      ...createColumnWidthStyle(getColumnDisplayWidth(column), column.preserveWidth),
                      ...(column.stickyLeft ? { left: getStickyColumnLeftOffset(displayColumns, index, rowNumberColumnWidth), position: "sticky" as const } : {}),
                    }}
                  >
                    {isEndContentColumn && summaryEndContent ? (
                      <div className="relative flex items-center justify-end">
                        {cellSummary}
                        <span className={summaryEndColumnId ? "absolute left-full ml-3 whitespace-nowrap text-left" : "ml-3 whitespace-nowrap"}>{summaryEndContent}</span>
                      </div>
                    ) : (
                      cellSummary ?? null
                    )}
                  </td>
                );
              })}
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}

function createFullWidthColumns<TRow>(
  columns: ModuleDataEntryColumn<TRow>[],
  containerWidth: number,
  rowNumberColumnWidth: number,
  fitColumnsToContainer = false,
): ModuleDataEntryDisplayColumn<TRow>[] {
  if (columns.length === 0 || containerWidth <= 0) {
    return columns;
  }

  const availableWidth = Math.max(0, containerWidth - rowNumberColumnWidth);
  const columnWidths = columns.map((column) => column.preserveWidth ? column.width ?? 160 : clampColumnWidth(column.width ?? 160));
  const totalColumnWidth = columnWidths.reduce((totalWidth, width) => totalWidth + width, 0);
  const stretchableColumnCount = columns.filter((column) => !column.preserveWidth).length;

  if (fitColumnsToContainer && totalColumnWidth > availableWidth && stretchableColumnCount > 0) {
    const minimumWidth = clampColumnWidth(0);
    const fixedWidth = columns.reduce((total, column, index) => total + (column.preserveWidth ? columnWidths[index] : 0), 0);
    const minimumFlexibleWidth = stretchableColumnCount * minimumWidth;
    const flexibleWidth = totalColumnWidth - fixedWidth;
    const availableFlexibleWidth = availableWidth - fixedWidth;

    // Keep columns readable on narrow screens instead of clipping their contents.
    if (availableFlexibleWidth >= minimumFlexibleWidth && flexibleWidth > minimumFlexibleWidth) {
      const ratio = (availableFlexibleWidth - minimumFlexibleWidth) / (flexibleWidth - minimumFlexibleWidth);
      return columns.map((column, index) => column.preserveWidth ? column : {
        ...column,
        displayWidth: minimumWidth + Math.floor((columnWidths[index] - minimumWidth) * ratio),
      });
    }
  }

  if (totalColumnWidth >= availableWidth || stretchableColumnCount === 0) {
    return columns;
  }

  const extraWidth = availableWidth - totalColumnWidth;
  const extraWidthPerColumn = Math.floor(extraWidth / stretchableColumnCount);
  let remainingWidth = extraWidth - extraWidthPerColumn * stretchableColumnCount;

  return columns.map((column, index) => {
    if (column.preserveWidth) {
      return column;
    }

    const nextWidth = columnWidths[index] + extraWidthPerColumn + (remainingWidth > 0 ? 1 : 0);

    if (remainingWidth > 0) {
      remainingWidth -= 1;
    }

    return {
      ...column,
      displayWidth: nextWidth,
    };
  });
}

function isDataEntryTypingKey(event: ReactKeyboardEvent<HTMLElement>) {
  return event.key.length === 1 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.nativeEvent.isComposing;
}
