"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { ServicesQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/services/ServicesQueryKeys";
import { useModuleImportAudit } from "@gr8books/frontend/products/books/hooks/import-history/useModuleImportAudit";
import { useModuleImportPreviewColumns } from "@gr8books/frontend/shared/hooks/module/useModuleImportPreviewColumns";
import {
  ServicesImportDefaultColumnWidths,
  ServicesImportFieldOrder,
  ServicesImportColumnHeaders,
} from "@gr8books/frontend/products/books/constants/financial-setup/services/ServicesConstants";
import {
  ModuleImportDefaultBatchSize,
  ModuleImportDefaultPreviewPageSize,
  ModuleImportFixedColumnsWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import {
  createBlankServicesImportRow,
  serviceImportRowHasErrors,
  getNextServicesImportRowNumber,
  normalizeServicesName,
  normalizeImportedServicesCellValue,
  parseServicesImportText,
  parseImportTabularRows,
  readServicesImportFileText,
  renumberServicesImportRows,
  validateServicesImportFileSize,
  validateServicesImportRows,
  waitForNextServicesImportBatch,
} from "@gr8books/frontend/products/books/data/financial-setup/services/ServicesData";
import type {
  ServicesImportColumnId,
  ServicesImportColumnWidths,
  ServicesImportDialogProps,
  ServicesImportMode,
  ServicesImportPreviewRow,
  ServicesImportProgress,
} from "@gr8books/frontend/products/books/types/financial-setup/services/ServicesTypes";
import { getModuleImportErrorPages, reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";
import { fetchServicesAccountOptions } from "@gr8books/frontend/products/books/services/financial-setup/services/ServicesApi";

export function useServicesImportDialog({
  existingServices,
  isOpen,
  onClose,
  onImportServices,
}: Pick<ServicesImportDialogProps, "existingServices" | "isOpen" | "onClose" | "onImportServices">) {
  const accountOptionsQuery = useQuery({ queryKey: ServicesQueryKeys.accountOptions(), queryFn: fetchServicesAccountOptions, enabled: isOpen });
  const accountOptions = accountOptionsQuery.data ?? [];
  const audit = useModuleImportAudit("services-maintenance");
  const [importError, setImportError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [previewRows, setPreviewRows] = useState<ServicesImportPreviewRow[]>([]);
  const [previewPage, setPreviewPage] = useState(1);
  const [progress, setProgress] = useState<ServicesImportProgress | null>(null);
  const [pristineManualRowIds, setPristineManualRowIds] = useState<Set<string>>(() => new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<ServicesImportMode>("all-rows");
  const [columnWidths, setColumnWidths] = useState<ServicesImportColumnWidths>(ServicesImportDefaultColumnWidths);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(() => new Set());
  const validatedRows = useMemo(
    () => validateServicesImportRows(previewRows, existingServices, accountOptions, accountOptionsQuery.isSuccess),
    [existingServices, previewRows, accountOptions, accountOptionsQuery.isSuccess],
  );
  const displayedRows = useMemo(
    () => validatedRows.map((row) => (pristineManualRowIds.has(row.id) ? { ...row, cellErrors: {}, rowErrors: [] } : row)),
    [pristineManualRowIds, validatedRows],
  );
  const invalidRows = displayedRows.filter(serviceImportRowHasErrors);
  const actualInvalidRows = validatedRows.filter(serviceImportRowHasErrors);
  const validRows = validatedRows.filter((row) => !serviceImportRowHasErrors(row));
  const validSelectedRows = validRows.filter((row) => selectedRowIds.has(row.id));
  const totalPages = Math.max(1, Math.ceil(displayedRows.length / ModuleImportDefaultPreviewPageSize));
  const errorPages = getModuleImportErrorPages(displayedRows, ModuleImportDefaultPreviewPageSize, serviceImportRowHasErrors);
  const safePreviewPage = Math.min(previewPage, totalPages);
  const visibleRows = displayedRows.slice(
    (safePreviewPage - 1) * ModuleImportDefaultPreviewPageSize,
    safePreviewPage * ModuleImportDefaultPreviewPageSize,
  );
  const isBusy = Boolean(progress) || isParsing || accountOptionsQuery.isLoading;
  const canImportAllRows = validatedRows.length > 0 && !isBusy;
  const canImportAllValid = validRows.length > 0 && !isBusy;
  const canImportSelectedValid = validSelectedRows.length > 0 && !isBusy;
  const previewColumns = useModuleImportPreviewColumns(ServicesImportColumnHeaders, [ServicesImportFieldOrder[0]]);
  const previewFields = previewColumns.columns.map((column) => column.id);
  const importTableWidth =
    ModuleImportFixedColumnsWidth + previewFields.reduce((total, field) => total + columnWidths[field], 0);

  function updateColumnWidth(field: ServicesImportColumnId, width: number) {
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

  function appendRows(rows: ServicesImportPreviewRow[]) {
    const seenNames = new Set(previewRows.map((row) => normalizeServicesName(row.service.serviceName)).filter(Boolean));
    const uniqueRows = rows.filter((row) => {
      const normalizedName = normalizeServicesName(row.service.serviceName);
      if (normalizedName && seenNames.has(normalizedName)) return false;
      if (normalizedName) seenNames.add(normalizedName);
      return true;
    });
    const nextRows = renumberServicesImportRows([...previewRows, ...uniqueRows]);

    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => {
      const next = new Set(current);
      uniqueRows.forEach((row) => next.delete(row.id));
      return next;
    });
    setSelectedRowIds(new Set());
    setPreviewPage(Math.max(1, Math.ceil(nextRows.length / ModuleImportDefaultPreviewPageSize)));
    setImportError(
      rows.length > uniqueRows.length
        ? `${rows.length - uniqueRows.length} duplicate ${rows.length - uniqueRows.length === 1 ? "row was" : "rows were"} skipped.`
        : null,
    );
  }

  async function handleFileUpload(file: File | undefined, originalFileName?: string) {
    if (!file || progress) return;
    const sizeError = validateServicesImportFileSize(file);

    if (sizeError) {
      setImportError(sizeError);
      throw new Error(sizeError);
    }

    setIsParsing(true);
    try {
      const text = await readServicesImportFileText(file);
      const rows = parseServicesImportText(text, getNextServicesImportRowNumber(previewRows));
      if (rows.length === 0) throw new Error("No service rows were found.");
      appendRows(rows);
      audit.setFileName(originalFileName ?? file.name);
    } catch (error) {
      setImportError(getApiErrorMessage(error, "Could not read the imported services."));
      throw error;
    } finally {
      setIsParsing(false);
    }
  }

  function addBlankRow() {
    if (progress) return;
    const blankRow = createBlankServicesImportRow(getNextServicesImportRowNumber(previewRows));
    const nextRows = [...previewRows, blankRow];
    setPreviewRows(nextRows);
    setPristineManualRowIds((current) => new Set(current).add(blankRow.id));
    setPreviewPage(Math.max(1, Math.ceil(nextRows.length / ModuleImportDefaultPreviewPageSize)));
    setImportError(null);
  }

  function updatePreviewCell(rowId: string, field: ServicesImportColumnId, value: string) {
    const normalized = normalizeImportedServicesCellValue(field, value);
    const titleMatches = field === "accountTitle" ? accountOptions.filter((account) => account.accountName.trim().toLowerCase() === normalized.trim().toLowerCase()) : [];
    const account = field === "accountCode"
      ? accountOptions.find((option) => option.accountNumber.trim().toLowerCase() === normalized.trim().toLowerCase() || option.id === normalized.trim())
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
              service: {
                ...row.service,
                [field]: normalized as never,
                ...(account ? { accountCode: account.accountNumber, accountTitle: account.accountName, revenueCoaId: account.id, accountSetupMode: "Existing" as const } : field === "accountCode" || field === "accountTitle" ? { [field === "accountCode" ? "accountTitle" : "accountCode"]: "", revenueCoaId: "", accountSetupMode: "Auto" as const } : {}),
              },
            }
          : row,
      ),
    );
    setImportError(null);
  }

  function pasteIntoPreviewCell(rowId: string, field: ServicesImportColumnId, text: string) {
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
        const targetRow =
          nextRows[targetIndex] ?? createBlankServicesImportRow(getNextServicesImportRowNumber(nextRows));
        const nextServices = { ...targetRow.service };

        pastedRow.forEach((cellValue, cellIndex) => {
          const targetField = previewFields[startColumnIndex + cellIndex];
          if (!targetField) return;
          nextServices[targetField] = normalizeImportedServicesCellValue(targetField, cellValue) as never;
        });

        touchedRowIds.add(targetRow.id);
        nextRows[targetIndex] = { ...targetRow, service: nextServices };
      });

      setPristineManualRowIds((current) => {
        const next = new Set(current);
        touchedRowIds.forEach((touchedRowId) => next.delete(touchedRowId));
        return next;
      });
      return renumberServicesImportRows(nextRows);
    });
  }

  function pasteIntoPreviewGrid(text: string) {
    if (!text.trim() || progress) return;
    appendRows(parseServicesImportText(text, getNextServicesImportRowNumber(previewRows)));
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
    const nextRows = renumberServicesImportRows(previewRows.filter((row) => !selectedRowIds.has(row.id)));
    setPreviewRows(nextRows);
    setSelectedRowIds(new Set());
    setPreviewPage((page) => Math.max(1, Math.min(page, Math.ceil(nextRows.length / ModuleImportDefaultPreviewPageSize))));
  }

  function movePreviewRow(sourceRowId: string, targetRowId: string, position: "before" | "after") {
    setPreviewRows((rows) => renumberServicesImportRows(reorderModuleImportRows(rows, sourceRowId, targetRowId, position)));
  }

  function setImportSelection(mode: ServicesImportMode) {
    setImportMode(mode);
    setIsImportMenuOpen(false);
  }

  async function handleImport(mode = importMode) {
    const releaseLock = acquireModuleActionLock(`financial-setup:services:import:${mode}`);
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
      for (let index = 0; index < rowsToImport.length; index += ModuleImportDefaultBatchSize) {
        const batch = rowsToImport.slice(index, index + ModuleImportDefaultBatchSize);
        await onImportServices(batch.map((row) => ({ serviceName: row.service.serviceName, serviceType: row.service.serviceType, description: row.service.description, status: row.service.status, accountSetupMode: row.service.accountSetupMode, revenueCoaId: row.service.revenueCoaId, expenseParentCoaId: "" })));
        importedCount += batch.length;
        setProgress({
          imported: Math.min(index + batch.length, rowsToImport.length),
          total: rowsToImport.length,
        });
        await waitForNextServicesImportBatch();
      }

      toast.success(`${rowsToImport.length} ${rowsToImport.length === 1 ? "service" : "services"} imported.`);
      const nextRows = renumberServicesImportRows(previewRows.filter((row) => !importedRowIds.has(row.id)));
      setPreviewRows(nextRows);
      setSelectedRowIds(new Set());
      setPreviewPage(1);
      setImportMode("all-rows");
      if (nextRows.length === 0) onClose();
    } catch (error) {
      failureReason = getApiErrorMessage(error, "Services could not be imported.");
      setImportError(failureReason);
      releaseLock();
    } finally {
      await audit.record({ mode, rows: rowsToImport, importedCount, failureReason });
      setProgress(null);
      releaseLock();
    }
  }

  return {
    templateLoading: accountOptionsQuery.isLoading,
    accountOptions,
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
