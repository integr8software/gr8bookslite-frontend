"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { DisbursementTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/disbursement-types/DisbursementTypeQueryKeys";
import { useModuleImportAudit } from "@gr8books/frontend/products/books/hooks/import-history/useModuleImportAudit";
import { useModuleImportPreviewColumns } from "@gr8books/frontend/shared/hooks/module/useModuleImportPreviewColumns";
import {
  DisbursementTypeImportBatchSize,
  DisbursementTypeImportDefaultColumnWidths,
  DisbursementTypeImportFieldOrder,
  DisbursementTypeImportColumnHeaders,
  DisbursementTypeImportPreviewPageSize,
} from "@gr8books/frontend/products/books/constants/financial-setup/disbursement-types/DisbursementTypeConstants";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import {
  createBlankDisbursementTypeImportRow,
  DisbursementTypeImportRowHasErrors,
  getNextDisbursementTypeImportRowNumber,
  normalizeDisbursementTypeName,
  normalizeImportedDisbursementTypeCellValue,
  parseDisbursementTypeImportText,
  parseImportTabularRows,
  readDisbursementTypeImportFileText,
  renumberDisbursementTypeImportRows,
  validateDisbursementTypeImportFileSize,
  validateDisbursementTypeImportRows,
  waitForNextDisbursementTypeImportBatch,
} from "@gr8books/frontend/products/books/data/financial-setup/disbursement-types/DisbursementTypeMaintenanceData";
import type {
  DisbursementTypeImportColumnId,
  DisbursementTypeImportPreviewColumnId,
  DisbursementTypeImportColumnWidths,
  DisbursementTypeImportDialogProps,
  DisbursementTypeImportMode,
  DisbursementTypeImportPreviewRow,
  DisbursementTypeImportProgress,
} from "@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeTypes";
import { getModuleImportErrorPages, reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { fetchDisbursementTypeAccountOptions } from "@gr8books/frontend/products/books/services/financial-setup/disbursement-types/DisbursementTypeApi";

export function useDisbursementTypeImportDialog({
  existingDisbursementTypes,
  isOpen,
  onClose,
  onImportDisbursementTypes,
}: Pick<DisbursementTypeImportDialogProps, "existingDisbursementTypes" | "isOpen" | "onClose" | "onImportDisbursementTypes">) {
  const accountsQuery = useQuery({ queryKey: DisbursementTypeQueryKeys.accountOptions(), queryFn: () => fetchDisbursementTypeAccountOptions("disbursement"), enabled: isOpen });
  const accountOptions = accountsQuery.data ?? [];
  const audit = useModuleImportAudit("disbursement-type");
  const [importError, setImportError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [previewRows, setPreviewRows] = useState<DisbursementTypeImportPreviewRow[]>([]);
  const [previewPage, setPreviewPage] = useState(1);
  const [progress, setProgress] = useState<DisbursementTypeImportProgress | null>(null);
  const [pristineManualRowIds, setPristineManualRowIds] = useState<Set<string>>(() => new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<DisbursementTypeImportMode>("all-rows");
  const [columnWidths, setColumnWidths] = useState<DisbursementTypeImportColumnWidths>(DisbursementTypeImportDefaultColumnWidths);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(() => new Set());
  const validatedRows = useMemo(
    () => validateDisbursementTypeImportRows(previewRows, existingDisbursementTypes, accountOptions, accountsQuery.isSuccess),
    [existingDisbursementTypes, previewRows, accountOptions, accountsQuery.isSuccess],
  );
  const displayedRows = useMemo(
    () => validatedRows.map((row) => (pristineManualRowIds.has(row.id) ? { ...row, cellErrors: {}, rowErrors: [] } : row)),
    [pristineManualRowIds, validatedRows],
  );
  const invalidRows = displayedRows.filter(DisbursementTypeImportRowHasErrors);
  const actualInvalidRows = validatedRows.filter(DisbursementTypeImportRowHasErrors);
  const validRows = validatedRows.filter((row) => !DisbursementTypeImportRowHasErrors(row));
  const validSelectedRows = validRows.filter((row) => selectedRowIds.has(row.id));
  const totalPages = Math.max(1, Math.ceil(displayedRows.length / DisbursementTypeImportPreviewPageSize));
  const errorPages = getModuleImportErrorPages(displayedRows, DisbursementTypeImportPreviewPageSize, DisbursementTypeImportRowHasErrors);
  const safePreviewPage = Math.min(previewPage, totalPages);
  const visibleRows = displayedRows.slice(
    (safePreviewPage - 1) * DisbursementTypeImportPreviewPageSize,
    safePreviewPage * DisbursementTypeImportPreviewPageSize,
  );
  const isBusy = Boolean(progress) || isParsing || accountsQuery.isLoading;
  const canImportAllRows = validatedRows.length > 0 && !isBusy;
  const canImportAllValid = validRows.length > 0 && !isBusy;
  const canImportSelectedValid = validSelectedRows.length > 0 && !isBusy;
  const previewColumns = useModuleImportPreviewColumns(DisbursementTypeImportColumnHeaders, [DisbursementTypeImportFieldOrder[0]]);
  const previewFields = previewColumns.columns.map((column) => column.id);
  const importTableWidth =
    ModuleImportFixedColumnsWidth + previewFields.reduce((total, field) => total + columnWidths[field], 0);

  function updateColumnWidth(field: DisbursementTypeImportPreviewColumnId, width: number) {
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

  function appendRows(rows: DisbursementTypeImportPreviewRow[]) {
    const seenNames = new Set(previewRows.map((row) => normalizeDisbursementTypeName(row.disbursementType.disbursementTypeName)).filter(Boolean));
    const uniqueRows = rows.filter((row) => {
      const normalizedName = normalizeDisbursementTypeName(row.disbursementType.disbursementTypeName);
      if (normalizedName && seenNames.has(normalizedName)) return false;
      if (normalizedName) seenNames.add(normalizedName);
      return true;
    });
    const nextRows = renumberDisbursementTypeImportRows([...previewRows, ...uniqueRows]);

    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => {
      const next = new Set(current);
      uniqueRows.forEach((row) => next.delete(row.id));
      return next;
    });
    setSelectedRowIds(new Set());
    setPreviewPage(Math.max(1, Math.ceil(nextRows.length / DisbursementTypeImportPreviewPageSize)));
    setImportError(
      rows.length > uniqueRows.length
        ? `${rows.length - uniqueRows.length} duplicate ${rows.length - uniqueRows.length === 1 ? "row was" : "rows were"} skipped.`
        : null,
    );
  }

  async function handleFileUpload(file: File | undefined, originalFileName?: string) {
    if (!file || progress) return;
    const sizeError = validateDisbursementTypeImportFileSize(file);

    if (sizeError) {
      setImportError(sizeError);
      throw new Error(sizeError);
    }

    setIsParsing(true);
    try {
      const text = await readDisbursementTypeImportFileText(file);
      const rows = parseDisbursementTypeImportText(text, getNextDisbursementTypeImportRowNumber(previewRows));
      if (rows.length === 0) throw new Error("No disbursement type rows were found.");
      appendRows(rows);
      audit.setFileName(originalFileName ?? file.name);
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported disbursement types."));
      throw error;
    } finally {
      setIsParsing(false);
    }
  }

  function addBlankRow() {
    if (progress) return;
    const blankRow = createBlankDisbursementTypeImportRow(getNextDisbursementTypeImportRowNumber(previewRows));
    const nextRows = [...previewRows, blankRow];
    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => new Set(current).add(blankRow.id));
    setPreviewPage(Math.max(1, Math.ceil(nextRows.length / DisbursementTypeImportPreviewPageSize)));
    setImportError(null);
  }

  function updatePreviewCell(rowId: string, field: DisbursementTypeImportColumnId, value: string) {
    const normalized = normalizeImportedDisbursementTypeCellValue(field, value);
    const titleMatches = field === "accountTitle" ? accountOptions.filter((option) => option.accountName.trim().toLowerCase() === normalized.trim().toLowerCase()) : [];
    const account = field === "accountCode"
      ? accountOptions.find((option) => option.accountNumber.trim().toLowerCase() === normalized.trim().toLowerCase())
      : field === "accountTitle"
        ? titleMatches.length === 1 ? titleMatches[0] : undefined
        : undefined;
    setPristineManualRowIds((current) => {
      if (!current.has(rowId)) return current;
      const next = new Set(current);
      next.delete(rowId);
      return next;
    });
    setPreviewRows((rows) =>
      rows.map((row) =>
        row.id === rowId
          ? {
              ...row,
              disbursementType: {
                ...row.disbursementType,
                [field]: normalized as never,
                ...(account ? { accountCode: account.accountNumber, accountTitle: account.accountName, expenseCoaId: account.id, accountSetupMode: "Existing" as const } : field === "accountCode" || field === "accountTitle" ? { [field === "accountCode" ? "accountTitle" : "accountCode"]: "", expenseCoaId: "" } : {}),
              },
            }
          : row,
      ),
    );
    setImportError(null);
  }

  function pasteIntoPreviewCell(rowId: string, field: DisbursementTypeImportColumnId, text: string) {
    const pastedRows = parseImportTabularRows(text).filter((row) => row.some((cell) => cell.trim() !== ""));

    if (pastedRows.length === 0) return;
    const editableFields: DisbursementTypeImportColumnId[] = previewFields;
    const startColumnIndex = editableFields.indexOf(field);

    if (pastedRows.length === 1 && pastedRows[0]?.length === 1) {
      updatePreviewCell(rowId, field, pastedRows[0]?.[0] ?? "");
      return;
    }

    setPreviewRows((rows) => {
      const startRowIndex = rows.findIndex((row) => row.id === rowId);
      if (startRowIndex < 0) return rows;
      const nextRows = [...rows];
      const touchedRowIds = new Set<string>();

      pastedRows.forEach((pastedRow, pastedRowIndex) => {
        const targetIndex = startRowIndex + pastedRowIndex;
        const targetRow = nextRows[targetIndex] ?? createBlankDisbursementTypeImportRow(getNextDisbursementTypeImportRowNumber(nextRows));
        const nextDisbursementType = { ...targetRow.disbursementType };

        pastedRow.forEach((cellValue, cellIndex) => {
          const targetField = editableFields[startColumnIndex + cellIndex];
          if (!targetField) return;
          nextDisbursementType[targetField] = normalizeImportedDisbursementTypeCellValue(targetField, cellValue) as never;
        });

        touchedRowIds.add(targetRow.id);
        nextRows[targetIndex] = { ...targetRow, disbursementType: nextDisbursementType };
      });

      setPristineManualRowIds((current) => {
        const next = new Set(current);
        touchedRowIds.forEach((touchedRowId) => next.delete(touchedRowId));
        return next;
      });
      return renumberDisbursementTypeImportRows(nextRows);
    });
  }

  function pasteIntoPreviewGrid(text: string) {
    if (!text.trim() || progress) return;
    appendRows(parseDisbursementTypeImportText(text, getNextDisbursementTypeImportRowNumber(previewRows)));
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

  function removeSelectedRows() {
    const nextRows = renumberDisbursementTypeImportRows(previewRows.filter((row) => !selectedRowIds.has(row.id)));
    setPreviewRows(nextRows);
    setSelectedRowIds(new Set());
    setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(nextRows.length / DisbursementTypeImportPreviewPageSize))));
  }

  function movePreviewRow(sourceRowId: string, targetRowId: string, position: "before" | "after") {
    setPreviewRows((rows) => renumberDisbursementTypeImportRows(reorderModuleImportRows(rows, sourceRowId, targetRowId, position)));
  }

  function setImportSelection(mode: DisbursementTypeImportMode) {
    setImportMode(mode);
    setIsImportMenuOpen(false);
  }

  async function handleImport(mode = importMode) {
    const releaseLock = acquireModuleActionLock(`financial-setup:disbursement-types:import:${mode}`);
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
    if (rowsToImport.length === 0 || isBusy) {
      releaseLock();
      return;
    }

    const importedRowIds = new Set(rowsToImport.map((row) => row.id));
    setProgress({ imported: 0, total: rowsToImport.length });
    setImportError(null);
    let importedCount = 0;
    let failureReason: string | undefined;

    try {
      for (let index = 0; index < rowsToImport.length; index += DisbursementTypeImportBatchSize) {
        const batch = rowsToImport.slice(index, index + DisbursementTypeImportBatchSize);
        await onImportDisbursementTypes(batch.map((row) => ({
          type: row.disbursementType.type,
          disbursementTypeName: row.disbursementType.disbursementTypeName,
          description: row.disbursementType.description,
          status: row.disbursementType.status,
          accountSetupMode: row.disbursementType.accountSetupMode,
          expenseCoaId: row.disbursementType.expenseCoaId,
          expenseParentCoaId: row.disbursementType.expenseParentCoaId,
        })));
        importedCount += batch.length;
        setProgress({
          imported: Math.min(index + batch.length, rowsToImport.length),
          total: rowsToImport.length,
        });
        await waitForNextDisbursementTypeImportBatch();
      }

      toast.success(`${rowsToImport.length} disbursement ${rowsToImport.length === 1 ? "type" : "types"} imported.`);
      const nextRows = renumberDisbursementTypeImportRows(previewRows.filter((row) => !importedRowIds.has(row.id)));
      setPreviewRows(nextRows);
      setSelectedRowIds(new Set());
      setPreviewPage(1);
      setImportMode("all-rows");
      if (nextRows.length === 0) onClose();
    } catch (error) {
      failureReason = getApiErrorMessage(error, "Disbursement types could not be imported.");
      setImportError(failureReason);
      releaseLock();
    } finally {
      await audit.record({ mode, rows: rowsToImport, importedCount, failureReason });
      setProgress(null);
      releaseLock();
    }
  }

  return {
    templateLoading: accountsQuery.isLoading,
    accountOptions,
    accountOptionsError: accountsQuery.isError ? "Could not load Chart of Accounts suggestions." : null,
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
