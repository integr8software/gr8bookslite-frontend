"use client";

import { GripVertical } from "lucide-react";
import { type ModuleDataEntryDisplayColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/utils";
import { clampColumnWidth } from "@gr8books/frontend/shared/utils/entry-table-state.util";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function ModuleDataEntryColumnHeader<TRow>({
  column,
  onFitColumnWidth,
  onMoveColumn,
  onStartColumnDrag,
  onUpdateColumnWidth,
  showDragHandle = false,
}: {
  column: ModuleDataEntryDisplayColumn<TRow>;
  onFitColumnWidth?: (columnId: string) => void;
  onMoveColumn?: (fromColumnId: string, toColumnId: string) => void;
  onStartColumnDrag: (columnId: string) => void;
  onUpdateColumnWidth?: (columnId: string, width: number) => void;
  showDragHandle?: boolean;
}) {
  const isAutoWidth = column.widthMode === "auto";

  return (
    <div className="relative flex min-h-8 w-full items-center gap-1.5">
      {showDragHandle && onMoveColumn ? (
        <span
          draggable
          onDragStart={() => onStartColumnDrag(column.id)}
          title={`Drag ${column.header} column`}
          className="inline-flex h-7 w-5 shrink-0 cursor-grab items-center justify-center text-darknavy/55 transition hover:text-darknavy active:cursor-grabbing"
          aria-label={`Drag ${column.header} column`}
        >
          <GripVertical className="h-4 w-4" aria-hidden="true" />
        </span>
      ) : null}
      <span className={joinClasses("min-w-0 flex-1", column.wrapHeader ? "break-words leading-tight" : "truncate")}>
        {column.header}
        {column.isRequired ? <span data-required-indicator aria-hidden="true"> *</span> : null}
      </span>
      {onUpdateColumnWidth && !isAutoWidth ? (
        <span
          role="separator"
          aria-orientation="vertical"
          aria-label={`Resize ${column.header} column`}
          title={`Drag to resize ${column.header}; double-click to fit header and data`}
          onDoubleClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            const header = event.currentTarget.closest("th");
            const table = header?.closest("table");
            const context = document.createElement("canvas").getContext("2d");

            if (!header || !table || !context) {
              onFitColumnWidth?.(column.id);
              return;
            }

            context.font = getComputedStyle(header).font;
            let width = context.measureText(column.header).width + 36;

            for (const body of Array.from(table.tBodies)) {
              for (const row of Array.from(body.rows)) {
                const cell = row.cells.item(header.cellIndex);
                if (!cell) continue;

                const content = cell.querySelector<HTMLElement>("[role='combobox']")
                  ?? cell.querySelector<HTMLElement>("input:not([type='hidden']), textarea, select")
                  ?? cell;
                const value = content instanceof HTMLInputElement || content instanceof HTMLTextAreaElement
                  ? content.value || content.placeholder
                  : content instanceof HTMLSelectElement
                    ? content.selectedOptions[0]?.textContent ?? ""
                    : content.textContent ?? "";

                context.font = getComputedStyle(content).font;
                width = Math.max(width, context.measureText(value.trim()).width + (content.getAttribute("role") === "combobox" ? 56 : 24));
              }
            }

            onUpdateColumnWidth?.(column.id, clampColumnWidth(Math.ceil(width), column.preserveWidth ? 70 : undefined));
          }}
          onPointerDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
            const startX = event.clientX;
            const startWidth = column.displayWidth ?? column.width ?? event.currentTarget.closest("th")?.getBoundingClientRect().width ?? 160;

            function handlePointerMove(moveEvent: PointerEvent) {
              onUpdateColumnWidth?.(column.id, clampColumnWidth(startWidth + moveEvent.clientX - startX, column.preserveWidth ? 70 : undefined));
            }

            function handlePointerUp() {
              document.removeEventListener("pointermove", handlePointerMove);
              document.removeEventListener("pointerup", handlePointerUp);
            }

            document.addEventListener("pointermove", handlePointerMove);
            document.addEventListener("pointerup", handlePointerUp);
          }}
          className={joinClasses("absolute -right-3 inset-y-0 z-70 w-2 cursor-col-resize touch-none transition hover:bg-slate-300/80")}
        />
      ) : null}
    </div>
  );
}
