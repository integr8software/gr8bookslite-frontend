"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useModuleImportAudit } from "@gr8books/frontend/products/books/hooks/import-history/useModuleImportAudit";
import { useModuleImportPreviewColumns } from "@gr8books/frontend/shared/hooks/module/useModuleImportPreviewColumns";
import {
  TermImportDefaultColumnWidths,
  TermImportFieldOrder,
  TermImportColumnHeaders,
  TermImportSelectionColumnWidth,
} from "@gr8books/frontend/products/books/constants/financial-setup/payment-terms/PaymentTermsConstants";
import {
  ModuleImportDefaultBatchSize,
  ModuleImportDefaultPreviewPageSize,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import {
  createBlankImportRow,
  createExistingTermNameMap,
  getNextImportRowNumber,
  normalizeImportedCellValue,
  normalizeImportedDatemode,
  normalizeTermName,
  parseTermImportTabularRows,
  parseTermImportText,
  readTermImportFileText,
  removeDuplicateImportRows,
  renumberImportRows,
  rowHasErrors,
  validateImportFileSize,
  validateTermImportRows,
  waitForNextImportBatch,
} from "@gr8books/frontend/products/books/data/financial-setup/payment-terms/PaymentTermsData";
import type {
  ImportProgress,
  TermImportColumnId,
  TermImportColumnWidths,
  TermImportMode,
  TermImportPreviewRow,
  PaymentTermsImportDialogProps,
} from "@gr8books/frontend/products/books/types/financial-setup/payment-terms/PaymentTermsTypes";
import { getModuleImportErrorPages, reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function usePaymentTermsImportDialog({
  existingTerms,
  onClose,
  onImportTerms,
}: Pick<PaymentTermsImportDialogProps, "existingTerms" | "onClose" | "onImportTerms">) {
  const audit = useModuleImportAudit("terms-maintenance");
  const [importError, setImportError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [previewRows, setPreviewRows] = useState<TermImportPreviewRow[]>([]);
  const [previewPage, setPreviewPage] = useState(1);
  const [progress, setProgress] = useState<ImportProgress | null>(null);
  const [pristineManualRowIds, setPristineManualRowIds] = useState<Set<string>>(() => new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<TermImportMode>("all-rows");
  const [columnWidths, setColumnWidths] = useState<TermImportColumnWidths>(TermImportDefaultColumnWidths);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(() => new Set());
  const existingTermNames = useMemo(() => createExistingTermNameMap(existingTerms), [existingTerms]);
  const validatedRows = useMemo(() => validateTermImportRows(previewRows, existingTermNames), [existingTermNames, previewRows]);
  const displayedRows = useMemo(
    () =>
      validatedRows.map((row) => (pristineManualRowIds.has(row.id) ? { ...row, cellErrors: {}, cellWarnings: {}, rowErrors: [] } : row)),
    [pristineManualRowIds, validatedRows],
  );
  const invalidRows = displayedRows.filter((row) => rowHasErrors(row));
  const actualInvalidRows = validatedRows.filter((row) => rowHasErrors(row));
  const validRows = validatedRows.filter((row) => !rowHasErrors(row));
  const validSelectedRows = validRows.filter((row) => selectedRowIds.has(row.id));
  const importableRows = importMode === "selected-valid" ? validSelectedRows : importMode === "all-valid" ? validRows : validatedRows;
  const canImport = importableRows.length > 0 && !progress;
  const canImportAllRows = validatedRows.length > 0 && !progress;
  const canImportAllValid = validRows.length > 0 && !progress;
  const canImportSelectedValid = validSelectedRows.length > 0 && !progress;
  const totalPages = Math.max(1, Math.ceil(displayedRows.length / ModuleImportDefaultPreviewPageSize));
  const errorPages = getModuleImportErrorPages(displayedRows, ModuleImportDefaultPreviewPageSize, rowHasErrors);
  const safePreviewPage = Math.min(previewPage, totalPages);
  const visibleRows = displayedRows.slice((safePreviewPage - 1) * ModuleImportDefaultPreviewPageSize, safePreviewPage * ModuleImportDefaultPreviewPageSize);
  const previewColumns = useModuleImportPreviewColumns(TermImportColumnHeaders, [TermImportFieldOrder[0]]);
  const previewFields = previewColumns.columns.map((column) => column.id);
  const importTableWidth = TermImportSelectionColumnWidth + previewFields.reduce((total, field) => total + columnWidths[field], 0);

  function updateColumnWidth(field: TermImportColumnId, width: number) {
    setColumnWidths((current) => ({
      ...current,
      [field]: width,
    }));
  }

  function resetImportState() {
    if (progress) {
      return;
    }

    setImportError(null);
    setPreviewRows([]);
    setPreviewPage(1);
    setPristineManualRowIds(new Set());
    setSelectedRowIds(new Set());
    setImportMode("all-rows");
    setIsSelectionMenuOpen(false);
    setIsImportMenuOpen(false);
  }

  function previewImportText(text: string, append = false) {
    try {
      let skippedCount = 0;
      let nextRowCount = 0;

      if (append) {
        const parsedRows = parseTermImportText(text, getNextImportRowNumber(previewRows));
        const filteredRows = removeDuplicateImportRows(parsedRows, previewRows);
        const uniqueRows = filteredRows.rows;
        const nextRows = renumberImportRows([...previewRows, ...uniqueRows]);

        skippedCount = filteredRows.skippedCount;
        nextRowCount = nextRows.length;
        setPreviewRows(nextRows);
        setPristineManualRowIds((current) => {
          const next = new Set(current);

          uniqueRows.forEach((row) => next.delete(row.id));

          return next;
        });
        setSelectedRowIds(new Set());
        setPreviewPage(Math.max(1, Math.ceil(nextRows.length / ModuleImportDefaultPreviewPageSize)));
      } else {
        const parsedRows = parseTermImportText(text);
        const filteredRows = removeDuplicateImportRows(parsedRows, []);
        const uniqueRows = filteredRows.rows;

        skippedCount = filteredRows.skippedCount;
        const nextRows = renumberImportRows(uniqueRows);

        nextRowCount = nextRows.length;
        setPreviewRows(nextRows);
        setPristineManualRowIds(new Set());
        setPreviewPage(1);
        setSelectedRowIds(new Set());
      }

      setImportError(
        skippedCount > 0 && nextRowCount > 0 ? `${skippedCount} duplicate ${skippedCount === 1 ? "row was" : "rows were"} skipped.` : null,
      );
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported terms."));
    }
  }

  function addBlankRow() {
    const blankRow = createBlankImportRow(getNextImportRowNumber(previewRows));

    setPreviewRows([...previewRows, blankRow]);
    setPristineManualRowIds((current) => new Set(current).add(blankRow.id));
    setSelectedRowIds(new Set());
    setImportError(null);
  }

  function removeSelectedRows() {
    if (selectedRowIds.size === 0 || progress) {
      return;
    }

    const nextRows = renumberImportRows(previewRows.filter((row) => !selectedRowIds.has(row.id)));

    setImportError(null);
    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => {
      const next = new Set(current);

      selectedRowIds.forEach((rowId) => next.delete(rowId));

      return next;
    });
    setSelectedRowIds(new Set());
    setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(nextRows.length / ModuleImportDefaultPreviewPageSize))));
  }

  function movePreviewRow(sourceRowId: string, targetRowId: string, position: "before" | "after") {
    setPreviewRows((rows) => renumberImportRows(reorderModuleImportRows(rows, sourceRowId, targetRowId, position)));
  }

  function toggleRowSelection(rowId: string, isSelected: boolean) {
    setSelectedRowIds((current) => {
      const nextSelected = new Set(current);

      if (isSelected) {
        nextSelected.add(rowId);
      } else {
        nextSelected.delete(rowId);
      }

      return nextSelected;
    });
  }

  function selectRows(scope: "page" | "all") {
    const rowIds = (scope === "all" ? validatedRows : visibleRows).map((row) => row.id);

    setSelectedRowIds((current) => {
      const nextSelected = new Set(current);

      rowIds.forEach((rowId) => nextSelected.add(rowId));

      return nextSelected;
    });
    setIsSelectionMenuOpen(false);
  }

  function clearRowSelection() {
    setSelectedRowIds(new Set());
    setIsSelectionMenuOpen(false);
  }

  function updatePreviewCell(rowId: string, field: TermImportColumnId, value: string) {
    setPristineManualRowIds((current) => {
      if (!current.has(rowId)) {
        return current;
      }

      const next = new Set(current);

      next.delete(rowId);
      return next;
    });

    if (field === "period" && value.trim() && Number(value) < 0) {
      return;
    }

    if (field === "name") {
      const normalizedName = normalizeTermName(value);
      const hasDuplicateName =
        Boolean(normalizedName) && previewRows.some((row) => row.id !== rowId && normalizeTermName(row.term.name) === normalizedName);

      if (hasDuplicateName) {
        setImportError("Duplicate names are not accepted.");
        return;
      }
    }

    setPreviewRows((rows) =>
      rows.map((row) =>
        row.id === rowId
          ? {
              ...row,
              term: {
                ...row.term,
                [field]: normalizeImportedCellValue(field, value),
              },
            }
          : row,
      ),
    );
    setImportError(null);
  }

  async function handleFileUpload(file: File | undefined, originalFileName?: string) {
    if (!file || progress) {
      return;
    }

    const sizeError = validateImportFileSize(file);

    if (sizeError) {
      setImportError(sizeError);
      throw new Error(sizeError);
    }

    setIsParsing(true);

    try {
      const text = await readTermImportFileText(file);
      if (!parseTermImportText(text).length) throw new Error("No payment term rows were found.");

      previewImportText(text, true);
      audit.setFileName(originalFileName ?? file.name);
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported terms."));
      throw error;
    } finally {
      setIsParsing(false);
    }
  }

  function pasteIntoPreviewCell(rowId: string, field: TermImportColumnId, text: string) {
    const pastedRows = parseTermImportTabularRows(text).filter((row) => row.some((cell) => cell.trim() !== ""));

    if (pastedRows.length === 0) {
      return;
    }

    setPristineManualRowIds((current) => {
      if (!current.has(rowId)) {
        return current;
      }

      const next = new Set(current);

      next.delete(rowId);
      return next;
    });

    const startColumnIndex = previewFields.indexOf(field);
    const isSingleCellPaste = pastedRows.length === 1 && pastedRows[0]?.length === 1;

    if (isSingleCellPaste) {
      updatePreviewCell(rowId, field, pastedRows[0]?.[0] ?? "");
      return;
    }

    setImportError(null);
    setPreviewRows((rows) => {
      const startRowIndex = rows.findIndex((row) => row.id === rowId);

      if (startRowIndex < 0) {
        return rows;
      }

      const nextRows = [...rows];
      const seenNames = new Set(rows.map((row) => normalizeTermName(row.term.name)).filter(Boolean));
      let skippedCount = 0;

      pastedRows.forEach((pastedRow, pastedRowIndex) => {
        const targetIndex = startRowIndex + pastedRowIndex;
        const targetRow = nextRows[targetIndex] ?? createBlankImportRow(getNextImportRowNumber(nextRows));

        const nextTerm = { ...targetRow.term };

        pastedRow.forEach((cellValue, cellIndex) => {
          const targetField = previewFields[startColumnIndex + cellIndex];

          if (!targetField) {
            return;
          }

          nextTerm[targetField] = normalizeImportedCellValue(targetField, cellValue) as never;
        });

        const normalizedName = normalizeTermName(nextTerm.name);
        const originalName = normalizeTermName(targetRow.term.name);
        const isExistingTargetRow = targetIndex < rows.length;

        if (normalizedName && seenNames.has(normalizedName) && (!isExistingTargetRow || normalizedName !== originalName)) {
          skippedCount += 1;
          return;
        }

        if (originalName) {
          seenNames.delete(originalName);
        }
        if (normalizedName) {
          seenNames.add(normalizedName);
        }

        nextRows[targetIndex] = {
          ...targetRow,
          term: nextTerm,
        };
      });

      if (skippedCount > 0) {
        setImportError(`${skippedCount} duplicate ${skippedCount === 1 ? "row was" : "rows were"} skipped.`);
      }

      return nextRows;
    });
  }

  function pasteIntoPreviewGrid(text: string) {
    if (!text.trim() || progress) {
      return;
    }

    previewImportText(text, true);
  }

  function setImportSelection(mode: TermImportMode) {
    setImportMode(mode);
    setIsImportMenuOpen(false);
  }

  async function handleImport(mode = importMode) {
    const releaseLock = acquireModuleActionLock(`financial-setup:payment-terms:import:${mode}`);
    if (!releaseLock) return;

    const rowsToImport = mode === "selected-valid" ? validSelectedRows : mode === "all-valid" ? validRows : validatedRows;

    if (mode === "selected-valid" && selectedRowIds.size === 0) {
      setImportError("Select at least one valid row to import.");
      releaseLock();
      return;
    }

    if (mode === "all-rows" && actualInvalidRows.length > 0) {
      setPristineManualRowIds(new Set());
      setImportError(
        `Fix or remove ${actualInvalidRows.length} incorrect ${actualInvalidRows.length === 1 ? "row" : "rows"} before importing. No rows were imported.`,
      );
      releaseLock();
      return;
    }

    if (mode === "selected-valid" && rowsToImport.length === 0) {
      setImportError("Selected rows have errors. Fix them or choose valid rows.");
      releaseLock();
      return;
    }

    if (!canImport) {
      releaseLock();
      return;
    }

    const importedRowIds = new Set(rowsToImport.map((row) => row.id));
    const termsToImport = rowsToImport.map((row, index) => ({
      ...row.term,
      id: `term-import-${Date.now()}-${index}`,
    }));

    setProgress({ imported: 0, total: termsToImport.length });
    let importedCount = 0;

    for (let index = 0; index < termsToImport.length; index += ModuleImportDefaultBatchSize) {
      const batch = termsToImport.slice(index, index + ModuleImportDefaultBatchSize);

      try {
        await onImportTerms(batch);
        importedCount += batch.length;
      } catch (error) {
        await audit.record({ mode, rows: rowsToImport, importedCount, failureReason: error instanceof Error ? error.message : "Import failed." });
        setProgress(null);
        releaseLock();
        return;
      }
      setProgress({
        imported: Math.min(index + batch.length, termsToImport.length),
        total: termsToImport.length,
      });
      await waitForNextImportBatch();
    }

    await audit.record({ mode, rows: rowsToImport, importedCount });
    releaseLock();
    setProgress(null);
    toast.success(`${termsToImport.length} term ${termsToImport.length === 1 ? "definition" : "definitions"} imported.`);
    const nextRows = renumberImportRows(previewRows.filter((row) => !importedRowIds.has(row.id)));

    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => {
      const nextSelected = new Set(current);

      importedRowIds.forEach((rowId) => nextSelected.delete(rowId));

      return nextSelected;
    });
    setSelectedRowIds((current) => {
      const nextSelected = new Set(current);

      importedRowIds.forEach((rowId) => nextSelected.delete(rowId));

      return nextSelected;
    });
    setImportMode("all-rows");
    setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(nextRows.length / ModuleImportDefaultPreviewPageSize))));
    setImportError(null);

    if (nextRows.length === 0) {
      resetImportState();
      onClose();
    }
  }

  return {
    addBlankRow,
    canImport,
    canImportAllRows,
    canImportAllValid,
    canImportSelectedValid,
    clearRowSelection,
    columnWidths,
    handleFileUpload,
    handleImport,
    importError,
    importMode,
    importTableWidth,
    previewColumns,
    previewFields,
    invalidRows,
    errorPages,
    isImportMenuOpen,
    isParsing,
    isSelectionMenuOpen,
    movePreviewRow,
    pasteIntoPreviewCell,
    pasteIntoPreviewGrid,
    progress,
    removeSelectedRows,
    resetImportState,
    safePreviewPage,
    selectRows,
    selectedRowIds,
    setImportSelection,
    setIsImportMenuOpen,
    setIsSelectionMenuOpen,
    setPreviewPage,
    toggleRowSelection,
    totalPages,
    updateColumnWidth,
    updatePreviewCell,
    validRows,
    validSelectedRows,
    validatedRows,
    visibleRows,
  };
}
