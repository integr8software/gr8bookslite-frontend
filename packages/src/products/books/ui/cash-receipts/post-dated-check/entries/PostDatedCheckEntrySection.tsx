"use client";
import { useMemo } from "react";
import {
  PostDatedCheckEntryColumnLabels,
  PostDatedCheckEntryColumnOrder,
  PostDatedCheckEntryColumnWidths,
  PostDatedCheckEntryPreferencesStorageKey,
  PostDatedCheckRequiredEntryColumnIds,
  PostDatedCheckRowNumberColumnWidth,
} from "@gr8books/frontend/products/books/constants/cash-receipts/post-dated-check/PostDatedCheckConstants";
import { getPostDatedCheckTotal } from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckData";
import { ModuleDataEntry } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import type {
  PostDatedCheckDetail,
  PostDatedCheckEntryColumnId,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import { createPostDatedCheckLineColumns } from "./PostDatedCheckLineColumns";

export function PostDatedCheckEntrySection({
  rows,
  isReadonly,
  error,
  detailErrors,
  onCheckNumberBlur,
  onAddRows,
  onClearRow,
  onRemoveRow,
  onDuplicateRow,
  onInsertRow,
  onMoveRow,
  onUpdateRow,
}: {
  rows: PostDatedCheckDetail[];
  isReadonly: boolean;
  error?: string;
  detailErrors?: Record<string, Partial<Record<keyof PostDatedCheckDetail, string>>>;
  onCheckNumberBlur: (id: string, checkNumber: string) => void;
  onAddRows: (count: number) => void;
  onClearRow: (id: string) => void;
  onRemoveRow: (id: string) => void;
  onDuplicateRow: (id: string) => void;
  onInsertRow: (id: string, position: "above" | "below") => void;
  onMoveRow: (from: string, to: string) => void;
  onUpdateRow: (id: string, field: keyof PostDatedCheckDetail, value: string | number) => void;
}) {
  const preferences = useDataEntryTablePreferences<PostDatedCheckEntryColumnId>({
    storageKey: PostDatedCheckEntryPreferencesStorageKey,
    defaultColumnOrder: PostDatedCheckEntryColumnOrder,
    defaultVisibleColumnIds: PostDatedCheckEntryColumnOrder,
    defaultColumnWidths: PostDatedCheckEntryColumnWidths,
    defaultColumnLabels: PostDatedCheckEntryColumnLabels,
    protectedColumnIds: PostDatedCheckRequiredEntryColumnIds,
  });
  const { columnLabels, columnOrder, columnWidths, visibleColumnIds } = preferences;
  const columns = useMemo(() => {
    const allColumns = createPostDatedCheckLineColumns({ detailErrors, isReadonly, onCheckNumberBlur, onUpdateRow });
    return columnOrder.flatMap((columnId) => {
      const column = allColumns.find((item) => item.id === columnId);
      return column && visibleColumnIds.includes(columnId)
        ? [{ ...column, header: columnLabels[columnId] || column.header, width: columnWidths[columnId] }]
        : [];
    });
  }, [columnLabels, columnOrder, columnWidths, detailErrors, isReadonly, onCheckNumberBlur, onUpdateRow, visibleColumnIds]);
  const columnOptions = columnOrder.map((columnId) => ({
    id: columnId,
    isHideable: !PostDatedCheckRequiredEntryColumnIds.has(columnId),
    isVisible: visibleColumnIds.includes(columnId),
    label: columnLabels[columnId],
    width: columnWidths[columnId],
  }));
  const fitColumnWidth = (columnId: string) =>
    preferences.handleFitColumnWidth(columnId as PostDatedCheckEntryColumnId, rows, (row, id) =>
      id === "amount" ? formatAmount(row.amount) : row[id],
    );
  const total = getPostDatedCheckTotal(rows);
  return (
    <ModuleDataEntry
      addButtonLabel="Add Check"
      autoGrow
      bordered
      canConfigureColumnsWhenReadonly
      collapseOnHeaderClick
      collapsible
      columnOptions={columnOptions}
      columns={columns}
      emptyRowLabel="PDC row"
      error={error}
      fitColumnsToContainer
      integratedHeader
      isDraggable={false}
      isReadonly={isReadonly}
      rowNumberColumnWidth={PostDatedCheckRowNumberColumnWidth}
      rows={rows}
      sectionNumber={4}
      title="Post Dated Checks"
      summaryCells={{ amount: formatAmount(total) }}
      summaryRowHeader="Total"
      onAddRows={onAddRows}
      onAutoColumnWidth={fitColumnWidth}
      onClearRow={onClearRow}
      onDuplicateRow={onDuplicateRow}
      onFitColumnWidth={fitColumnWidth}
      onInsertRow={onInsertRow}
      onMoveColumn={(from, to) => preferences.handleMoveColumn(from as PostDatedCheckEntryColumnId, to as PostDatedCheckEntryColumnId)}
      onMoveRow={onMoveRow}
      onRemoveRow={onRemoveRow}
      onResetColumns={preferences.handleResetColumns}
      onToggleColumnVisibility={(columnId, isVisible) =>
        preferences.handleToggleColumnVisibility(columnId as PostDatedCheckEntryColumnId, isVisible)
      }
      onUpdateColumnHeader={(columnId, header) => preferences.handleUpdateColumnHeader(columnId as PostDatedCheckEntryColumnId, header)}
      onUpdateColumnWidth={(columnId, width) => preferences.handleUpdateColumnWidth(columnId as PostDatedCheckEntryColumnId, width)}
    />
  );
}
