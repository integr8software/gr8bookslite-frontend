"use client";

import { ModuleDataEntryColumnHeader } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryColumnHeader";
import {
  createColumnWidthStyle,
  getColumnDisplayWidth,
  getStickyColumnLeftOffset,
  isColumnSelected,
  isDropAfter,
  type ModuleDataEntryDisplayColumn,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/utils";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";
import type { ModuleDataEntrySelection } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export function ModuleDataEntryTableHeader<TRow>({
  canEditColumns,
  columnDropTargetId,
  columns,
  draggedColumnId,
  isRowNumberColumnFixed,
  rowNumberColumnWidth,
  selection,
  onAutoColumnWidth,
  onColumnDragEnd,
  onColumnDragOver,
  onColumnDrop,
  onFitColumnWidth,
  onHideColumn,
  onMoveColumn,
  onRemoveColumn,
  onStartColumnDrag,
  onUpdateColumnHeader,
  onUpdateColumnWidth,
}: {
  canEditColumns: boolean;
  columnDropTargetId: string | null;
  columns: ModuleDataEntryDisplayColumn<TRow>[];
  draggedColumnId: string | null;
  isRowNumberColumnFixed: boolean;
  rowNumberColumnWidth: number;
  selection: ModuleDataEntrySelection | null;
  onAutoColumnWidth?: (columnId: string) => void;
  onColumnDragEnd: () => void;
  onColumnDragOver: (columnId: string) => void;
  onColumnDrop: (columnId: string) => void;
  onFitColumnWidth?: (columnId: string) => void;
  onHideColumn?: (columnId: string) => void;
  onMoveColumn?: (fromColumnId: string, toColumnId: string) => void;
  onRemoveColumn?: (columnId: string) => void;
  onStartColumnDrag: (columnId: string) => void;
  onUpdateColumnHeader?: (columnId: string, header: string) => void;
  onUpdateColumnWidth?: (columnId: string, width: number) => void;
}) {
  const orderedColumnIds = columns.map((item) => item.id);

  return (
    <thead>
      <tr className="bg-skyblue/14 text-sm font-semibold text-darknavy">
        <th
          data-row-number-header
          className={joinClasses(
            "sticky top-0 z-[170] w-[5rem] min-w-[5rem] max-w-[5rem] border border-skyblue/20 bg-skyblue/14 px-2 py-0 text-center text-darknavy shadow-sm",
            isRowNumberColumnFixed && "left-0 z-[170]",
          )}
          style={{
            width: rowNumberColumnWidth,
            minWidth: rowNumberColumnWidth,
            maxWidth: rowNumberColumnWidth,
            ...(isRowNumberColumnFixed ? { left: 0, position: "sticky" as const, zIndex: 170 } : {}),
            backgroundColor: "color-mix(in srgb, var(--skyblue) 14%, var(--offwhite))",
          }}
        >
          <div className="relative flex min-h-8 w-full items-center justify-center gap-1.5">No.</div>
        </th>
        {columns.map((column, index) => (
          <th
            key={column.id}
            data-column-id={column.id}
            data-sticky-left={column.stickyLeft || undefined}
            onDragEnd={onColumnDragEnd}
            onDragOver={(event) => {
              if (draggedColumnId && draggedColumnId !== column.id) {
                event.preventDefault();
                onColumnDragOver(column.id);
              }
            }}
            onDrop={() => onColumnDrop(column.id)}
            className={joinClasses(
              column.widthClassName,
              "sticky top-0 z-[150] border border-skyblue/20 bg-skyblue/14 px-3 py-0 text-darknavy shadow-sm transition",
              column.stickyLeft && "z-[160]",
              isColumnSelected(selection, column.id) && "bg-[#d9f1f7] ring-2 ring-inset ring-skyblue/35",
              draggedColumnId === column.id && "opacity-60",
              columnDropTargetId === column.id &&
                (isDropAfter(draggedColumnId, column.id, orderedColumnIds)
                  ? "border-r-4 border-r-coralpink"
                  : "border-l-4 border-l-coralpink"),
            )}
            style={{
              ...createColumnWidthStyle(getColumnDisplayWidth(column), column.preserveWidth),
              ...(column.stickyLeft
                ? { left: getStickyColumnLeftOffset(columns, index, rowNumberColumnWidth), position: "sticky" as const, zIndex: 160 }
                : {}),
              backgroundColor: isColumnSelected(selection, column.id)
                ? "#d9f1f7"
                : "color-mix(in srgb, var(--skyblue) 14%, var(--offwhite))",
            }}
          >
            {canEditColumns ? (
              <ModuleDataEntryColumnHeader
                column={column}
                onMoveColumn={onMoveColumn}
                onFitColumnWidth={onFitColumnWidth}
                onStartColumnDrag={onStartColumnDrag}
                onUpdateColumnWidth={onUpdateColumnWidth}
              />
            ) : (
              <div className="relative flex min-h-8 w-full items-center gap-1.5">
                <span className={joinClasses("min-w-0 flex-1", column.wrapHeader ? "break-words leading-tight" : "truncate")}>
                  {column.header}
                  {column.isRequired ? <span data-required-indicator aria-hidden="true"> *</span> : null}
                </span>
              </div>
            )}
          </th>
        ))}
      </tr>
    </thead>
  );
}
