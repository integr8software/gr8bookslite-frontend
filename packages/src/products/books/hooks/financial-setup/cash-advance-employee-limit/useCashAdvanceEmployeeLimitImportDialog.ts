"use client";

import { useState } from "react";
import { CashAdvanceEmployeeLimitImportHeaders } from "@gr8books/frontend/products/books/constants/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitConstants";
import { readCashAdvanceEmployeeLimitImportFile } from "@gr8books/frontend/products/books/data/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitImportData";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import type { EmployeeLimitImport } from "@gr8books/frontend/products/books/types/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitTypes";
import { validateEmployeeLimitImportRows } from "@gr8books/frontend/products/books/validations/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitImportValidation";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useCashAdvanceEmployeeLimitImportDialog({
  employees,
  onImport,
  onClose,
}: {
  employees: EmployeeCashAdvanceLimit[];
  onImport: (rows: EmployeeLimitImport[]) => Promise<void>;
  onClose: () => void;
}) {
  const [text, setText] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState("");

  const parsedRows = parseClipboardRows(text);
  const dataRows =
    parsedRows[0]?.[0]?.toLowerCase() === CashAdvanceEmployeeLimitImportHeaders[0].toLowerCase() ? parsedRows.slice(1) : parsedRows;
  const previewRows = validateEmployeeLimitImportRows(dataRows, employees);
  const validRows = previewRows.filter((row): row is typeof row & { value: EmployeeLimitImport } => Boolean(row.value) && !row.error);
  const canImport = validRows.length > 0 && validRows.length === previewRows.length;

  function updatePreviewCell(rowIndex: number, columnIndex: number, value: string) {
    if (isImporting) return;
    const next = dataRows.map((row) => [...row]);
    if (!next[rowIndex]) return;
    next[rowIndex][columnIndex] = value;
    const csvCell = (cell: string) => `"${cell.replaceAll('"', '""')}"`;
    setText([CashAdvanceEmployeeLimitImportHeaders, ...next].map((row) => row.map(csvCell).join(",")).join("\n"));
  }

  async function handleFileUpload(file: File | undefined) {
    if (!file || isImporting) return;
    setIsParsing(true);
    setError("");
    try {
      setText(await readCashAdvanceEmployeeLimitImportFile(file));
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Could not read the selected file."));
    } finally {
      setIsParsing(false);
    }
  }

  async function handleImport() {
    if (!canImport || isImporting) return;
    setIsImporting(true);
    setError("");
    try {
      await onImport(validRows.map((row) => row.value));
      onClose();
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Could not import employee limits."));
    } finally {
      setIsImporting(false);
    }
  }

  return {
    text,
    setText,
    isParsing,
    isImporting,
    error,
    previewRows,
    validRows,
    updatePreviewCell,
    canImport,
    handleFileUpload,
    handleImport,
    reset: () => setText(""),
  };
}
