"use client";

import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ModuleDataEntryActionGroup } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryActionGroup";
import { ModuleDataEntryError } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryError";
import { ModuleDataEntryFooter } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryFooter";
import { ModuleDataEntryHeader } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryHeader";
import { ModuleDataEntryTable } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryTable";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { formatEntryCountLabel } from "@gr8books/frontend/products/books/ui/editable-entry-tables/utils";
import { clampColumnWidth } from "@gr8books/frontend/shared/utils/entry-table-state.util";
import type { ModuleDataEntryProps } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export type {
  ModuleDataEntryAddMenuAction,
  ModuleDataEntryAddColumnOption,
  ModuleDataEntryCellContext,
  ModuleDataEntryCellTarget,
  ModuleDataEntryClearAction,
  ModuleDataEntryColumn,
  ModuleDataEntryColumnOption,
  ModuleDataEntryExportOption,
} from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export function ModuleDataEntry<TRow extends { id: string }>({
  disableClipboardShortcuts = false,
  addButtonLabel,
  hideAddButton = false,
  addColumnOptions = [],
  addMenuActions = [],
  columnResetLabel,
  columnOptions = [],
  columns,
  description,
  emptyRowLabel = "line",
  error,
  exportOptions = [],
  footerDetails,
  headerActions,
  headerActionsPortalTarget,
  summaryCells,
  summaryEndContent,
  summaryEndColumnId,
  summaryRowHeader,
  toolbarActions = [],
  canConfigureColumnsWhenReadonly = false,
  canManageRowsWhenReadonly = false,
  sectionNumber,
  collapsible = false,
  inlineCollapsible = false,
  integratedHeader = false,
  bordered = false,
  defaultCollapsed = false,
  collapseOnHeaderClick = false,
  stickySummaryRow = true,
  autoGrow = false,
  maxVisibleRows,
  fitColumnsToContainer = false,
  manualWidthColumnIds,
  isDraggable = false,
  isReadonly,
  isRowReadonly,
  isRowInvalid,
  hideHeader = false,
  hideFooter = false,
  hideRowActionMenu = false,
  isSquare = false,
  embedded = false,
  isRowNumberColumnFixed = true,
  rowNumberColumnWidth,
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
  const [resizedColumnWidths, setResizedColumnWidths] = useState<Record<string, number>>({});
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
  const shouldShowActions = hasHeaderActions || hasExportActions || (canEditRows && (Boolean(onImport) || toolbarActions.length > 0));
  const entryCountLabel = formatEntryCountLabel(rows.length, emptyRowLabel);
  const hasInlineCollapse = integratedHeader || (inlineCollapsible && (collapsible || collapseOnHeaderClick));
  const hasSectionWrapper = !inlineCollapsible && !integratedHeader && (sectionNumber !== undefined || collapsible || collapseOnHeaderClick);
  const displayColumns = useMemo(
    () => columns.map((column) => ({ ...column, width: resizedColumnWidths[column.id] ?? column.width })),
    [columns, resizedColumnWidths],
  );

  const fixedWidthColumnIds = useMemo(
    () => [...(manualWidthColumnIds ?? []), ...Object.keys(resizedColumnWidths)],
    [manualWidthColumnIds, resizedColumnWidths],
  );

  const handleUpdateColumnWidth = useCallback(
    (columnId: string, width: number) => {
      const column = columns.find((item) => item.id === columnId);
      setResizedColumnWidths((currentWidths) => ({
        ...currentWidths,
        [columnId]: clampColumnWidth(width, column?.preserveWidth ? 70 : undefined),
      }));
      onUpdateColumnWidth?.(columnId, width);
    },
    [columns, onUpdateColumnWidth],
  );

  function isNearScrollBottom() {
    const scrollContainer = scrollContainerRef.current;

    if (!scrollContainer) {
      return false;
    }

    const bottomDistance = scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight;

    return bottomDistance <= 64;
  }

  function handleAddRows(count: number) {
    shouldScrollToBottomAfterAddRef.current = isNearScrollBottom();
    onAddRows(count);
  }

  function handleResetColumns() {
    setResizedColumnWidths({});
    onResetColumns?.();
  }

  function handleFitColumnWidth(columnId: string) {
    setResizedColumnWidths((currentWidths) => {
      const nextWidths = { ...currentWidths };
      delete nextWidths[columnId];
      return nextWidths;
    });
    onFitColumnWidth?.(columnId);
  }

  function renderActions(placement: "footer" | "header") {
    if (!shouldShowActions) {
      return undefined;
    }

    return (
      <ModuleDataEntryActionGroup
        addButtonLabel={addButtonLabel}
        hideAddButton={hideAddButton}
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
        onResetColumns={onResetColumns ? handleResetColumns : undefined}
        onToggleColumnRequired={onToggleColumnRequired}
        onToggleColumnVisibility={onToggleColumnVisibility}
        onUpdateColumnHeader={onUpdateColumnHeader}
        onUpdateColumnWidth={handleUpdateColumnWidth}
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

  const entryContent = (
    <>
      <ModuleDataEntryTable
        columns={displayColumns}
        emptyRowLabel={emptyRowLabel}
        getCellValue={getCellValue}
        canConfigureColumnsWhenReadonly={canConfigureColumnsWhenReadonly}
        stickySummaryRow={stickySummaryRow}
        autoGrow={autoGrow}
        maxVisibleRows={maxVisibleRows}
        fitColumnsToContainer={fitColumnsToContainer}
        manualWidthColumnIds={fixedWidthColumnIds}
        isDraggable={isDraggable}
        isReadonly={isReadonly}
        hideRowActionMenu={hideRowActionMenu}
        isRowReadonly={isRowReadonly}
        isRowInvalid={isRowInvalid}
        isRowNumberColumnFixed={isRowNumberColumnFixed || integratedHeader}
        rowNumberColumnWidth={rowNumberColumnWidth}
        rows={rows}
        scrollContainerRef={scrollContainerRef}
        summaryCells={summaryCells}
        summaryEndContent={summaryEndContent}
        summaryEndColumnId={summaryEndColumnId}
        summaryRowHeader={summaryRowHeader}
        onAddRows={hideAddButton ? undefined : handleAddRows}
        onAutoColumnWidth={onAutoColumnWidth}
        onClearCell={onClearCell}
        onSelectedRowChange={setSelectedRowId}
        onClearRow={onClearRow}
        onDuplicateRow={onDuplicateRow}
        onFitColumnWidth={onFitColumnWidth ? handleFitColumnWidth : undefined}
        onInsertRow={onInsertRow}
        onMoveColumn={onMoveColumn}
        onMoveRow={onMoveRow}
        disableClipboardShortcuts={disableClipboardShortcuts}
        onPasteCells={onPasteCells}
        onHideColumn={
          onRemoveColumn ? undefined : onToggleColumnVisibility ? (columnId) => onToggleColumnVisibility(columnId, false) : undefined
        }
        onRemoveColumn={onRemoveColumn}
        onRemoveRow={onRemoveRow}
        onUpdateColumnHeader={onUpdateColumnHeader}
        onUpdateColumnWidth={handleUpdateColumnWidth}
      />
      {!hideFooter && footerDetails ? (
        <ModuleDataEntryFooter details={footerDetails} />
      ) : null}
      {error ? <ModuleDataEntryError error={error} /> : null}
    </>
  );

  const content = (
    <section
      data-module-data-entry={bordered && !embedded ? "" : undefined}
      className={`module-data-entry-compact overflow-hidden ${embedded ? "min-w-0 border-0 bg-white shadow-none" : integratedHeader ? `min-w-0 rounded-lg ${bordered ? "border border-slate-200/90" : "border-0"} bg-white shadow-[0_2px_8px_rgba(33,39,56,0.05)]` : hasSectionWrapper ? "" : `${isSquare ? "rounded-none" : "rounded-lg"} ${bordered ? "border border-darknavy/10" : "border-0"} bg-white shadow-sm shadow-darknavy/5`}`}
    >
      {!hideHeader ? (
        <ModuleDataEntryHeader
          actions={!headerActionsPortalTarget && (headerActions || shouldShowActions) ? <>{headerActions}{renderActions("header")}</> : undefined}
          contentId={hasInlineCollapse ? contentId : undefined}
          description={description}
          entryCountLabel={entryCountLabel}
          isCollapsed={isCollapsed}
          onToggleCollapse={hasInlineCollapse ? () => setIsCollapsed((collapsed) => !collapsed) : undefined}
          sectionNumber={sectionNumber}
          collapseAtEnd={integratedHeader}
          showTitle={!hasSectionWrapper}
          title={title}
        />
      ) : null}
      {hasInlineCollapse ? (
        <div
          id={contentId}
          aria-hidden={isCollapsed}
          style={isCollapsed ? { height: 0, overflow: "hidden", padding: 0, visibility: "hidden" } : undefined}
        >
          {entryContent}
        </div>
      ) : entryContent}
    </section>
  );
  const portaledHeaderActions = headerActionsPortalTarget && (headerActions || shouldShowActions)
    ? createPortal(<>{headerActions}{renderActions("header")}</>, headerActionsPortalTarget)
    : null;

  if (hasSectionWrapper) {
    return (
      <>
        {portaledHeaderActions}
        <TransactionSection
          number={sectionNumber}
          title={title}
          flush
          collapsible
          defaultCollapsed={defaultCollapsed}
        >
          {content}
        </TransactionSection>
      </>
    );
  }

  return <>{portaledHeaderActions}{content}</>;
}
