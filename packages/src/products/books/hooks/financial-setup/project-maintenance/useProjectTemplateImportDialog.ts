"use client";

import { useMemo, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  ProjectTemplateImportColumnWidths,
  ProjectTemplateImportColumns,
} from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectTemplateConstants";
import {
  ProjectTemplateInitialFormValues,
  normalizeProjectTemplateImportCell,
  parseProjectTemplateImportCsv,
} from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectTemplateData";
import { useModuleImportAudit } from "@gr8books/frontend/products/books/hooks/import-history/useModuleImportAudit";
import { useRefreshProjectTemplates } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectTemplates";
import { createProjectTemplate } from "@gr8books/frontend/products/books/services/financial-setup/project-maintenance/ProjectTemplateApi";
import type {
  ProjectTemplate,
  ProjectTemplateImportColumnId,
  ProjectTemplateImportMode,
  ProjectTemplateImportRow,
} from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";
import { validateProjectTemplateImportRows } from "@gr8books/frontend/products/books/validations/financial-setup/project-maintenance/ProjectTemplateValidation";
import {
  ModuleImportDefaultPreviewPageSize,
  ModuleImportFixedColumnsWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { useModuleImportPreviewColumns } from "@gr8books/frontend/shared/hooks/module/useModuleImportPreviewColumns";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";

const createRow = (): ProjectTemplateImportRow => ({ ...ProjectTemplateInitialFormValues, id: crypto.randomUUID() });

export function useProjectTemplateImportDialog(existing: ProjectTemplate[], onClose: () => void) {
  const audit = useModuleImportAudit("project-template");
  const refresh = useRefreshProjectTemplates();
  const [rows, setRows] = useState<ProjectTemplateImportRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ imported: number; total: number } | null>(null);
  const [page, setPage] = useState(1);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<ProjectTemplateImportMode>("all-rows");
  const [columnWidths, setColumnWidths] = useState(ProjectTemplateImportColumnWidths);
  const previewColumns = useModuleImportPreviewColumns(ProjectTemplateImportColumns, ["templateName"]);
  const busy = useRef(false);

  const errors = useMemo(() => validateProjectTemplateImportRows(rows, existing), [rows, existing]);
  const isValid = (index: number) => Object.keys(errors[index]).length === 0;
  const validCount = rows.filter((_, index) => isValid(index)).length;
  const selectedValidCount = rows.filter((row, index) => selectedRowIds.has(row.id) && isValid(index)).length;
  const totalPages = Math.max(1, Math.ceil(rows.length / ModuleImportDefaultPreviewPageSize));
  const currentPage = Math.min(page, totalPages);
  const firstRowIndex = (currentPage - 1) * ModuleImportDefaultPreviewPageSize;
  const visibleRows = rows
    .slice(firstRowIndex, firstRowIndex + ModuleImportDefaultPreviewPageSize)
    .map((row, index) => ({ row, rowNumber: firstRowIndex + index + 1, errors: errors[firstRowIndex + index] }));
  const dataWidth = previewColumns.columns.reduce((total, column) => total + columnWidths[column.id], 0);

  function reset() {
    if (busy.current) return;
    setRows([]);
    setError(null);
    setPage(1);
    setSelectedRowIds(new Set());
    setIsSelectionMenuOpen(false);
    setIsImportMenuOpen(false);
    setImportMode("all-rows");
  }

  async function loadMappedFile(file: File, originalFileName: string) {
    const parsed = parseProjectTemplateImportCsv(await file.text());
    if (!parsed.length) throw new Error("No project template rows were found.");
    setRows((current) => [...current, ...parsed.map((values) => ({ ...values, id: crypto.randomUUID() }))]);
    setError(null);
    audit.setFileName(originalFileName);
  }

  function updateCell(id: string, field: ProjectTemplateImportColumnId, value: string) {
    if (busy.current) return;
    setRows((current) => current.map((row) => (row.id === id ? { ...row, [field]: normalizeProjectTemplateImportCell(field, value) } : row)));
  }

  function pasteCells(id: string, field: ProjectTemplateImportColumnId, text: string) {
    if (busy.current) return;
    const pasted = parseClipboardRows(text);
    const startColumn = previewColumns.columns.findIndex((column) => column.id === field);
    setRows((current) => {
      const startRow = current.findIndex((row) => row.id === id);
      if (startRow < 0) return current;
      const next = [...current];
      pasted.forEach((cells, offset) => {
        const row = { ...(next[startRow + offset] ?? createRow()) };
        cells.forEach((value, cellOffset) => {
          const target = previewColumns.columns[startColumn + cellOffset]?.id;
          if (target) Object.assign(row, { [target]: normalizeProjectTemplateImportCell(target, value) });
        });
        next[startRow + offset] = row;
      });
      return next;
    });
  }

  function addRow() {
    if (busy.current) return;
    setRows((current) => [...current, createRow()]);
    setPage(Math.ceil((rows.length + 1) / ModuleImportDefaultPreviewPageSize));
  }

  function toggleSelected(id: string, checked: boolean) {
    setSelectedRowIds((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function selectRows(scope: "all" | "page" | "none") {
    const selected = scope === "all" ? rows : scope === "page" ? visibleRows.map(({ row }) => row) : [];
    setSelectedRowIds(new Set(selected.map((row) => row.id)));
    setIsSelectionMenuOpen(false);
  }

  function removeSelected() {
    if (busy.current) return;
    setRows((current) => current.filter((row) => !selectedRowIds.has(row.id)));
    setSelectedRowIds(new Set());
  }

  async function importTemplates(mode: ProjectTemplateImportMode) {
    if (busy.current) return;
    if (mode === "all-rows" && validCount !== rows.length) {
      setError("Correct the invalid rows or choose Import all valid rows. No rows were imported.");
      return;
    }
    const queue = rows.filter((row, index) => isValid(index) && (mode !== "selected-valid" || selectedRowIds.has(row.id)));
    if (!queue.length) return;

    busy.current = true;
    setError(null);
    setIsImportMenuOpen(false);
    setProgress({ imported: 0, total: queue.length });
    const imported = new Set<string>();
    let failureReason: string | undefined;
    try {
      for (const row of queue) {
        await createProjectTemplate(row);
        imported.add(row.id);
        setProgress({ imported: imported.size, total: queue.length });
      }
    } catch (cause) {
      failureReason = getApiErrorMessage(cause, "Could not save the next project template.");
      setError(`${imported.size} of ${queue.length} templates imported. ${failureReason} Remaining rows can be corrected and retried.`);
    }

    await audit.record({ mode, rows: queue, importedCount: imported.size, failureReason });
    const remaining = rows.filter((row) => !imported.has(row.id));
    setRows(remaining);
    setSelectedRowIds((current) => new Set([...current].filter((id) => !imported.has(id))));
    setProgress(null);
    busy.current = false;
    if (imported.size) {
      toast.success(`${imported.size} project ${imported.size === 1 ? "template" : "templates"} imported.`);
      void refresh();
    }
    if (!remaining.length) {
      reset();
      onClose();
    }
  }

  return {
    addRow,
    columnWidths,
    currentPage,
    dataWidth,
    error,
    importMode,
    importTemplates,
    isBusy: Boolean(progress),
    isImportMenuOpen,
    isSelectionMenuOpen,
    loadMappedFile,
    moveRow: (sourceId: string, targetId: string, position: "before" | "after") =>
      setRows((current) => reorderModuleImportRows(current, sourceId, targetId, position)),
    pasteCells,
    previewColumns,
    progress,
    removeSelected,
    reset,
    rows,
    selectRows,
    selectedRowIds,
    selectedValidCount,
    setColumnWidth: (id: ProjectTemplateImportColumnId, width: number) => setColumnWidths((current) => ({ ...current, [id]: width })),
    setImportMode: (mode: ProjectTemplateImportMode) => {
      setImportMode(mode);
      setIsImportMenuOpen(false);
    },
    setIsImportMenuOpen,
    setIsSelectionMenuOpen,
    setPage,
    tableWidth: ModuleImportFixedColumnsWidth + dataWidth,
    toggleSelected,
    totalPages,
    updateCell,
    validCount,
    visibleRows,
  };
}
