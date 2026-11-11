"use client";

import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  bulkCreateLeads,
  CrmLeadQueryKeys,
} from "../../services/leads/LeadApi";
import {
  downloadLeadImportTemplate,
  parseLeadImportFile,
  type ParsedLeadRow,
} from "../../services/leads/LeadImportExcel.service";

interface UseLeadImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function useLeadImportDialog({ isOpen, onClose }: UseLeadImportDialogProps) {
  const queryClient = useQueryClient();

  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<ParsedLeadRow[]>([]);
  const [selectedRowIndexes, setSelectedRowIndexes] = useState<Set<number>>(new Set());
  const [isParsing, setIsParsing] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [progress, setProgress] = useState<{ current: number; total: number; label?: string } | null>(null);
  const [importMode, setImportMode] = useState<"all" | "valid" | "selected">("valid");
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);

  const resetImportState = () => {
    setFile(null);
    setParsedRows([]);
    setSelectedRowIndexes(new Set());
    setIsParsing(false);
    setIsImporting(false);
    setImportError(null);
    setProgress(null);
  };

  const validRows = useMemo(() => parsedRows.filter((r) => r.isValid), [parsedRows]);
  const invalidRows = useMemo(() => parsedRows.filter((r) => !r.isValid), [parsedRows]);
  const validSelectedRows = useMemo(
    () => parsedRows.filter((r) => r.isValid && selectedRowIndexes.has(r.rowIndex)),
    [parsedRows, selectedRowIndexes],
  );

  const handleFileUpload = async (uploadedFile: File) => {
    try {
      setIsParsing(true);
      setImportError(null);
      setFile(uploadedFile);

      const rows = await parseLeadImportFile(uploadedFile);
      setParsedRows(rows);

      // By default, select all valid rows
      const validSet = new Set<number>();
      rows.forEach((r) => {
        if (r.isValid) validSet.add(r.rowIndex);
      });
      setSelectedRowIndexes(validSet);

      if (rows.length === 0) {
        setImportError("No lead data rows found in the uploaded file.");
      } else {
        toast.success(`Loaded ${rows.length} rows (${validSet.size} valid ready for import).`);
      }
    } catch (err: unknown) {
      setImportError(err instanceof Error ? err.message : "Failed to parse spreadsheet file.");
      toast.error("Failed to parse file. Please make sure the format is valid.");
    } finally {
      setIsParsing(false);
    }
  };

  const toggleSelectRow = (rowIndex: number) => {
    setSelectedRowIndexes((prev) => {
      const next = new Set(prev);
      if (next.has(rowIndex)) next.delete(rowIndex);
      else next.add(rowIndex);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedRowIndexes.size === validRows.length) {
      setSelectedRowIndexes(new Set());
    } else {
      const allValid = new Set<number>();
      validRows.forEach((r) => allValid.add(r.rowIndex));
      setSelectedRowIndexes(allValid);
    }
  };

  const handleImport = async (mode: "all" | "valid" | "selected" = importMode) => {
    let rowsToImport: ParsedLeadRow[] = [];
    if (mode === "selected") {
      rowsToImport = validSelectedRows;
    } else if (mode === "valid") {
      rowsToImport = validRows;
    } else {
      rowsToImport = parsedRows.filter((r) => r.isValid);
    }

    if (rowsToImport.length === 0) {
      toast.error("No valid leads available to import.");
      return;
    }

    try {
      setIsImporting(true);
      setProgress({
        current: 0,
        total: rowsToImport.length,
        label: `Importing ${rowsToImport.length} leads into CRM...`,
      });

      const payload = rowsToImport.map((r) => r.data);
      const result = await bulkCreateLeads(payload);

      setProgress({
        current: rowsToImport.length,
        total: rowsToImport.length,
        label: `Successfully imported ${result.count} leads.`,
      });

      toast.success(`Successfully imported ${result.count} leads!`);
      void queryClient.invalidateQueries({ queryKey: CrmLeadQueryKeys.lists() });
      void queryClient.invalidateQueries({ queryKey: ["crm"] });

      resetImportState();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to import leads.";
      setImportError(msg);
      toast.error(msg);
    } finally {
      setIsImporting(false);
      setProgress(null);
    }
  };

  return {
    file,
    parsedRows,
    validRows,
    invalidRows,
    selectedRowIndexes,
    validSelectedRows,
    isParsing,
    isImporting,
    importError,
    progress,
    importMode,
    setImportMode,
    isImportMenuOpen,
    setIsImportMenuOpen,
    handleFileUpload,
    toggleSelectRow,
    toggleSelectAll,
    handleImport,
    resetImportState,
    downloadTemplate: downloadLeadImportTemplate,
  };
}
