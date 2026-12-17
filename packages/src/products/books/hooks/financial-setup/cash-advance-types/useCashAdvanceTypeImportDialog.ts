"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  CashAdvanceTypeCashDisbursementMethodName,
  CashAdvanceTypeImportDefaultColumnWidths,
  CashAdvanceTypeImportFieldOrder,
} from "@gr8books/frontend/products/books/constants/financial-setup/cash-advance-types/CashAdvanceTypeConstants";
import {
  createBlankCashAdvanceTypeImportRow,
  getNextCashAdvanceTypeImportRowNumber,
  normalizeCashAdvanceTypeImportCellValue,
  normalizeCashAdvanceTypeImportName,
  parseCashAdvanceTypeImportTabularRows,
  parseCashAdvanceTypeImportText,
  readCashAdvanceTypeImportFileText,
  removeDuplicateCashAdvanceTypeImportRows,
  renumberCashAdvanceTypeImportRows,
  validateCashAdvanceTypeImportFileSize,
  waitForNextCashAdvanceTypeImportBatch,
} from "@gr8books/frontend/products/books/data/financial-setup/cash-advance-types/CashAdvanceTypeImportData";
import type {
  CashAdvanceTypeImport,
  CashAdvanceTypeImportColumnId,
  CashAdvanceTypeImportColumnWidths,
  CashAdvanceTypeImportLookups,
  CashAdvanceTypeImportMode,
  CashAdvanceTypeImportPreviewRow,
  CashAdvanceTypeImportProgress,
  CashAdvanceTypeImportValues,
} from "@gr8books/frontend/products/books/types/financial-setup/cash-advance-types/CashAdvanceTypeTypes";
import {
  cashAdvanceTypeImportRowHasErrors,
  validateCashAdvanceTypeImportRows,
} from "@gr8books/frontend/products/books/validations/financial-setup/cash-advance-types/CashAdvanceTypeImportValidation";
import {
  ModuleImportDefaultBatchSize,
  ModuleImportDefaultPreviewPageSize,
  ModuleImportFixedColumnsWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

const PageSize = ModuleImportDefaultPreviewPageSize;

export function useCashAdvanceTypeImportDialog({
  lookups,
  onImport,
  onClose,
}: {
  lookups: CashAdvanceTypeImportLookups;
  onImport: (rows: CashAdvanceTypeImport[]) => Promise<void>;
  onClose: () => void;
}) {
  const [importError, setImportError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [previewRows, setPreviewRows] = useState<CashAdvanceTypeImportPreviewRow[]>([]);
  const [previewPage, setPreviewPage] = useState(1);
  const [progress, setProgress] = useState<CashAdvanceTypeImportProgress | null>(null);
  const [pristineManualRowIds, setPristineManualRowIds] = useState<Set<string>>(() => new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<CashAdvanceTypeImportMode>("all-rows");
  const [columnWidths, setColumnWidths] = useState<CashAdvanceTypeImportColumnWidths>(CashAdvanceTypeImportDefaultColumnWidths);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(() => new Set());

  const validatedRows = useMemo(() => validateCashAdvanceTypeImportRows(previewRows, lookups), [lookups, previewRows]);
  // Untouched blank rows added with "Add Row" stay visually clean until edited.
  const displayedRows = useMemo(
    () =>
      validatedRows.map((row) => (pristineManualRowIds.has(row.id) ? { ...row, cellErrors: {}, cellWarnings: {}, rowErrors: [] } : row)),
    [pristineManualRowIds, validatedRows],
  );
  const invalidRows = displayedRows.filter(cashAdvanceTypeImportRowHasErrors);
  const actualInvalidRows = validatedRows.filter(cashAdvanceTypeImportRowHasErrors);
  const validRows = validatedRows.filter((row) => !cashAdvanceTypeImportRowHasErrors(row) && row.value);
  const validSelectedRows = validRows.filter((row) => selectedRowIds.has(row.id));
  const importableRows = importMode === "selected-valid" ? validSelectedRows : importMode === "all-valid" ? validRows : validatedRows;
  const canImport = importableRows.length > 0 && !progress;
  const canImportAllRows = validatedRows.length > 0 && !progress;
  const canImportAllValid = validRows.length > 0 && !progress;
  const canImportSelectedValid = validSelectedRows.length > 0 && !progress;
  const totalPages = Math.max(1, Math.ceil(displayedRows.length / PageSize));
  const safePreviewPage = Math.min(previewPage, totalPages);
  const visibleRows = displayedRows.slice((safePreviewPage - 1) * PageSize, safePreviewPage * PageSize);
  const importTableWidth = ModuleImportFixedColumnsWidth + CashAdvanceTypeImportFieldOrder.reduce((total, field) => total + columnWidths[field], 0);

  function withSelectionDefaults(values: CashAdvanceTypeImportValues): CashAdvanceTypeImportValues {
    return {
      ...values,
      liquidationTerm: values.liquidationTerm || [...lookups.terms].sort((first, second) => first.name.localeCompare(second.name, undefined, { numeric: true, sensitivity: "base" }))[0]?.name || "",
      dueDateBasis: values.dueDateBasis || "CASH_RELEASE",
      defaultPaymentMethod: values.defaultPaymentMethod || CashAdvanceTypeCashDisbursementMethodName,
      status: values.status || "ACTIVE",
    };
  }

  function markTouched(rowId: string) {
    setPristineManualRowIds((current) => {
      if (!current.has(rowId)) return current;
      const next = new Set(current);
      next.delete(rowId);
      return next;
    });
  }

  function updateColumnWidth(field: CashAdvanceTypeImportColumnId, width: number) {
    setColumnWidths((current) => ({ ...current, [field]: width }));
  }

  function resetImportState() {
    if (progress) return;
    setImportError(null);
    setPreviewRows([]);
    setPreviewPage(1);
    setPristineManualRowIds(new Set());
    setSelectedRowIds(new Set());
    setImportMode("all-rows");
    setIsSelectionMenuOpen(false);
    setIsImportMenuOpen(false);
  }

  function appendImportText(text: string) {
    try {
      const parsedRows = parseCashAdvanceTypeImportText(text, getNextCashAdvanceTypeImportRowNumber(previewRows))
        .map((row) => ({ ...row, values: withSelectionDefaults(row.values) }));
      const { rows: uniqueRows, skippedCount } = removeDuplicateCashAdvanceTypeImportRows(parsedRows, previewRows);
      const nextRows = renumberCashAdvanceTypeImportRows([...previewRows, ...uniqueRows]);

      setPreviewRows(nextRows);
      setPristineManualRowIds((current) => {
        const next = new Set(current);
        uniqueRows.forEach((row) => next.delete(row.id));
        return next;
      });
      setSelectedRowIds(new Set());
      setPreviewPage(Math.max(1, Math.ceil(nextRows.length / PageSize)));
      setImportError(
        skippedCount > 0 && nextRows.length > 0 ? `${skippedCount} duplicate ${skippedCount === 1 ? "row was" : "rows were"} skipped.` : null,
      );
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported Cash Advance Types."));
    }
  }

  function addBlankRow() {
    const blank = createBlankCashAdvanceTypeImportRow(getNextCashAdvanceTypeImportRowNumber(previewRows));
    const blankRow = { ...blank, values: withSelectionDefaults(blank.values) };
    const nextRows = [...previewRows, blankRow];

    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => new Set(current).add(blankRow.id));
    setSelectedRowIds(new Set());
    setPreviewPage(Math.max(1, Math.ceil(nextRows.length / PageSize)));
    setImportError(null);
  }

  function removeSelectedRows() {
    if (selectedRowIds.size === 0 || progress) return;
    const nextRows = renumberCashAdvanceTypeImportRows(previewRows.filter((row) => !selectedRowIds.has(row.id)));

    setImportError(null);
    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => {
      const next = new Set(current);
      selectedRowIds.forEach((rowId) => next.delete(rowId));
      return next;
    });
    setSelectedRowIds(new Set());
    setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(nextRows.length / PageSize))));
  }

  function movePreviewRow(sourceRowId: string, targetRowId: string, position: "before" | "after") {
    setPreviewRows((rows) => renumberCashAdvanceTypeImportRows(reorderModuleImportRows(rows, sourceRowId, targetRowId, position)));
  }

  function toggleRowSelection(rowId: string, isSelected: boolean) {
    setSelectedRowIds((current) => {
      const next = new Set(current);
      if (isSelected) next.add(rowId);
      else next.delete(rowId);
      return next;
    });
  }

  function selectRows(scope: "page" | "all") {
    const rowIds = (scope === "all" ? validatedRows : visibleRows).map((row) => row.id);
    setSelectedRowIds((current) => {
      const next = new Set(current);
      rowIds.forEach((rowId) => next.add(rowId));
      return next;
    });
    setIsSelectionMenuOpen(false);
  }

  function clearRowSelection() {
    setSelectedRowIds(new Set());
    setIsSelectionMenuOpen(false);
  }

  function updatePreviewCell(rowId: string, field: CashAdvanceTypeImportColumnId, value: string) {
    markTouched(rowId);

    if (field === "name") {
      const normalizedName = normalizeCashAdvanceTypeImportName(value);
      const hasDuplicateName =
        Boolean(normalizedName) &&
        previewRows.some((row) => row.id !== rowId && normalizeCashAdvanceTypeImportName(row.values.name) === normalizedName);
      if (hasDuplicateName) {
        setImportError("Duplicate names are not accepted.");
        return;
      }
    }

    setPreviewRows((rows) => rows.map((row) => {
      if (row.id !== rowId) return row;
      const nextValues = { ...row.values, [field]: normalizeCashAdvanceTypeImportCellValue(field, value) };
      if (field === "accountCode" || field === "accountTitle") {
        const normalized = normalizeCashAdvanceTypeImportName(value);
        const matches = lookups.advanceAccounts.filter((account) =>
          normalizeCashAdvanceTypeImportName(field === "accountCode" ? account.code : account.name) === normalized);
        const match = matches.length === 1 ? matches[0] : null;
        nextValues[field === "accountCode" ? "accountTitle" : "accountCode"] = match
          ? field === "accountCode" ? match.name : match.code
          : "";
      }
      return { ...row, values: withSelectionDefaults(nextValues) };
    }));
    setImportError(null);
  }

  async function handleFileUpload(file: File | undefined, originalFileName?: string) {
    if (!file || progress) return;
    const sizeError = validateCashAdvanceTypeImportFileSize(file);
    if (sizeError) {
      setImportError(sizeError);
      throw new Error(sizeError);
    }

    setIsParsing(true);
    try {
      const text = await readCashAdvanceTypeImportFileText(file);
      if (!parseCashAdvanceTypeImportText(text).length) throw new Error("No Cash Advance Type rows were found.");
      appendImportText(text);
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported Cash Advance Types."));
      throw error;
    } finally {
      setIsParsing(false);
    }
  }

  /** Spreads a multi-cell paste across columns to the right and rows below, adding rows as needed. */
  function pasteIntoPreviewCell(rowId: string, field: CashAdvanceTypeImportColumnId, text: string) {
    const pastedRows = parseCashAdvanceTypeImportTabularRows(text);
    if (pastedRows.length === 0) return;

    markTouched(rowId);
    if (pastedRows.length === 1 && pastedRows[0]?.length === 1) {
      updatePreviewCell(rowId, field, pastedRows[0][0] ?? "");
      return;
    }

    const startColumnIndex = CashAdvanceTypeImportFieldOrder.indexOf(field);
    setImportError(null);
    setPreviewRows((rows) => {
      const startRowIndex = rows.findIndex((row) => row.id === rowId);
      if (startRowIndex < 0) return rows;

      const nextRows = [...rows];
      const seenNames = new Set(rows.map((row) => normalizeCashAdvanceTypeImportName(row.values.name)).filter(Boolean));
      let skippedCount = 0;

      pastedRows.forEach((pastedRow, pastedRowIndex) => {
        const targetIndex = startRowIndex + pastedRowIndex;
        const targetRow = nextRows[targetIndex] ?? createBlankCashAdvanceTypeImportRow(getNextCashAdvanceTypeImportRowNumber(nextRows));
        const nextValues = { ...targetRow.values };

        pastedRow.forEach((cellValue, cellIndex) => {
          const targetField = CashAdvanceTypeImportFieldOrder[startColumnIndex + cellIndex];
          if (targetField) nextValues[targetField] = normalizeCashAdvanceTypeImportCellValue(targetField, cellValue);
        });

        const normalizedName = normalizeCashAdvanceTypeImportName(nextValues.name);
        const originalName = normalizeCashAdvanceTypeImportName(targetRow.values.name);
        const isExistingTargetRow = targetIndex < rows.length;

        if (normalizedName && seenNames.has(normalizedName) && (!isExistingTargetRow || normalizedName !== originalName)) {
          skippedCount += 1;
          return;
        }
        if (originalName) seenNames.delete(originalName);
        if (normalizedName) seenNames.add(normalizedName);
        nextRows[targetIndex] = { ...targetRow, values: withSelectionDefaults(nextValues) };
      });

      if (skippedCount > 0) setImportError(`${skippedCount} duplicate ${skippedCount === 1 ? "row was" : "rows were"} skipped.`);
      return renumberCashAdvanceTypeImportRows(nextRows);
    });
  }

  function pasteIntoPreviewGrid(text: string) {
    if (!text.trim() || progress) return;
    appendImportText(text);
  }

  function setImportSelection(mode: CashAdvanceTypeImportMode) {
    setImportMode(mode);
    setIsImportMenuOpen(false);
  }

  async function handleImport(mode = importMode) {
    const releaseLock = acquireModuleActionLock(`financial-setup:cash-advance-types:import:${mode}`);
    if (!releaseLock) return;

    try {
      if (mode === "selected-valid" && selectedRowIds.size === 0) {
        setImportError("Select at least one valid row to import.");
        return;
      }
      if (mode === "all-rows" && actualInvalidRows.length > 0) {
        setPristineManualRowIds(new Set());
        setImportError(
          `Fix or remove ${actualInvalidRows.length} incorrect ${actualInvalidRows.length === 1 ? "row" : "rows"} before importing. No rows were imported.`,
        );
        return;
      }

      const rowsToImport = mode === "selected-valid" ? validSelectedRows : mode === "all-valid" ? validRows : validatedRows;
      if (mode === "selected-valid" && rowsToImport.length === 0) {
        setImportError("Selected rows have errors. Fix them or choose valid rows.");
        return;
      }
      if (rowsToImport.length === 0 || progress) return;

      const importedRowIds = new Set<string>();
      setImportError(null);
      setProgress({ imported: 0, total: rowsToImport.length });

      for (let index = 0; index < rowsToImport.length; index += ModuleImportDefaultBatchSize) {
        const batch = rowsToImport.slice(index, index + ModuleImportDefaultBatchSize);
        try {
          await onImport(batch.flatMap((row) => (row.value ? [row.value] : [])));
        } catch (error) {
          setImportError(getApiErrorMessage(error, "Could not import Cash Advance Types."));
          break;
        }
        batch.forEach((row) => importedRowIds.add(row.id));
        setProgress({ imported: importedRowIds.size, total: rowsToImport.length });
        await waitForNextCashAdvanceTypeImportBatch();
      }

      setProgress(null);
      if (importedRowIds.size === 0) return;

      toast.success(`${importedRowIds.size} Cash Advance ${importedRowIds.size === 1 ? "Type" : "Types"} imported.`);
      const nextRows = renumberCashAdvanceTypeImportRows(previewRows.filter((row) => !importedRowIds.has(row.id)));
      setPreviewRows(nextRows);
      setPristineManualRowIds((current) => new Set([...current].filter((rowId) => !importedRowIds.has(rowId))));
      setSelectedRowIds((current) => new Set([...current].filter((rowId) => !importedRowIds.has(rowId))));
      setImportMode("all-rows");
      setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(nextRows.length / PageSize))));

      if (nextRows.length === 0) {
        setImportError(null);
        onClose();
      }
    } finally {
      releaseLock();
    }
  }

  return {
    addBlankRow,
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
    invalidRows,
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
