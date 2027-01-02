"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useModuleImportAudit } from "@gr8books/frontend/products/books/hooks/import-history/useModuleImportAudit";
import { useFundImportLookups } from "@gr8books/frontend/products/books/hooks/financial-setup/funds/useFundImportLookups";
import { useModuleImportPreviewColumns } from "@gr8books/frontend/shared/hooks/module/useModuleImportPreviewColumns";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import {
  FundsImportBatchSize,
  FundsImportColumnHeaders,
  FundsImportDefaultColumnWidths,
  FundsImportPreviewPageSize,
} from "@gr8books/frontend/products/books/constants/financial-setup/funds/FundsImportConstants";
import {
  createBlankFundsImportRow,
  normalizeImportedFundsCellValue,
  parseFundsImportText,
  renumberFundsImportRows,
  updateFundsImportCell,
  validateFundsImportFileSize,
} from "@gr8books/frontend/products/books/data/financial-setup/funds/FundsImportData";
import {
  fundsImportRowHasErrors,
  validateFundsImportRows,
} from "@gr8books/frontend/products/books/validations/financial-setup/funds/FundsImportValidation";
import type {
  FundsImportColumnId,
  FundsImportDialogProps,
  FundsImportMode,
  FundsImportPreviewRow,
  FundsImportProgress,
} from "@gr8books/frontend/products/books/types/financial-setup/funds/FundsImportTypes";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import { getModuleImportErrorPages, reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useFundsImportDialog({
  isOpen,
  onClose,
  onImportRow,
  onImported,
}: FundsImportDialogProps) {
  const { lookups, existingFunds, defaults, isLoading, isError } = useFundImportLookups(isOpen);
  const audit = useModuleImportAudit("funds");
  const [previewRows, setPreviewRows] = useState<FundsImportPreviewRow[]>([]);
  const [previewPage, setPreviewPage] = useState(1);
  const [progress, setProgress] = useState<FundsImportProgress | null>(null);
  const [failedRows, setFailedRows] = useState<Record<string, string>>({});
  const [importError, setImportError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [pristineManualRowIds, setPristineManualRowIds] = useState<Set<string>>(new Set());
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<FundsImportMode>("all-rows");
  const [columnWidths, setColumnWidths] = useState(FundsImportDefaultColumnWidths);
  const previewColumns = useModuleImportPreviewColumns(FundsImportColumnHeaders, ["fundName"]);
  const previewFields = previewColumns.columns.map(({ id }) => id);
  const validatedRows = useMemo(
    () => validateFundsImportRows(previewRows, existingFunds, lookups, defaults, !isLoading && !isError)
      .map((row) => failedRows[row.id] ? { ...row, rowErrors: [...row.rowErrors, failedRows[row.id]] } : row),
    [previewRows, existingFunds, lookups, defaults, isLoading, isError, failedRows],
  );
  const displayedRows = validatedRows.map((row) => (pristineManualRowIds.has(row.id) ? { ...row, cellErrors: {}, rowErrors: [] } : row));
  const invalidRows = displayedRows.filter(fundsImportRowHasErrors);
  const actualInvalidRows = validatedRows.filter(fundsImportRowHasErrors);
  const validRows = validatedRows.filter((row) => !fundsImportRowHasErrors(row) && row.formValues);
  const validSelectedRows = validRows.filter((row) => selectedRowIds.has(row.id));
  const totalPages = Math.max(1, Math.ceil(displayedRows.length / FundsImportPreviewPageSize));
  const safePreviewPage = Math.min(previewPage, totalPages);
  const visibleRows = displayedRows.slice(
    (safePreviewPage - 1) * FundsImportPreviewPageSize,
    safePreviewPage * FundsImportPreviewPageSize,
  );
  const errorPages = getModuleImportErrorPages(displayedRows, FundsImportPreviewPageSize, fundsImportRowHasErrors);
  const isBusy = Boolean(progress) || isParsing || isLoading;

  function resetImportState() {
    if (progress) return;
    setPreviewRows([]);
    setFailedRows({});
    setPreviewPage(1);
    setImportError(null);
    setSelectedRowIds(new Set());
    setPristineManualRowIds(new Set());
    setImportMode("all-rows");
    setIsImportMenuOpen(false);
    setIsSelectionMenuOpen(false);
  }

  function appendRows(rows: FundsImportPreviewRow[]) {
    const next = renumberFundsImportRows([...previewRows, ...rows]);
    setPreviewRows(next);
    setSelectedRowIds(new Set());
    setPreviewPage(Math.max(1, Math.ceil(next.length / FundsImportPreviewPageSize)));
    setImportError(null);
  }

  async function handleFileUpload(file: File | undefined, originalFileName?: string) {
    if (!file || progress) return;
    const sizeError = validateFundsImportFileSize(file);
    if (sizeError) throw new Error(sizeError);
    setIsParsing(true);
    try {
      const rows = parseFundsImportText(await file.text(), previewRows.length + 1);
      if (!rows.length) throw new Error("No fund rows were found.");
      appendRows(rows);
      audit.setFileName(originalFileName ?? file.name);
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported funds."));
      throw error;
    } finally {
      setIsParsing(false);
    }
  }

  function addBlankRow() {
    if (isBusy) return;
    const row = createBlankFundsImportRow(previewRows.length + 1);
    appendRows([row]);
    setPristineManualRowIds((current) => new Set(current).add(row.id));
  }

  function markEdited(ids: string[]) {
    setFailedRows((current) => Object.fromEntries(Object.entries(current).filter(([id]) => !ids.includes(id))));
    setPristineManualRowIds((current) => new Set([...current].filter((id) => !ids.includes(id))));
    setImportError(null);
  }

  function updatePreviewCell(rowId: string, field: FundsImportColumnId, value: string) {
    if (progress) return;
    setPreviewRows((rows) =>
      rows.map((row) => (row.id === rowId ? updateFundsImportCell(row, field, value) : row)),
    );
    markEdited([rowId]);
  }

  function pasteIntoPreviewCell(rowId: string, field: FundsImportColumnId, text: string) {
    if (progress) return;
    const pasted = parseClipboardRows(text);
    if (!pasted.length) return;
    if (pasted.length === 1 && pasted[0].length === 1) {
      updatePreviewCell(rowId, field, pasted[0][0]);
      return;
    }
    const startRow = previewRows.findIndex((row) => row.id === rowId);
    const startColumn = previewFields.indexOf(field);
    if (startRow < 0 || startColumn < 0) return;
    const next = [...previewRows];
    const touched: string[] = [];
    pasted.forEach((cells, offset) => {
      const index = startRow + offset;
      const row = next[index] ?? createBlankFundsImportRow(index + 1);
      const values = { ...row.values };
      cells.forEach((cell, columnOffset) => {
        const target = previewFields[startColumn + columnOffset];
        if (target) {
          values[target] = normalizeImportedFundsCellValue(target, cell);
        }
      });
      next[index] = { ...row, values, formValues: undefined };
      touched.push(row.id);
    });
    setPreviewRows(renumberFundsImportRows(next));
    markEdited(touched);
  }

  function toggleRowSelection(id: string, checked: boolean) {
    setSelectedRowIds((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function selectRows(scope: "all" | "page") {
    const rows = scope === "all" ? validatedRows : visibleRows;
    setSelectedRowIds((current) => new Set([...current, ...rows.map(({ id }) => id)]));
    setIsSelectionMenuOpen(false);
  }

  function removeSelectedRows() {
    if (progress) return;
    const next = renumberFundsImportRows(previewRows.filter((row) => !selectedRowIds.has(row.id)));
    setPreviewRows(next);
    setSelectedRowIds(new Set());
    markEdited([...selectedRowIds]);
    setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(next.length / FundsImportPreviewPageSize))));
  }

  function movePreviewRow(source: string, target: string, position: "before" | "after") {
    if (!progress) setPreviewRows((rows) => renumberFundsImportRows(reorderModuleImportRows(rows, source, target, position)));
  }

  async function handleImport(mode = importMode) {
    if (isBusy) return;
    const release = acquireModuleActionLock("financial-setup:funds:import");
    if (!release) return;
    const rows = mode === "selected-valid" ? validSelectedRows : mode === "all-valid" ? validRows : validatedRows;
    if (mode === "all-rows" && actualInvalidRows.length) {
      setPristineManualRowIds(new Set());
      setImportError(`Fix or remove ${actualInvalidRows.length} invalid rows before importing.`);
      release();
      return;
    }
    if (!rows.length) {
      setImportError("Select at least one valid row to import.");
      release();
      return;
    }
    const imported = new Set<string>();
    let failureReason: string | undefined;
    setProgress({ imported: 0, total: rows.length });
    setImportError(null);
    try {
      for (let index = 0; index < rows.length; index += FundsImportBatchSize) {
        for (const row of rows.slice(index, index + FundsImportBatchSize)) {
          if (!row.formValues) throw new Error("A fund row is invalid.");
          await onImportRow(row.formValues);
          imported.add(row.id);
          setProgress({ imported: imported.size, total: rows.length });
        }
        if (index + FundsImportBatchSize < rows.length) await new Promise<void>((resolve) => setTimeout(resolve, 75));
      }
    } catch (error) {
      failureReason = getApiErrorMessage(error, "Funds could not be imported.");
      const failedRow = rows[imported.size];
      setFailedRows((current) => ({ ...current, [failedRow.id]: failureReason! }));
      setPristineManualRowIds(new Set());
      setImportError(`${imported.size} of ${rows.length} imported. Row ${failedRow.rowNumber} (${failedRow.values.fundName}): ${failureReason}`);
    } finally {
      const remaining = renumberFundsImportRows(previewRows.filter(({ id }) => !imported.has(id)));
      if (imported.size) {
        setPreviewRows(remaining);
        setSelectedRowIds(new Set());
        setPreviewPage(Math.max(1, Math.ceil((remaining.findIndex((row) => row.id === rows[imported.size]?.id) + 1) / FundsImportPreviewPageSize)));
        setImportMode("all-rows");
      }
      await onImported().catch(() => toast.error("Imported records could not be refreshed."));
      await audit.record({ mode, rows, importedCount: imported.size, failureReason });
      setProgress(null);
      release();
      if (!failureReason) {
        toast.success(`${imported.size} funds imported.`);
        if (!remaining.length) onClose();
      }
    }
  }

  return {
    templateLoading: isLoading,
    lookups,
    accountOptionsError: isError ? "Could not load fund validation references. Refresh and try again." : null,
    addBlankRow,
    canImportAllRows: validatedRows.length > 0 && !isBusy,
    canImportAllValid: validRows.length > 0 && !isBusy,
    canImportSelectedValid: validSelectedRows.length > 0 && !isBusy,
    clearRowSelection: () => {
      setSelectedRowIds(new Set());
      setIsSelectionMenuOpen(false);
    },
    columnWidths,
    errorPages,
    handleFileUpload,
    handleImport,
    importError,
    importMode,
    importTableWidth: ModuleImportFixedColumnsWidth + previewFields.reduce((total, field) => total + columnWidths[field], 0),
    previewColumns,
    previewFields,
    invalidRows,
    isImportMenuOpen,
    isParsing,
    isSelectionMenuOpen,
    movePreviewRow,
    pasteIntoPreviewCell,
    progress,
    removeSelectedRows,
    resetImportState,
    safePreviewPage,
    selectRows,
    selectedRowIds,
    setImportSelection: (mode: FundsImportMode) => {
      setImportMode(mode);
      setIsImportMenuOpen(false);
    },
    setIsImportMenuOpen,
    setIsSelectionMenuOpen,
    setPreviewPage,
    toggleRowSelection,
    totalPages,
    updateColumnWidth: (field: FundsImportColumnId, width: number) =>
      setColumnWidths((current) => ({ ...current, [field]: width })),
    updatePreviewCell,
    validRows,
    validSelectedRows,
    validatedRows,
    visibleRows,
  };
}
