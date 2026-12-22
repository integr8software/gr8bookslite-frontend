"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import { useModuleImportAudit } from "@gr8books/frontend/products/books/hooks/import-history/useModuleImportAudit";
import { useModuleImportPreviewColumns } from "@gr8books/frontend/shared/hooks/module/useModuleImportPreviewColumns";
import {
  CreditDebitTypesImportBatchSize,
  CreditDebitTypesImportColumnHeaders,
  CreditDebitTypesImportDefaultColumnWidths,
  CreditDebitTypesImportFieldOrder,
  CreditDebitTypesImportPreviewPageSize,
} from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import {
  createBlankCreditDebitTypesImportRow,
  createCreditDebitTypesFormValuesFromImport,
  creditDebitTypesImportRowHasErrors,
  getCreditDebitTypeNameKey,
  getNextCreditDebitTypesImportRowNumber,
  normalizeImportedCreditDebitTypesCellValue,
  parseCreditDebitTypesImportText,
  parseCreditDebitTypesTabularRows,
  readCreditDebitTypesImportFileText,
  renumberCreditDebitTypesImportRows,
  validateCreditDebitTypesImportFileSize,
  waitForNextCreditDebitTypesImportBatch,
} from "@gr8books/frontend/products/books/data/financial-setup/credit-debit-types/CreditDebitTypesData";
import { validateCreditDebitTypesImportRows } from "@gr8books/frontend/products/books/validations/financial-setup/credit-debit-types/CreditDebitTypesValidation";
import type {
  CreditDebitTypesImportAccount,
  CreditDebitTypesImportColumnId,
  CreditDebitTypesImportColumnWidths,
  CreditDebitTypesImportDialogProps,
  CreditDebitTypesImportMode,
  CreditDebitTypesImportPreviewRow,
  CreditDebitTypesImportProgress,
  CreditDebitTypesImportValues,
} from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useCreditDebitTypesImportDialog({ existingRecords, isOpen, onClose, onImport }: CreditDebitTypesImportDialogProps) {
  const accountsQuery = usePostingAccountLookup({}, { enabled: isOpen });
  const accountOptions = useMemo<CreditDebitTypesImportAccount[]>(
    () => (accountsQuery.data ?? []).map(({ accountId, accountCode, accountTitle }) => ({ accountId, accountCode, accountTitle })),
    [accountsQuery.data],
  );
  const audit = useModuleImportAudit("credit-debit-type");
  const [importError, setImportError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [previewRows, setPreviewRows] = useState<CreditDebitTypesImportPreviewRow[]>([]);
  const [previewPage, setPreviewPage] = useState(1);
  const [progress, setProgress] = useState<CreditDebitTypesImportProgress | null>(null);
  const [pristineManualRowIds, setPristineManualRowIds] = useState<Set<string>>(() => new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<CreditDebitTypesImportMode>("all-rows");
  const [columnWidths, setColumnWidths] = useState<CreditDebitTypesImportColumnWidths>(CreditDebitTypesImportDefaultColumnWidths);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(() => new Set());
  const validatedRows = useMemo(
    () => validateCreditDebitTypesImportRows(previewRows, existingRecords, accountOptions, accountsQuery.isSuccess),
    [existingRecords, previewRows, accountOptions, accountsQuery.isSuccess],
  );
  // A blank row added by hand shows no errors until the user edits it.
  const displayedRows = useMemo(
    () => validatedRows.map((row) => (pristineManualRowIds.has(row.id) ? { ...row, cellErrors: {}, rowErrors: [] } : row)),
    [pristineManualRowIds, validatedRows],
  );
  const invalidRows = displayedRows.filter(creditDebitTypesImportRowHasErrors);
  const actualInvalidRows = validatedRows.filter(creditDebitTypesImportRowHasErrors);
  const validRows = validatedRows.filter((row) => !creditDebitTypesImportRowHasErrors(row));
  const validSelectedRows = validRows.filter((row) => selectedRowIds.has(row.id));
  const totalPages = Math.max(1, Math.ceil(displayedRows.length / CreditDebitTypesImportPreviewPageSize));
  const safePreviewPage = Math.min(previewPage, totalPages);
  const visibleRows = displayedRows.slice((safePreviewPage - 1) * CreditDebitTypesImportPreviewPageSize, safePreviewPage * CreditDebitTypesImportPreviewPageSize);
  const isBusy = Boolean(progress) || isParsing || accountsQuery.isLoading;
  const previewColumns = useModuleImportPreviewColumns(CreditDebitTypesImportColumnHeaders, [CreditDebitTypesImportFieldOrder[0]]);
  const previewFields = previewColumns.columns.map((column) => column.id);
  const importTableWidth = ModuleImportFixedColumnsWidth + previewFields.reduce((total, field) => total + columnWidths[field], 0);

  function markEdited(rowIds: Iterable<string>) {
    setPristineManualRowIds((current) => {
      const next = new Set(current);
      for (const rowId of rowIds) next.delete(rowId);
      return next.size === current.size ? current : next;
    });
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

  function appendRows(rows: CreditDebitTypesImportPreviewRow[]) {
    const seenKeys = new Set(previewRows.map((row) => getCreditDebitTypeNameKey(row.values.memoKind, row.values.name)).filter(Boolean));
    const uniqueRows = rows.filter((row) => {
      const key = getCreditDebitTypeNameKey(row.values.memoKind, row.values.name);
      if (key && seenKeys.has(key)) return false;
      if (key) seenKeys.add(key);
      return true;
    });
    const nextRows = renumberCreditDebitTypesImportRows([...previewRows, ...uniqueRows]);
    const skipped = rows.length - uniqueRows.length;

    setPreviewRows(nextRows);
    markEdited(uniqueRows.map((row) => row.id));
    setSelectedRowIds(new Set());
    setPreviewPage(Math.max(1, Math.ceil(nextRows.length / CreditDebitTypesImportPreviewPageSize)));
    setImportError(skipped > 0 ? `${skipped} duplicate ${skipped === 1 ? "row was" : "rows were"} skipped.` : null);
  }

  async function handleFileUpload(file: File | undefined, originalFileName?: string) {
    if (!file || progress) return;
    const sizeError = validateCreditDebitTypesImportFileSize(file);
    if (sizeError) {
      setImportError(sizeError);
      return;
    }

    setIsParsing(true);
    try {
      const rows = parseCreditDebitTypesImportText(await readCreditDebitTypesImportFileText(file), getNextCreditDebitTypesImportRowNumber(previewRows));
      if (rows.length === 0) throw new Error("No credit or debit type rows were found.");
      appendRows(rows);
      audit.setFileName(originalFileName ?? file.name);
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported credit and debit types."));
    } finally {
      setIsParsing(false);
    }
  }

  function addBlankRow() {
    if (progress) return;
    const blankRow = createBlankCreditDebitTypesImportRow(getNextCreditDebitTypesImportRowNumber(previewRows));
    const nextRows = [...previewRows, blankRow];
    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => new Set(current).add(blankRow.id));
    setPreviewPage(Math.max(1, Math.ceil(nextRows.length / CreditDebitTypesImportPreviewPageSize)));
    setImportError(null);
  }

  /** Choosing an account code or title fills the other; clearing one clears its pair. */
  function applyCellValue(values: CreditDebitTypesImportValues, field: CreditDebitTypesImportColumnId, value: string): CreditDebitTypesImportValues {
    const normalized = normalizeImportedCreditDebitTypesCellValue(field, value);
    const next = { ...values, [field]: normalized };
    if (field !== "accountCode" && field !== "accountTitle") return next;
    const search = normalized.trim().toLowerCase();
    const titleMatches = field === "accountTitle" ? accountOptions.filter((account) => account.accountTitle.trim().toLowerCase() === search) : [];
    const account = field === "accountCode" ? accountOptions.find((option) => option.accountCode.trim().toLowerCase() === search) : titleMatches.length === 1 ? titleMatches[0] : undefined;
    if (account) return { ...next, accountCode: account.accountCode, accountTitle: account.accountTitle };
    return { ...next, [field === "accountCode" ? "accountTitle" : "accountCode"]: "" };
  }

  function updatePreviewCell(rowId: string, field: CreditDebitTypesImportColumnId, value: string) {
    markEdited([rowId]);
    setPreviewRows((rows) => rows.map((row) => (row.id === rowId ? { ...row, values: applyCellValue(row.values, field, value) } : row)));
    setImportError(null);
  }

  function pasteIntoPreviewCell(rowId: string, field: CreditDebitTypesImportColumnId, text: string) {
    const pastedRows = parseCreditDebitTypesTabularRows(text).filter((row) => row.some((cell) => cell.trim() !== ""));
    if (pastedRows.length === 0) return;
    if (pastedRows.length === 1 && pastedRows[0]?.length === 1) {
      updatePreviewCell(rowId, field, pastedRows[0]?.[0] ?? "");
      return;
    }
    const startColumnIndex = previewFields.indexOf(field);

    setPreviewRows((rows) => {
      const startRowIndex = rows.findIndex((row) => row.id === rowId);
      if (startRowIndex < 0) return rows;
      const nextRows = [...rows];
      const touchedRowIds: string[] = [];
      pastedRows.forEach((pastedRow, pastedRowIndex) => {
        const targetIndex = startRowIndex + pastedRowIndex;
        const targetRow = nextRows[targetIndex] ?? createBlankCreditDebitTypesImportRow(getNextCreditDebitTypesImportRowNumber(nextRows));
        let values = targetRow.values;
        pastedRow.forEach((cellValue, cellIndex) => {
          const targetField = previewFields[startColumnIndex + cellIndex];
          if (targetField) values = { ...values, [targetField]: normalizeImportedCreditDebitTypesCellValue(targetField, cellValue) };
        });
        touchedRowIds.push(targetRow.id);
        nextRows[targetIndex] = { ...targetRow, values };
      });
      markEdited(touchedRowIds);
      return renumberCreditDebitTypesImportRows(nextRows);
    });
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
    setSelectedRowIds((current) => new Set([...current, ...rowIds]));
    setIsSelectionMenuOpen(false);
  }

  function clearRowSelection() {
    setSelectedRowIds(new Set());
    setIsSelectionMenuOpen(false);
  }

  function removeSelectedRows() {
    const nextRows = renumberCreditDebitTypesImportRows(previewRows.filter((row) => !selectedRowIds.has(row.id)));
    setPreviewRows(nextRows);
    setSelectedRowIds(new Set());
    setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(nextRows.length / CreditDebitTypesImportPreviewPageSize))));
  }

  function movePreviewRow(sourceRowId: string, targetRowId: string, position: "before" | "after") {
    setPreviewRows((rows) => renumberCreditDebitTypesImportRows(reorderModuleImportRows(rows, sourceRowId, targetRowId, position)));
  }

  function setImportSelection(mode: CreditDebitTypesImportMode) {
    setImportMode(mode);
    setIsImportMenuOpen(false);
  }

  async function handleImport(mode = importMode) {
    const releaseLock = acquireModuleActionLock(`financial-setup:credit-debit-types:import:${mode}`);
    if (!releaseLock) return;

    const rowsToImport = mode === "selected-valid" ? validSelectedRows : mode === "all-valid" ? validRows : validatedRows;
    if (mode === "selected-valid" && selectedRowIds.size === 0) {
      setImportError("Select at least one valid row to import.");
      releaseLock();
      return;
    }
    if (mode === "all-rows" && actualInvalidRows.length > 0) {
      setPristineManualRowIds(new Set());
      setImportError(`Fix or remove ${actualInvalidRows.length} incorrect ${actualInvalidRows.length === 1 ? "row" : "rows"} before importing. No rows were imported.`);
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

    setProgress({ imported: 0, total: rowsToImport.length });
    setImportError(null);
    let importedCount = 0;
    let failureReason: string | undefined;
    const importedRowIds = new Set<string>();

    try {
      for (let index = 0; index < rowsToImport.length; index += CreditDebitTypesImportBatchSize) {
        const batch = rowsToImport.slice(index, index + CreditDebitTypesImportBatchSize);
        await onImport(batch.map((row) => createCreditDebitTypesFormValuesFromImport(row.values)));
        batch.forEach((row) => importedRowIds.add(row.id));
        importedCount += batch.length;
        setProgress({ imported: importedCount, total: rowsToImport.length });
        await waitForNextCreditDebitTypesImportBatch();
      }
      toast.success(`${importedCount} credit and debit ${importedCount === 1 ? "type" : "types"} imported.`);
    } catch (error) {
      failureReason = getApiErrorMessage(error, "Credit and debit types could not be imported.");
      setImportError(importedCount > 0 ? `${importedCount} imported before an error. ${failureReason}` : failureReason);
    } finally {
      // Rows saved before a failure leave the grid, so a retry does not create them twice.
      const nextRows = renumberCreditDebitTypesImportRows(previewRows.filter((row) => !importedRowIds.has(row.id)));
      setPreviewRows(nextRows);
      setSelectedRowIds(new Set());
      setPreviewPage(1);
      if (!failureReason) setImportMode("all-rows");
      await audit.record({ mode, rows: rowsToImport, importedCount, failureReason });
      setProgress(null);
      releaseLock();
      if (!failureReason && nextRows.length === 0) onClose();
    }
  }

  return {
    accountOptions,
    accountOptionsError: accountsQuery.isError ? "Could not load Chart of Accounts suggestions." : null,
    addBlankRow,
    canImportAllRows: validatedRows.length > 0 && !isBusy,
    canImportAllValid: validRows.length > 0 && !isBusy,
    canImportSelectedValid: validSelectedRows.length > 0 && !isBusy,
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
    previewColumns,
    previewFields,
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
    updateColumnWidth: (field: CreditDebitTypesImportColumnId, width: number) => setColumnWidths((current) => ({ ...current, [field]: width })),
    updatePreviewCell,
    validRows,
    validSelectedRows,
    validatedRows,
    visibleRows,
  };
}
