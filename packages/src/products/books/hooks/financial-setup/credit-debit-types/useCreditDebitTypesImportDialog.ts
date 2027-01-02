"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useModuleImportAudit } from "@gr8books/frontend/products/books/hooks/import-history/useModuleImportAudit";
import { usePostingAccountLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/chart-of-accounts/useChartOfAccountsLookup";
import { useModuleImportPreviewColumns } from "@gr8books/frontend/shared/hooks/module/useModuleImportPreviewColumns";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import {
  CreditDebitTypesImportBatchSize,
  CreditDebitTypesImportColumnHeaders,
  CreditDebitTypesImportDefaultColumnWidths,
  CreditDebitTypesImportPreviewPageSize,
} from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import {
  createBlankCreditDebitTypesImportRow,
  normalizeImportedCreditDebitTypesCellValue,
  parseCreditDebitTypesImportText,
  renumberCreditDebitTypesImportRows,
  updateCreditDebitTypesImportCell,
  validateCreditDebitTypesImportFileSize,
} from "@gr8books/frontend/products/books/data/financial-setup/credit-debit-types/CreditDebitTypesImportData";
import {
  creditDebitTypesImportRowHasErrors,
  validateCreditDebitTypesImportRows,
} from "@gr8books/frontend/products/books/validations/financial-setup/credit-debit-types/CreditDebitTypesImportValidation";
import type {
  CreditDebitTypesImportColumnId,
  CreditDebitTypesImportDialogProps,
  CreditDebitTypesImportMode,
  CreditDebitTypesImportPreviewRow,
  CreditDebitTypesImportProgress,
} from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import { getModuleImportErrorPages, reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useCreditDebitTypesImportDialog({
  existingCreditDebitTypes,
  isOpen,
  onClose,
  onImportRow,
  onImported,
}: CreditDebitTypesImportDialogProps) {
  const accountsQuery = usePostingAccountLookup({}, { enabled: isOpen });
  const accountOptions = useMemo(() => accountsQuery.data ?? [], [accountsQuery.data]);
  const audit = useModuleImportAudit("credit-debit-types");
  const [previewRows, setPreviewRows] = useState<CreditDebitTypesImportPreviewRow[]>([]);
  const [previewPage, setPreviewPage] = useState(1);
  const [progress, setProgress] = useState<CreditDebitTypesImportProgress | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [pristineManualRowIds, setPristineManualRowIds] = useState<Set<string>>(new Set());
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<CreditDebitTypesImportMode>("all-rows");
  const [columnWidths, setColumnWidths] = useState(CreditDebitTypesImportDefaultColumnWidths);
  const previewColumns = useModuleImportPreviewColumns(CreditDebitTypesImportColumnHeaders, ["name"]);
  const previewFields = previewColumns.columns.map(({ id }) => id);
  const validatedRows = useMemo(
    () => validateCreditDebitTypesImportRows(previewRows, existingCreditDebitTypes, accountOptions, accountsQuery.isSuccess),
    [previewRows, existingCreditDebitTypes, accountOptions, accountsQuery.isSuccess],
  );
  const displayedRows = validatedRows.map((row) => (pristineManualRowIds.has(row.id) ? { ...row, cellErrors: {}, rowErrors: [] } : row));
  const invalidRows = displayedRows.filter(creditDebitTypesImportRowHasErrors);
  const actualInvalidRows = validatedRows.filter(creditDebitTypesImportRowHasErrors);
  const validRows = validatedRows.filter((row) => !creditDebitTypesImportRowHasErrors(row) && row.formValues);
  const validSelectedRows = validRows.filter((row) => selectedRowIds.has(row.id));
  const totalPages = Math.max(1, Math.ceil(displayedRows.length / CreditDebitTypesImportPreviewPageSize));
  const safePreviewPage = Math.min(previewPage, totalPages);
  const visibleRows = displayedRows.slice(
    (safePreviewPage - 1) * CreditDebitTypesImportPreviewPageSize,
    safePreviewPage * CreditDebitTypesImportPreviewPageSize,
  );
  const errorPages = getModuleImportErrorPages(displayedRows, CreditDebitTypesImportPreviewPageSize, creditDebitTypesImportRowHasErrors);
  const isBusy = Boolean(progress) || isParsing || accountsQuery.isLoading;

  function resetImportState() {
    if (progress) return;
    setPreviewRows([]);
    setPreviewPage(1);
    setImportError(null);
    setSelectedRowIds(new Set());
    setPristineManualRowIds(new Set());
    setImportMode("all-rows");
    setIsImportMenuOpen(false);
    setIsSelectionMenuOpen(false);
  }

  function appendRows(rows: CreditDebitTypesImportPreviewRow[]) {
    const next = renumberCreditDebitTypesImportRows([...previewRows, ...rows]);
    setPreviewRows(next);
    setSelectedRowIds(new Set());
    setPreviewPage(Math.max(1, Math.ceil(next.length / CreditDebitTypesImportPreviewPageSize)));
    setImportError(null);
  }

  async function handleFileUpload(file: File | undefined, originalFileName?: string) {
    if (!file || progress) return;
    const sizeError = validateCreditDebitTypesImportFileSize(file);
    if (sizeError) throw new Error(sizeError);
    setIsParsing(true);
    try {
      const rows = parseCreditDebitTypesImportText(await file.text(), previewRows.length + 1);
      if (!rows.length) throw new Error("No memo type rows were found.");
      appendRows(rows);
      audit.setFileName(originalFileName ?? file.name);
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported memo types."));
      throw error;
    } finally {
      setIsParsing(false);
    }
  }

  function addBlankRow() {
    if (isBusy) return;
    const row = createBlankCreditDebitTypesImportRow(previewRows.length + 1);
    appendRows([row]);
    setPristineManualRowIds((current) => new Set(current).add(row.id));
  }

  function markEdited(ids: string[]) {
    setPristineManualRowIds((current) => new Set([...current].filter((id) => !ids.includes(id))));
    setImportError(null);
  }

  function updatePreviewCell(rowId: string, field: CreditDebitTypesImportColumnId, value: string) {
    if (progress) return;
    setPreviewRows((rows) =>
      rows.map((row) => (row.id === rowId ? updateCreditDebitTypesImportCell(row, field, value, accountOptions) : row)),
    );
    markEdited([rowId]);
  }

  function pasteIntoPreviewCell(rowId: string, field: CreditDebitTypesImportColumnId, text: string) {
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
      const row = next[index] ?? createBlankCreditDebitTypesImportRow(index + 1);
      const values = { ...row.values };
      const editedFields = new Set<CreditDebitTypesImportColumnId>();
      cells.forEach((cell, columnOffset) => {
        const target = previewFields[startColumn + columnOffset];
        if (target) {
          values[target] = normalizeImportedCreditDebitTypesCellValue(target, cell);
          editedFields.add(target);
        }
      });
      if (editedFields.has("accountCode") && !editedFields.has("accountTitle")) values.accountTitle = "";
      if (editedFields.has("accountTitle") && !editedFields.has("accountCode")) values.accountCode = "";
      next[index] = { ...row, values, formValues: undefined };
      touched.push(row.id);
    });
    setPreviewRows(renumberCreditDebitTypesImportRows(next));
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
    const next = renumberCreditDebitTypesImportRows(previewRows.filter((row) => !selectedRowIds.has(row.id)));
    setPreviewRows(next);
    setSelectedRowIds(new Set());
    markEdited([...selectedRowIds]);
    setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(next.length / CreditDebitTypesImportPreviewPageSize))));
  }

  function movePreviewRow(source: string, target: string, position: "before" | "after") {
    if (!progress) setPreviewRows((rows) => renumberCreditDebitTypesImportRows(reorderModuleImportRows(rows, source, target, position)));
  }

  async function handleImport(mode = importMode) {
    if (isBusy) return;
    const release = acquireModuleActionLock("financial-setup:credit-debit-types:import");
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
      for (let index = 0; index < rows.length; index += CreditDebitTypesImportBatchSize) {
        for (const row of rows.slice(index, index + CreditDebitTypesImportBatchSize)) {
          if (!row.formValues) throw new Error("A memo type row is invalid.");
          await onImportRow(row.formValues);
          imported.add(row.id);
          setProgress({ imported: imported.size, total: rows.length });
        }
        if (index + CreditDebitTypesImportBatchSize < rows.length) await new Promise<void>((resolve) => setTimeout(resolve, 75));
      }
    } catch (error) {
      failureReason = getApiErrorMessage(error, "Memo types could not be imported.");
      const failedRow = rows[imported.size];
      setImportError(`${imported.size} of ${rows.length} imported. Row ${failedRow.rowNumber} (${failedRow.values.name}): ${failureReason}`);
    } finally {
      const remaining = renumberCreditDebitTypesImportRows(previewRows.filter(({ id }) => !imported.has(id)));
      if (imported.size) {
        setPreviewRows(remaining);
        setSelectedRowIds(new Set());
        setPreviewPage(1);
        setImportMode("all-rows");
      }
      await onImported().catch(() => toast.error("Imported records could not be refreshed."));
      await audit.record({ mode, rows, importedCount: imported.size, failureReason });
      setProgress(null);
      release();
      if (!failureReason) {
        toast.success(`${imported.size} memo types imported.`);
        if (!remaining.length) onClose();
      }
    }
  }

  return {
    templateLoading: accountsQuery.isLoading,
    accountOptions,
    accountOptionsError: accountsQuery.isError ? "Could not load active posting accounts." : null,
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
    setImportSelection: (mode: CreditDebitTypesImportMode) => {
      setImportMode(mode);
      setIsImportMenuOpen(false);
    },
    setIsImportMenuOpen,
    setIsSelectionMenuOpen,
    setPreviewPage,
    toggleRowSelection,
    totalPages,
    updateColumnWidth: (field: CreditDebitTypesImportColumnId, width: number) =>
      setColumnWidths((current) => ({ ...current, [field]: width })),
    updatePreviewCell,
    validRows,
    validSelectedRows,
    validatedRows,
    visibleRows,
  };
}
