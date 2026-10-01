"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import { ModuleDataEntryActionGroup } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryActionGroup";
import { ModuleDataEntryError } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryError";
import { ModuleDataEntryFooter } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryFooter";
import { ModuleDataEntryHeader } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryHeader";
import { ModuleDataEntryTable } from "@/app/src/ui/shared/module/module-data-entry/ModuleDataEntryTable";
import { formatEntryCountLabel } from "@/app/src/ui/shared/module/module-data-entry/utils";
import type { ModuleDataEntryProps } from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";

export type {
  ModuleDataEntryAddMenuAction,
  ModuleDataEntryAddColumnOption,
  ModuleDataEntryCellContext,
  ModuleDataEntryCellTarget,
  ModuleDataEntryClearAction,
  ModuleDataEntryColumn,
  ModuleDataEntryColumnOption,
  ModuleDataEntryExportOption,
} from "@/app/src/types/shared/module/module-data-entry/DataEntryTypes";

export function ModuleDataEntry<TRow extends { id: string }>({
  addButtonLabel,
  addColumnOptions = [],
  addMenuActions = [],
  columnResetLabel,
  columnOptions = [],
  columns,
  collapsible = false,
  collapseOnHeaderClick = false,
  defaultCollapsed = false,
  description,
  emptyRowLabel = "line",
  error,
  exportOptions = [],
  footerDetails,
  hideDataEntryHeader = false,
  sectionNumber,
  showFooter = true,
  showFooterActions = true,
  summaryCells,
  summaryRowHeader,
  toolbarActions = [],
  canConfigureColumnsWhenReadonly = false,
  canManageRowsWhenReadonly = false,
  enableColumnHeaderActions = true,
  enableColumnResize = false,
  isDraggable = false,
  isReadonly,
  hideHeader = false,
  hideFooter = false,
  isSquare = false,
  isRowNumberColumnFixed = false,
  rows,
  title,
  onAddColumn,
  onAddRows,
  onAutoColumnWidth,
  onClearCell,
  onClearRows,
  onClearSelectedRow,
  onClearRow,
  onDuplicateRow,
  onExport,
  onFitColumnWidth,
  getCellValue,
  onImport,
  onInsertRow,
  onMoveColumn,
  onMoveRow,
  onRemoveColumn,
  onRemoveRow,
  onResetColumns,
  onPasteCells,
  onToggleColumnRequired,
  onToggleColumnVisibility,
  onUpdateColumnHeader,
  onUpdateColumnWidth,
}: ModuleDataEntryProps<TRow>) {
  const [openAddMenu, setOpenAddMenu] = useState<"footer" | "header" | null>(null);
  const [openClearMenu, setOpenClearMenu] = useState<"footer" | "header" | null>(null);
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const contentId = useId();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const shouldScrollToBottomAfterAddRef = useRef(false);
  const canEditRows = !isReadonly;
  const canManageRows = canEditRows || canManageRowsWhenReadonly;
  const canConfigureColumns =
    (canEditRows || canConfigureColumnsWhenReadonly) &&
    columnOptions.length > 0 &&
    Boolean(
      onMoveColumn ||
      onToggleColumnRequired ||
      onToggleColumnVisibility ||
      onUpdateColumnHeader ||
      onUpdateColumnWidth ||
      onAutoColumnWidth,
    );
  const hasHeaderActions = canManageRows || canConfigureColumns || Boolean(onExport);
  const hasExportActions = Boolean(onExport) || exportOptions.length > 0;
  const shouldShowActions = hasHeaderActions || hasExportActions;
  const entryCountLabel = formatEntryCountLabel(rows.length, emptyRowLabel);
  const canCollapse = collapsible && !hideDataEntryHeader && !hideHeader;
  const isContentCollapsed = canCollapse && isCollapsed;
  const lockedColumnIds = new Set(
    columnOptions.filter((option) => option.isHideable === false).map((option) => option.id),
  );
  const tableColumns = lockedColumnIds.size
    ? columns.map((column) => ({
        ...column,
        isHideable: column.isHideable !== false && !lockedColumnIds.has(column.id),
      }))
    : columns;

  function isNearScrollBottom() {
    const scrollContainer = scrollContainerRef.current;

    if (!scrollContainer) {
      return false;
    }

    const bottomDistance =
      scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight;

    return bottomDistance <= 64;
  }

  function handleAddRows(count: number) {
    shouldScrollToBottomAfterAddRef.current = isNearScrollBottom();
    onAddRows(count);
  }

  function renderActions(placement: "footer" | "header") {
    if (!shouldShowActions) {
      return undefined;
    }

    return (
      <ModuleDataEntryActionGroup
        addButtonLabel={addButtonLabel}
        addColumnOptions={addColumnOptions}
        addMenuActions={addMenuActions}
        align={placement === "footer" ? "right" : "left"}
        canConfigureColumns={canConfigureColumns}
        canEditRows={canEditRows}
        canManageRows={canManageRows}
        columnResetLabel={columnResetLabel}
        columnOptions={columnOptions}
        exportOptions={exportOptions}
        toolbarActions={toolbarActions}
        isAddOpen={openAddMenu === placement}
        isClearOpen={openClearMenu === placement}
        onAddColumn={onAddColumn}
        onAddRows={handleAddRows}
        onAutoColumnWidth={onAutoColumnWidth}
        onClearRows={onClearRows}
        onExport={onExport}
        onImport={onImport}
        onMoveColumn={onMoveColumn}
        onResetColumns={onResetColumns}
        onToggleColumnRequired={onToggleColumnRequired}
        onToggleColumnVisibility={onToggleColumnVisibility}
        onUpdateColumnHeader={onUpdateColumnHeader}
        onUpdateColumnWidth={onUpdateColumnWidth}
        onAddOpenChange={(isOpen) => {
          setOpenAddMenu(isOpen ? placement : null);
          if (isOpen) {
            setOpenClearMenu(null);
          }
        }}
        onClearOpenChange={(isOpen) => {
          setOpenClearMenu(isOpen ? placement : null);
          if (isOpen) {
            setOpenAddMenu(null);
          }
        }}
        onClearSelectedRow={() => onClearSelectedRow?.(selectedRowId)}
      />
    );
  }

  useLayoutEffect(() => {
    if (!shouldScrollToBottomAfterAddRef.current) {
      return;
    }

    const scrollContainer = scrollContainerRef.current;

    if (!scrollContainer) {
      shouldScrollToBottomAfterAddRef.current = false;
      return;
    }

    scrollContainer.scrollTop = scrollContainer.scrollHeight;
    shouldScrollToBottomAfterAddRef.current = false;
  }, [rows.length]);

  return (
    <section className={`min-w-0 overflow-hidden ${isSquare ? "rounded-none" : "rounded-lg"} border border-slate-200/90 bg-white shadow-[0_2px_8px_rgba(33,39,56,0.05)]`}>
      {!hideDataEntryHeader && !hideHeader ? (
        <ModuleDataEntryHeader
          actions={renderActions("header")}
          description={description}
          entryCountLabel={entryCountLabel}
          collapsible={canCollapse}
          collapseOnHeaderClick={canCollapse && collapseOnHeaderClick}
          contentId={contentId}
          isCollapsed={isContentCollapsed}
          onToggle={() => setIsCollapsed((collapsed) => !collapsed)}
          sectionNumber={sectionNumber}
          title={title}
        />
      ) : null}
      <div id={contentId} hidden={isContentCollapsed}>
        <ModuleDataEntryTable
          columns={tableColumns}
          emptyRowLabel={emptyRowLabel}
          getCellValue={getCellValue}
          canConfigureColumnsWhenReadonly={canConfigureColumnsWhenReadonly}
          isDraggable={isDraggable}
          isReadonly={isReadonly}
          isRowNumberColumnFixed={isRowNumberColumnFixed}
          rows={rows}
          scrollContainerRef={scrollContainerRef}
          summaryCells={summaryCells}
          summaryRowHeader={summaryRowHeader}
          onAddRows={handleAddRows}
          onAutoColumnWidth={enableColumnHeaderActions ? onAutoColumnWidth : undefined}
          onClearCell={onClearCell}
          onSelectedRowChange={setSelectedRowId}
          onClearRow={onClearRow}
          onDuplicateRow={onDuplicateRow}
          onFitColumnWidth={enableColumnHeaderActions || enableColumnResize ? onFitColumnWidth : undefined}
          onInsertRow={onInsertRow}
          onMoveColumn={enableColumnHeaderActions ? onMoveColumn : undefined}
          onMoveRow={onMoveRow}
          onPasteCells={onPasteCells}
          onHideColumn={
            enableColumnHeaderActions && onRemoveColumn
              ? undefined
              : enableColumnHeaderActions && onToggleColumnVisibility
                ? (columnId) => onToggleColumnVisibility(columnId, false)
                : undefined
          }
          onRemoveColumn={enableColumnHeaderActions ? onRemoveColumn : undefined}
          onRemoveRow={onRemoveRow}
          onUpdateColumnHeader={enableColumnHeaderActions ? onUpdateColumnHeader : undefined}
          onUpdateColumnWidth={enableColumnHeaderActions || enableColumnResize ? onUpdateColumnWidth : undefined}
        />
        {showFooter && !hideFooter ? (
          <ModuleDataEntryFooter
            actions={showFooterActions ? renderActions("footer") : undefined}
            details={footerDetails}
            entryCountLabel={entryCountLabel}
          />
        ) : null}
        {error ? <ModuleDataEntryError error={error} /> : null}
      </div>
    </section>
  );
}
