"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AppMaxFileUploadSizeBytes } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ModuleImportDefaultPreviewPageSize, ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { ResponsibilityCenterImportFields, ResponsibilityCenterImportHeaders } from "@gr8books/frontend/products/books/constants/financial-setup/responsibility-centers/ResponsibilityCenterConstants";
import { useModuleImportPreviewColumns } from "@gr8books/frontend/shared/hooks/module/useModuleImportPreviewColumns";
import {
  createBlankResponsibilityCenterImportRow,
  isBlankResponsibilityCenterImportRow,
  normalizeResponsibilityCenterImportStatus,
  parseResponsibilityCenterImportCells,
  parseResponsibilityCenterImportText,
  readResponsibilityCenterImportFile,
  responsibilityCenterImportRowHasErrors,
} from "@gr8books/frontend/products/books/data/financial-setup/responsibility-centers/ResponsibilityCenterImportData";
import {
  toResponsibilityCenterImportFormValues,
  validateResponsibilityCenterImportRows,
} from "@gr8books/frontend/products/books/validations/financial-setup/responsibility-centers/ResponsibilityCenterImportValidation";
import type {
  ResponsibilityCenter,
  ResponsibilityCenterClassification,
  ResponsibilityCenterImportField,
  ResponsibilityCenterImportRow,
  ResponsibilityCenterTypeOption,
} from "@gr8books/frontend/products/books/types/financial-setup/responsibility-centers/ResponsibilityCenterTypes";
import type { ModuleImportMode, ModuleImportProgress } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { clampImportColumnWidth } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportResizableColumnHeader";
import { getModuleImportErrorPages, reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { recordResponsibilityCenterUpload } from "@gr8books/frontend/products/books/services/financial-setup/responsibility-centers/ResponsibilityCenterApi";

export function useResponsibilityCenterImportDialog({ centers, classifications, types, onClose, onImportCenter, onImported }: {
  centers: ResponsibilityCenter[];
  classifications: ResponsibilityCenterClassification[];
  types: ResponsibilityCenterTypeOption[];
  onClose: () => void;
  onImportCenter: (values: ReturnType<typeof toResponsibilityCenterImportFormValues>) => Promise<ResponsibilityCenter>;
  onImported: () => void;
}) {
  const [previewRows, setPreviewRows] = useState<ResponsibilityCenterImportRow[]>([]);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(() => new Set());
  const [pristineRowIds, setPristineRowIds] = useState<Set<string>>(() => new Set());
  const [previewPage, setPreviewPage] = useState(1);
  const [columnWidths, setColumnWidths] = useState(() => ResponsibilityCenterImportFields.map(() => 180));
  const [importMode, setImportMode] = useState<ModuleImportMode>("all-rows");
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [progress, setProgress] = useState<ModuleImportProgress | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [sourceNames, setSourceNames] = useState<string[]>([]);
  const previewColumns = useModuleImportPreviewColumns(
    ResponsibilityCenterImportFields.map((id, index) => ({ id, label: ResponsibilityCenterImportHeaders[index] })),
    ["name"],
  );
  const previewFields = previewColumns.columns.map((column) => column.id);
  const validatedRows = useMemo(() => validateResponsibilityCenterImportRows(previewRows, centers, classifications, types), [previewRows, centers, classifications, types]);
  const displayedRows = validatedRows.map((row) => pristineRowIds.has(row.id) ? { ...row, cellErrors: {}, rowErrors: [] } : row);
  const nonBlankRows = validatedRows.filter((row) => !isBlankResponsibilityCenterImportRow(row.values));
  const validRows = nonBlankRows.filter((row) => !responsibilityCenterImportRowHasErrors(row));
  const validSelectedRows = validRows.filter((row) => selectedRowIds.has(row.id));
  const invalidRows = displayedRows.filter((row) => responsibilityCenterImportRowHasErrors(row));
  const totalPages = Math.max(1, Math.ceil(displayedRows.length / ModuleImportDefaultPreviewPageSize));
  const errorPages = getModuleImportErrorPages(displayedRows, ModuleImportDefaultPreviewPageSize, responsibilityCenterImportRowHasErrors);
  const safePreviewPage = Math.min(previewPage, totalPages);
  const visibleRows = displayedRows.slice((safePreviewPage - 1) * ModuleImportDefaultPreviewPageSize, safePreviewPage * ModuleImportDefaultPreviewPageSize);
  const importTableWidth = ModuleImportFixedColumnsWidth + previewFields.reduce((total, field) => total + columnWidths[ResponsibilityCenterImportFields.indexOf(field)], 0);

  function resetImportState() {
    if (progress) return;
    setPreviewRows([]); setSelectedRowIds(new Set()); setPristineRowIds(new Set()); setPreviewPage(1);
    setImportError(null); setImportMode("all-rows"); setIsImportMenuOpen(false); setIsSelectionMenuOpen(false);
    setSourceNames([]);
  }

  function appendRows(rows: ResponsibilityCenterImportRow[]) {
    const seen = new Set(previewRows.map((row) => `${row.values.code.trim().toLowerCase()}|${row.values.name.trim().toLowerCase()}`));
    const unique = rows.filter((row) => {
      const identity = `${row.values.code.trim().toLowerCase()}|${row.values.name.trim().toLowerCase()}`;
      if (seen.has(identity)) return false;
      seen.add(identity); return true;
    });
    setPreviewRows([...previewRows, ...unique].map((row, index) => ({ ...row, rowNumber: index + 1 })));
    setPreviewPage(Math.max(1, Math.ceil((previewRows.length + unique.length) / ModuleImportDefaultPreviewPageSize)));
    setSelectedRowIds(new Set());
    setImportError(rows.length > unique.length ? `${rows.length - unique.length} duplicate rows skipped.` : null);
  }

  async function handleFileUpload(file?: File, originalFileName?: string) {
    if (!file || progress) return;
    if (!file.size || file.size > AppMaxFileUploadSizeBytes) { const message = "Choose a nonempty file within the upload size limit."; setImportError(message); throw new Error(message); }
    setIsParsing(true);
    try {
      const rows = parseResponsibilityCenterImportText(await readResponsibilityCenterImportFile(file), previewRows.length + 1);
      if (!rows.length) throw new Error("No responsibility centers were found in the file.");
      appendRows(rows);
      setSourceNames((names) => [...names, originalFileName ?? file.name]);
    } catch (error) { setImportError(error instanceof Error ? error.message : "Could not read the file."); throw error; }
    finally { setIsParsing(false); }
  }

  function pasteIntoPreviewGrid(text: string) {
    if (progress || !text.trim()) return;
    appendRows(parseResponsibilityCenterImportText(text, previewRows.length + 1));
    setSourceNames((names) => [...names, "Pasted data"]);
  }

  function updatePreviewCell(rowId: string, field: ResponsibilityCenterImportField, value: string) {
    setPreviewRows((rows) => rows.map((row) => row.id === rowId ? { ...row, values: { ...row.values, [field]: field === "status" ? normalizeResponsibilityCenterImportStatus(value) : value } } : row));
    setPristineRowIds((current) => { const next = new Set(current); next.delete(rowId); return next; });
    setImportError(null);
  }

  function pasteIntoPreviewCell(rowId: string, field: ResponsibilityCenterImportField, text: string) { pasteCells(rowId, field, text); }
  function pasteIntoPreviewColumn(field: ResponsibilityCenterImportField, text: string) { pasteCells(null, field, text); }

  function pasteCells(rowId: string | null, field: ResponsibilityCenterImportField, text: string) {
    if (progress || !text.trim()) return;
    const normalized = text.replace(/\r\n?/g, "\n");
    const cells = normalized.includes("\n") && !normalized.includes("\t")
      ? normalized.split("\n").map((value) => [value.trim()])
      : rowId === null && !normalized.includes("\t") ? [[normalized.trim()]] : parseResponsibilityCenterImportCells(text);
    if (normalized.endsWith("\n") && cells.length > 1 && cells.at(-1)?.every((value) => !value)) cells.pop();
    const startColumn = previewFields.indexOf(field);
    const startRow = rowId === null ? 0 : previewRows.findIndex((row) => row.id === rowId);
    if (startRow < 0) return;
    const touched = new Set(previewRows.slice(startRow, startRow + cells.length).map((row) => row.id));
    setPristineRowIds((current) => new Set([...current].filter((id) => !touched.has(id))));
    setPreviewRows((rows) => {
      const next = [...rows];
      cells.forEach((pastedRow, rowOffset) => {
        const index = startRow + rowOffset;
        const row = next[index] ?? createBlankResponsibilityCenterImportRow(index + 1);
        const values = { ...row.values };
        pastedRow.forEach((value, columnOffset) => {
          const target = previewFields[startColumn + columnOffset];
          if (target) values[target] = target === "status" ? normalizeResponsibilityCenterImportStatus(value) : value;
        });
        next[index] = { ...row, values };
      });
      return next;
    });
    setImportError(null);
  }

  function addBlankRow() {
    const row = createBlankResponsibilityCenterImportRow(previewRows.length + 1);
    setPreviewRows([...previewRows, row]);
    setPristineRowIds((current) => new Set(current).add(row.id));
    setPreviewPage(Math.ceil((previewRows.length + 1) / ModuleImportDefaultPreviewPageSize));
  }

  function removeSelectedRows() {
    setPreviewRows((rows) => rows.filter((row) => !selectedRowIds.has(row.id)).map((row, index) => ({ ...row, rowNumber: index + 1 })));
    setSelectedRowIds(new Set());
  }
  function toggleRowSelection(rowId: string, selected: boolean) {
    setSelectedRowIds((current) => { const next = new Set(current); if (selected) next.add(rowId); else next.delete(rowId); return next; });
  }
  function selectRows(scope: "all" | "page") {
    setSelectedRowIds((current) => new Set([...current, ...(scope === "all" ? displayedRows : visibleRows).map((row) => row.id)]));
    setIsSelectionMenuOpen(false);
  }
  function movePreviewRow(sourceRowId: string, targetRowId: string, position: "before" | "after") {
    setPreviewRows((rows) => reorderModuleImportRows(rows, sourceRowId, targetRowId, position).map((row, index) => ({ ...row, rowNumber: index + 1 })));
  }
  function updateColumnWidth(index: number, width: number) {
    setColumnWidths((current) => current.map((value, currentIndex) => currentIndex === index ? clampImportColumnWidth(width) : value));
  }

  async function handleImport(mode: ModuleImportMode) {
    const release = acquireModuleActionLock(`financial-maintenance:responsibility-center:import`);
    if (!release) return;
    const rows = mode === "selected-valid" ? validSelectedRows : mode === "all-valid" ? validRows : nonBlankRows;
    if (mode === "all-rows" && rows.some(responsibilityCenterImportRowHasErrors)) {
      setPristineRowIds(new Set()); setImportError("Fix or remove invalid rows before importing. No rows were imported."); release(); return;
    }
    if (!rows.length || progress || isParsing) { setImportError("Select at least one valid row to import."); release(); return; }
    const importedKeys = new Set(centers.filter((center) => center.status === "Active").flatMap((center) => [center.id, center.code.trim().toLowerCase(), center.name.trim().toLowerCase()]));
    for (const row of rows) {
      const parent = row.values.parent.trim().toLowerCase();
      if (parent && !importedKeys.has(parent)) {
        setImportError(`Parent center ${row.values.parent} must be included before ${row.values.name} in this import.`);
        release();
        return;
      }
      if (row.values.status === "Active") {
        if (row.values.code.trim()) importedKeys.add(row.values.code.trim().toLowerCase());
        importedKeys.add(row.values.name.trim().toLowerCase());
      }
    }
    setProgress({ imported: 0, total: rows.length }); setImportError(null);
    const savedIds = new Set<string>();
    const savedCenterIds: string[] = [];
    let failureReason: string | undefined;
    const currentCenters = [...centers];
    try {
      for (const row of rows) {
        const values = toResponsibilityCenterImportFormValues(row.values, classifications, types, currentCenters);
        const saved = await onImportCenter(values);
        currentCenters.push(saved); savedIds.add(row.id); savedCenterIds.push(saved.id);
        setProgress({ imported: savedIds.size, total: rows.length });
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : "Responsibility centers could not be imported.";
      failureReason = reason;
      setImportError(savedIds.size ? `${savedIds.size} centers imported. ${reason}` : reason);
    } finally {
      let historySaved = false;
      try {
        await recordResponsibilityCenterUpload({
          fileName: sourceNames.length ? [...new Set(sourceNames)].join(", ").slice(0, 255) : "Manual entry",
          mode, attemptedCount: rows.length, centerIds: savedCenterIds, failureReason,
        });
        historySaved = true;
      } catch (error) {
        const reason = error instanceof Error ? error.message : "Could not save upload history.";
        setImportError(`Upload history could not be saved: ${reason}`);
      }
      if (savedIds.size) {
        const remaining = previewRows.filter((row) => !savedIds.has(row.id));
        setPreviewRows(remaining.map((row, index) => ({ ...row, rowNumber: index + 1 })));
        setSelectedRowIds(new Set()); setPreviewPage(1);
        if (historySaved) toast.success(`${savedIds.size} responsibility ${savedIds.size === 1 ? "center" : "centers"} imported.`);
        if (historySaved && !remaining.length && savedIds.size === rows.length) onClose();
      }
      if (savedIds.size || historySaved) onImported();
      setProgress(null); release();
    }
  }

  return {
    addBlankRow, columnWidths, handleFileUpload, handleImport, importError, importMode, importTableWidth, previewColumns, previewFields,
    errorPages, invalidRows, isImportMenuOpen, isParsing, isSelectionMenuOpen, movePreviewRow, pasteIntoPreviewCell,
    pasteIntoPreviewColumn, pasteIntoPreviewGrid, previewRows, progress, removeSelectedRows, resetImportState,
    safePreviewPage, selectRows, selectedRowIds, setSelectedRowIds, setImportMode, setIsImportMenuOpen, setIsSelectionMenuOpen,
    setPreviewPage, toggleRowSelection, totalPages, updateColumnWidth, updatePreviewCell, validRows,
    validSelectedRows, validatedRows, visibleRows,
  };
}
