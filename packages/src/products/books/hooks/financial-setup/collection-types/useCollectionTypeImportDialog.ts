"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { CollectionTypeQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/collection-types/CollectionTypeQueryKeys";
import { useModuleImportAudit } from "@gr8books/frontend/products/books/hooks/import-history/useModuleImportAudit";
import { useModuleImportPreviewColumns } from "@gr8books/frontend/shared/hooks/module/useModuleImportPreviewColumns";
import {
  CollectionTypeImportBatchSize,
  CollectionTypeImportDefaultColumnWidths,
  CollectionTypeImportFieldOrder,
  CollectionTypeImportColumnHeaders,
  CollectionTypeImportPreviewPageSize,
} from "@gr8books/frontend/products/books/constants/financial-setup/collection-types/CollectionTypeConstants";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import {
  createBlankCollectionTypeImportRow,
  CollectionTypeImportRowHasErrors,
  getNextCollectionTypeImportRowNumber,
  normalizeCollectionTypeName,
  normalizeImportedCollectionTypeCellValue,
  parseCollectionTypeImportText,
  parseImportTabularRows,
  readCollectionTypeImportFileText,
  renumberCollectionTypeImportRows,
  validateCollectionTypeImportFileSize,
  validateCollectionTypeImportRows,
  waitForNextCollectionTypeImportBatch,
} from "@gr8books/frontend/products/books/data/financial-setup/collection-types/CollectionTypeData";
import type {
  CollectionTypeImportColumnId,
  CollectionTypeImportColumnWidths,
  CollectionTypeImportDialogProps,
  CollectionTypeImportMode,
  CollectionTypeImportPreviewRow,
  CollectionTypeImportProgress,
} from "@gr8books/frontend/products/books/types/financial-setup/collection-types/CollectionTypeTypes";
import { getModuleImportErrorPages, reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { fetchCollectionTypeAccountOptions } from "@gr8books/frontend/products/books/services/financial-setup/collection-types/CollectionTypeApi";

export function useCollectionTypeImportDialog({
  existingCollectionTypes,
  isOpen,
  onClose,
  onImportCollectionTypes,
}: Pick<CollectionTypeImportDialogProps, "existingCollectionTypes" | "isOpen" | "onClose" | "onImportCollectionTypes">) {
  const accountsQuery = useQuery({ queryKey: CollectionTypeQueryKeys.accountOptions(), queryFn: () => fetchCollectionTypeAccountOptions("collection"), enabled: isOpen });
  const accountOptions = accountsQuery.data ?? [];
  const audit = useModuleImportAudit("collection-type");
  const [importError, setImportError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [previewRows, setPreviewRows] = useState<CollectionTypeImportPreviewRow[]>([]);
  const [previewPage, setPreviewPage] = useState(1);
  const [progress, setProgress] = useState<CollectionTypeImportProgress | null>(null);
  const [pristineManualRowIds, setPristineManualRowIds] = useState<Set<string>>(() => new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<CollectionTypeImportMode>("all-rows");
  const [columnWidths, setColumnWidths] = useState<CollectionTypeImportColumnWidths>(CollectionTypeImportDefaultColumnWidths);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(() => new Set());
  const validatedRows = useMemo(
    () => validateCollectionTypeImportRows(previewRows, existingCollectionTypes, accountOptions, accountsQuery.isSuccess),
    [existingCollectionTypes, previewRows, accountOptions, accountsQuery.isSuccess],
  );
  const displayedRows = useMemo(
    () => validatedRows.map((row) => (pristineManualRowIds.has(row.id) ? { ...row, cellErrors: {}, rowErrors: [] } : row)),
    [pristineManualRowIds, validatedRows],
  );
  const invalidRows = displayedRows.filter(CollectionTypeImportRowHasErrors);
  const actualInvalidRows = validatedRows.filter(CollectionTypeImportRowHasErrors);
  const validRows = validatedRows.filter((row) => !CollectionTypeImportRowHasErrors(row));
  const validSelectedRows = validRows.filter((row) => selectedRowIds.has(row.id));
  const totalPages = Math.max(1, Math.ceil(displayedRows.length / CollectionTypeImportPreviewPageSize));
  const errorPages = getModuleImportErrorPages(displayedRows, CollectionTypeImportPreviewPageSize, CollectionTypeImportRowHasErrors);
  const safePreviewPage = Math.min(previewPage, totalPages);
  const visibleRows = displayedRows.slice(
    (safePreviewPage - 1) * CollectionTypeImportPreviewPageSize,
    safePreviewPage * CollectionTypeImportPreviewPageSize,
  );
  const isBusy = Boolean(progress) || isParsing || accountsQuery.isLoading;
  const canImportAllRows = validatedRows.length > 0 && !isBusy;
  const canImportAllValid = validRows.length > 0 && !isBusy;
  const canImportSelectedValid = validSelectedRows.length > 0 && !isBusy;
  const previewColumns = useModuleImportPreviewColumns(CollectionTypeImportColumnHeaders, [CollectionTypeImportFieldOrder[0]]);
  const previewFields = previewColumns.columns.map((column) => column.id);
  const importTableWidth =
    ModuleImportFixedColumnsWidth + previewFields.reduce((total, field) => total + columnWidths[field], 0);

  function updateColumnWidth(field: CollectionTypeImportColumnId, width: number) {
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

  function appendRows(rows: CollectionTypeImportPreviewRow[]) {
    const seenNames = new Set(previewRows.map((row) => normalizeCollectionTypeName(row.collectionType.collectionTypeName)).filter(Boolean));
    const uniqueRows = rows.filter((row) => {
      const normalizedName = normalizeCollectionTypeName(row.collectionType.collectionTypeName);
      if (normalizedName && seenNames.has(normalizedName)) return false;
      if (normalizedName) seenNames.add(normalizedName);
      return true;
    });
    const nextRows = renumberCollectionTypeImportRows([...previewRows, ...uniqueRows]);

    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => {
      const next = new Set(current);
      uniqueRows.forEach((row) => next.delete(row.id));
      return next;
    });
    setSelectedRowIds(new Set());
    setPreviewPage(Math.max(1, Math.ceil(nextRows.length / CollectionTypeImportPreviewPageSize)));
    setImportError(
      rows.length > uniqueRows.length
        ? `${rows.length - uniqueRows.length} duplicate ${rows.length - uniqueRows.length === 1 ? "row was" : "rows were"} skipped.`
        : null,
    );
  }

  async function handleFileUpload(file: File | undefined, originalFileName?: string) {
    if (!file || progress) return;
    const sizeError = validateCollectionTypeImportFileSize(file);

    if (sizeError) {
      setImportError(sizeError);
      return;
    }

    setIsParsing(true);
    try {
      const text = await readCollectionTypeImportFileText(file);
      const rows = parseCollectionTypeImportText(text, getNextCollectionTypeImportRowNumber(previewRows));
      if (rows.length === 0) throw new Error("No collection type rows were found.");
      appendRows(rows);
      audit.setFileName(originalFileName ?? file.name);
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported collection types."));
    } finally {
      setIsParsing(false);
    }
  }

  function addBlankRow() {
    if (progress) return;
    const blankRow = createBlankCollectionTypeImportRow(getNextCollectionTypeImportRowNumber(previewRows));
    const nextRows = [...previewRows, blankRow];
    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => new Set(current).add(blankRow.id));
    setPreviewPage(Math.max(1, Math.ceil(nextRows.length / CollectionTypeImportPreviewPageSize)));
    setImportError(null);
  }

  function updatePreviewCell(rowId: string, field: CollectionTypeImportColumnId, value: string) {
    const normalized = normalizeImportedCollectionTypeCellValue(field, value);
    const titleMatches = field === "accountTitle" ? accountOptions.filter((option) => option.accountName.trim().toLowerCase() === normalized.trim().toLowerCase()) : [];
    const account = field === "accountCode"
      ? accountOptions.find((option) => option.accountNumber.trim().toLowerCase() === normalized.trim().toLowerCase())
      : field === "accountTitle" && titleMatches.length === 1 ? titleMatches[0] : undefined;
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
              collectionType: {
                ...row.collectionType,
                [field]: normalized as never,
                ...(account && row.collectionType.type === "COLLECTION" ? { accountCode: account.accountNumber, accountTitle: account.accountName, revenueCoaId: account.id, accountSetupMode: "Existing" as const } : field === "accountCode" || field === "accountTitle" ? { [field === "accountCode" ? "accountTitle" : "accountCode"]: "", revenueCoaId: "" } : {}),
              },
            }
          : row,
      ),
    );
    setImportError(null);
  }

  function pasteIntoPreviewCell(rowId: string, field: CollectionTypeImportColumnId, text: string) {
    const pastedRows = parseImportTabularRows(text).filter((row) => row.some((cell) => cell.trim() !== ""));

    if (pastedRows.length === 0) return;
    const startColumnIndex = previewFields.indexOf(field);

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
        const targetRow = nextRows[targetIndex] ?? createBlankCollectionTypeImportRow(getNextCollectionTypeImportRowNumber(nextRows));
        const nextCollectionType = { ...targetRow.collectionType };

        pastedRow.forEach((cellValue, cellIndex) => {
          const targetField = previewFields[startColumnIndex + cellIndex];
          if (!targetField) return;
          nextCollectionType[targetField] = normalizeImportedCollectionTypeCellValue(targetField, cellValue) as never;
        });

        touchedRowIds.add(targetRow.id);
        nextRows[targetIndex] = { ...targetRow, collectionType: nextCollectionType };
      });

      setPristineManualRowIds((current) => {
        const next = new Set(current);
        touchedRowIds.forEach((touchedRowId) => next.delete(touchedRowId));
        return next;
      });
      return renumberCollectionTypeImportRows(nextRows);
    });
  }

  function pasteIntoPreviewGrid(text: string) {
    if (!text.trim() || progress) return;
    appendRows(parseCollectionTypeImportText(text, getNextCollectionTypeImportRowNumber(previewRows)));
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
    const nextRows = renumberCollectionTypeImportRows(previewRows.filter((row) => !selectedRowIds.has(row.id)));
    setPreviewRows(nextRows);
    setSelectedRowIds(new Set());
    setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(nextRows.length / CollectionTypeImportPreviewPageSize))));
  }

  function movePreviewRow(sourceRowId: string, targetRowId: string, position: "before" | "after") {
    setPreviewRows((rows) => renumberCollectionTypeImportRows(reorderModuleImportRows(rows, sourceRowId, targetRowId, position)));
  }

  function setImportSelection(mode: CollectionTypeImportMode) {
    setImportMode(mode);
    setIsImportMenuOpen(false);
  }

  async function handleImport(mode = importMode) {
    const releaseLock = acquireModuleActionLock(`financial-setup:collection-types:import:${mode}`);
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
      for (let index = 0; index < rowsToImport.length; index += CollectionTypeImportBatchSize) {
        const batch = rowsToImport.slice(index, index + CollectionTypeImportBatchSize);
        await onImportCollectionTypes(batch.map((row) => ({
          type: row.collectionType.type,
          collectionTypeName: row.collectionType.collectionTypeName,
          description: row.collectionType.description,
          status: row.collectionType.status,
          accountSetupMode: row.collectionType.accountSetupMode,
          revenueCoaId: row.collectionType.revenueCoaId,
          expenseParentCoaId: row.collectionType.expenseParentCoaId,
        })));
        importedCount += batch.length;
        setProgress({
          imported: Math.min(index + batch.length, rowsToImport.length),
          total: rowsToImport.length,
        });
        await waitForNextCollectionTypeImportBatch();
      }

      toast.success(`${rowsToImport.length} collection ${rowsToImport.length === 1 ? "type" : "types"} imported.`);
      const nextRows = renumberCollectionTypeImportRows(previewRows.filter((row) => !importedRowIds.has(row.id)));
      setPreviewRows(nextRows);
      setSelectedRowIds(new Set());
      setPreviewPage(1);
      setImportMode("all-rows");
      if (nextRows.length === 0) onClose();
    } catch (error) {
      failureReason = getApiErrorMessage(error, "Collection types could not be imported.");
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
