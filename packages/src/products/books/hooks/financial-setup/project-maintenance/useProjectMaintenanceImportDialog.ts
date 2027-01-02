"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useModuleImportAudit } from "@gr8books/frontend/products/books/hooks/import-history/useModuleImportAudit";
import {
  ProjectImportColumns,
  ProjectImportColumnWidths,
  ProjectImportPageSize,
  ProjectImportMappingStorageKey,
} from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectMaintenanceImportConstants";
import {
  createProjectImportSource,
  mapProjectImportSource,
  parseProjectImportRows,
  readProjectImportFile,
  setProjectImportSourceHeader,
} from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceImportData";
import { normalizeProjectImportBudget, normalizeProjectImportStatus } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceImportNormalization";
import {
  analyzeProjectImportHeaders,
  createProject,
} from "@gr8books/frontend/products/books/services/financial-setup/project-maintenance/ProjectMaintenanceApi";
import { ProjectMaintenanceQueryKeys } from "@gr8books/frontend/products/books/services/financial-setup/project-maintenance/ProjectMaintenanceQueryKeys";
import type {
  ProjectMaintenance,
  ProjectImportRow,
  ProjectImportColumnId,
  ProjectImportMode,
  ProjectImportSource,
} from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";
import { validateProjectImportRows } from "@gr8books/frontend/products/books/validations/financial-setup/project-maintenance/ProjectMaintenanceImportValidation";
import { parseClipboardRows } from "@gr8books/frontend/shared/utils/clipboard.util";
import { getModuleImportErrorPages, reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";
import { ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { getApiErrorMessage } from "@gr8books/frontend/shared/utils/error.util";

export function useProjectMaintenanceImportDialog(existing: ProjectMaintenance[], canImport: boolean, isOpen: boolean) {
  const audit = useModuleImportAudit("project-maintenance");
  const queryClient = useQueryClient();
  const [rows, setRows] = useState<ProjectImportRow[]>([]);
  const [source, setSource] = useState<ProjectImportSource | null>(null);
  const [lastSource, setLastSource] = useState<ProjectImportSource | null>(null);
  const [isMapping, setIsMapping] = useState(true);
  const [pasteText, setPasteText] = useState("");
  const [hasHeader, setHasHeader] = useState(true);
  useEffect(() => {
    if (isOpen) return;
    setRows([]);
    setSource(null);
    setLastSource(null);
    setIsMapping(true);
    setPasteText("");
    setHasHeader(true);
  }, [isOpen]);
  const [savedMappings, setSavedMappings] = useState<{ name: string; headers: string[]; mapping: (ProjectImportColumnId | null)[] }[]>([]);
  const [mappingName, setMappingName] = useState("");
  useEffect(() => {
    try {
      const value: unknown = JSON.parse(window.localStorage.getItem(ProjectImportMappingStorageKey) || "[]");
      if (Array.isArray(value))
        setSavedMappings(
          value.filter((item) => item && typeof item.name === "string" && Array.isArray(item.headers) && Array.isArray(item.mapping)),
        );
    } catch {
      setSavedMappings([]);
    }
  }, []);
  const [error, setError] = useState<string | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [progress, setProgress] = useState<{ imported: number; total: number } | null>(null);
  const [page, setPage] = useState(1);
  const [columnOrder, setColumnOrder] = useState<ProjectImportColumnId[]>(ProjectImportColumns.map((column) => column.id));
  const [visibleColumnIds, setVisibleColumnIds] = useState<ProjectImportColumnId[]>(ProjectImportColumns.map((column) => column.id));
  const [columnWidths, setColumnWidths] = useState(ProjectImportColumnWidths);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(new Set());
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [importMode, setImportMode] = useState<ProjectImportMode>("all-rows");
  const busy = useRef(false);
  const columns = columnOrder
    .filter((id) => visibleColumnIds.includes(id))
    .map((id) => ProjectImportColumns.find((column) => column.id === id)!);
  const columnOptions = columnOrder.map((id) => {
    const column = ProjectImportColumns.find((item) => item.id === id)!;
    return { ...column, isHideable: id !== "projectName", isVisible: visibleColumnIds.includes(id) };
  });
  const errors = useMemo(() => validateProjectImportRows(rows, existing), [rows, existing]);
  const validCount = errors.filter((value) => Object.keys(value).length === 0).length;
  const selectedValidCount = rows.filter((row, index) => selectedRowIds.has(row.id) && !Object.keys(errors[index]).length).length;
  const totalPages = Math.max(1, Math.ceil(rows.length / ProjectImportPageSize));
  const errorPages = getModuleImportErrorPages(errors, ProjectImportPageSize, (value) => Object.keys(value).length > 0);
  const currentPage = Math.min(page, totalPages);
  const visibleRows = rows.slice((currentPage - 1) * ProjectImportPageSize, currentPage * ProjectImportPageSize);
  const importTableWidth = ModuleImportFixedColumnsWidth + columns.reduce((total, column) => total + columnWidths[column.id], 0);
  const isBusy = isParsing || isSuggesting || Boolean(progress);

  function toggleColumnVisibility(id: string, isVisible: boolean) {
    if (busy.current || id === "projectName" || !ProjectImportColumns.some((column) => column.id === id)) return;
    setVisibleColumnIds((current) =>
      isVisible
        ? columnOrder.filter((columnId) => columnId === id || current.includes(columnId))
        : current.filter((columnId) => columnId !== id),
    );
  }
  function moveColumn(fromId: string, toId: string) {
    if (busy.current || fromId === toId) return;
    setColumnOrder((current) => {
      const source = current.find((id) => id === fromId);
      const target = current.find((id) => id === toId);
      if (!source || !target) return current;
      const next = current.filter((id) => id !== source);
      next.splice(next.indexOf(target), 0, source);
      return next;
    });
  }
  function resetColumns() {
    if (busy.current) return;
    setColumnOrder(ProjectImportColumns.map((column) => column.id));
    setVisibleColumnIds(ProjectImportColumns.map((column) => column.id));
  }

  function reset() {
    if (busy.current) return;
    setRows([]);
    setSource(null);
    setLastSource(null);
    setIsMapping(true);
    setPasteText("");
    setHasHeader(true);
    setError(null);
    setPage(1);
    setSelectedRowIds(new Set());
    setIsSelectionMenuOpen(false);
    setIsImportMenuOpen(false);
    setImportMode("all-rows");
  }
  function append(parsed: ReturnType<typeof parseProjectImportRows>) {
    setRows((current) => [...current, ...parsed.map((values) => ({ ...values, id: crypto.randomUUID() }))]);
    setError(parsed.length ? null : "No project details were found.");
  }
  async function upload(file?: File) {
    if (!file || busy.current) return;
    busy.current = true;
    setIsParsing(true);
    setError(null);
    try {
      const parsed = await readProjectImportFile(file);
      if (!parsed.originalRows.length) throw new Error("No project details were found.");
      setSource({ ...parsed, fileName: file.name });
      setLastSource(null);
      setPasteText(parsed.originalRows.map((row) => row.join("\t")).join("\n"));
      setHasHeader(true);
      setIsMapping(true);
      audit.setFileName(file.name);
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Could not read the file."));
    } finally {
      busy.current = false;
      setIsParsing(false);
    }
  }
  function pasteSourceText(value: string) {
    setIsMapping(true);
    setPasteText(value);
    setLastSource(null);
    setError(null);
    if (!value.trim()) {
      setSource(null);
      return;
    }
    const parsed = createProjectImportSource(parseClipboardRows(value));
    const adjusted = hasHeader ? parsed : setProjectImportSourceHeader(parsed, false);
    setSource((current) =>
      current &&
      current.headers.length === adjusted.headers.length &&
      current.headers.every((header, index) => header === adjusted.headers[index]) &&
      current.hasHeader === adjusted.hasHeader
        ? { ...adjusted, mapping: current.mapping, fileName: "Pasted spreadsheet" }
        : { ...adjusted, fileName: "Pasted spreadsheet" },
    );
  }
  async function suggestWithAssistant() {
    if (!source?.hasHeader || isSuggesting || busy.current) return;
    setIsSuggesting(true);
    setError(null);
    try {
      const analysis = await analyzeProjectImportHeaders(source.headers);
      if (analysis.mapping.length !== source.mapping.length) throw new Error("Invalid mapping response.");
      const used = new Set(source.mapping.filter((field): field is ProjectImportColumnId => field !== null));
      const mapping = source.mapping.map((field, index) => {
        if (field) return field;
        const suggestion = analysis.mapping[index];
        if (!suggestion || !ProjectImportColumns.some((column) => column.id === suggestion) || used.has(suggestion)) return null;
        used.add(suggestion);
        return suggestion;
      });
      setSource({ ...source, mapping, assistance: analysis.assistance });
    } catch (cause) {
      setError(getApiErrorMessage(cause, "Assistant unavailable. Review the mappings manually."));
    } finally {
      setIsSuggesting(false);
    }
  }
  function setSourceHeader(hasHeader: boolean) {
    setHasHeader(hasHeader);
    setSource((current) => (current ? { ...setProjectImportSourceHeader(current, hasHeader), fileName: current.fileName } : null));
    setError(null);
  }
  function setSourceMapping(index: number, field: ProjectImportColumnId | null) {
    setSource((current) =>
      current
        ? {
            ...current,
            mapping: current.mapping.map((mapped, position) => (position === index ? field : mapped === field && field ? null : mapped)),
          }
        : null,
    );
    setError(null);
  }
  function saveSourceMapping() {
    if (!source || !mappingName.trim()) return;
    const saved = { name: mappingName.trim(), headers: source.headers, mapping: source.mapping };
    const next = [saved, ...savedMappings.filter((item) => item.name !== saved.name)].slice(0, 20);
    window.localStorage.setItem(ProjectImportMappingStorageKey, JSON.stringify(next));
    setSavedMappings(next);
    setMappingName("");
  }
  function applySourceMapping(name: string) {
    const saved = savedMappings.find((item) => item.name === name);
    if (!source || !saved) return;
    const used = new Set<ProjectImportColumnId>();
    setSource({
      ...source,
      mapping: source.headers.map((header) => {
        const index = saved.headers.findIndex(
          (value) => value.normalize("NFKC").trim().toLowerCase() === header.normalize("NFKC").trim().toLowerCase(),
        );
        const field = saved.mapping[index];
        if (!field || !ProjectImportColumns.some((column) => column.id === field) || used.has(field)) return null;
        used.add(field);
        return field;
      }),
    });
  }
  function addMappedRows() {
    if (!source || busy.current) return;
    try {
      const parsed = mapProjectImportSource(source);
      if (!parsed.length) throw new Error("No project details were found below the header row.");
      append(parsed);
      setLastSource(source);
      setSource(null);
      setIsMapping(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not map the file columns.");
    }
  }
  function backToMapping() {
    if (!lastSource || busy.current) return;
    setRows([]);
    setSelectedRowIds(new Set());
    setSource(lastSource);
    setPasteText(lastSource.originalRows.map((row) => row.join("\t")).join("\n"));
    setHasHeader(lastSource.hasHeader);
    setIsMapping(true);
  }
  function update(id: string, field: ProjectImportColumnId, value: string) {
    if (busy.current) return;
    const normalized = field === "status" ? normalizeProjectImportStatus(value) : field === "projectBudget" ? normalizeProjectImportBudget(value) : value;
    setRows((current) => current.map((row) => (row.id === id ? { ...row, [field]: normalized } : row)));
  }
  function addBlankRow() {
    if (busy.current) return;
    append([{ projectCode: "", projectName: "", projectBudget: "", address: "", description: "", status: "Active" }]);
    setPage(Math.ceil((rows.length + 1) / ProjectImportPageSize));
  }
  function toggleSelected(id: string, checked: boolean) {
    if (busy.current) return;
    setSelectedRowIds((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }
  function selectRows(scope: "all" | "page") {
    if (busy.current) return;
    setSelectedRowIds(new Set((scope === "all" ? rows : visibleRows).map((row) => row.id)));
    setIsSelectionMenuOpen(false);
  }
  function clearSelection() {
    if (!busy.current) {
      setSelectedRowIds(new Set());
      setIsSelectionMenuOpen(false);
    }
  }
  function removeSelected() {
    if (busy.current) return;
    setRows((current) => current.filter((row) => !selectedRowIds.has(row.id)));
    setSelectedRowIds(new Set());
  }
  function moveRow(sourceId: string, targetId: string, position: "before" | "after") {
    if (!busy.current) setRows((current) => reorderModuleImportRows(current, sourceId, targetId, position));
  }
  function pasteCell(id: string, field: ProjectImportColumnId, text: string) {
    if (busy.current) return;
    const pasted = parseClipboardRows(text);
    const startRow = rows.findIndex((row) => row.id === id);
    const startColumn = columns.findIndex((column) => column.id === field);
    if (startRow < 0 || startColumn < 0) return;
    setRows((current) => {
      const next = [...current];
      pasted.forEach((cells, offset) => {
        const index = startRow + offset;
        const row = {
          ...(next[index] ?? {
            id: crypto.randomUUID(),
            projectCode: "",
            projectName: "",
            projectBudget: "",
            address: "",
            description: "",
            status: "Active" as const,
          }),
        };
        cells.forEach((value, columnOffset) => {
          const target = columns[startColumn + columnOffset]?.id;
          if (target) Object.assign(row, {
            [target]: target === "status" ? normalizeProjectImportStatus(value)
              : target === "projectBudget" ? normalizeProjectImportBudget(value) : value,
          });
        });
        next[index] = row;
      });
      return next;
    });
  }
  async function importProjects(mode: ProjectImportMode) {
    if (busy.current || source || !canImport || !validCount) return;
    if (mode === "all-rows" && validCount !== rows.length) {
      setError("Correct invalid rows or choose Import all valid rows.");
      return;
    }
    const queue = rows.filter(
      (row, index) => !Object.keys(errors[index]).length && (mode !== "selected-valid" || selectedRowIds.has(row.id)),
    );
    if (!queue.length) return;
    busy.current = true;
    setError(null);
    setIsImportMenuOpen(false);
    const imported = new Set<string>();
    let failureReason: string | undefined;
    setProgress({ imported: 0, total: queue.length });
    try {
      for (const values of queue) {
        await createProject(values);
        imported.add(values.id);
        setProgress({ imported: imported.size, total: queue.length });
      }
    } catch (cause) {
      failureReason = cause instanceof Error ? cause.message : "Could not save the next project.";
      setError(
        `${imported.size} of ${queue.length} projects imported. ${getApiErrorMessage(cause, "Could not save the next project.")} Remaining rows are available for correction and retry.`,
      );
    } finally {
      await audit.record({ mode, rows: queue, importedCount: imported.size, failureReason });
      setRows((current) => current.filter((row) => !imported.has(row.id)));
      setSelectedRowIds((current) => new Set([...current].filter((id) => !imported.has(id))));
      try {
        if (imported.size) {
          toast.success(`${imported.size} project${imported.size === 1 ? "" : "s"} imported.`);
          await queryClient.invalidateQueries({ queryKey: ProjectMaintenanceQueryKeys.all() });
        }
      } finally {
        setProgress(null);
        busy.current = false;
      }
    }
  }
  return {
    rows,
    source,
    canGoBack: Boolean(lastSource) && !isMapping,
    backToMapping,
    isMapping,
    pasteText,
    hasHeader,
    pasteSourceText,
    errors,
    error,
    isParsing,
    progress,
    validCount,
    selectedValidCount,
    currentPage,
    errorPages,
    totalPages,
    visibleRows,
    setPage,
    reset,
    upload,
    setSourceHeader,
    setSourceMapping,
    savedMappings,
    mappingName,
    setMappingName,
    saveSourceMapping,
    applySourceMapping,
    suggestWithAssistant,
    isSuggesting,
    addMappedRows,
    update,
    importProjects,
    columns,
    columnOptions,
    toggleColumnVisibility,
    moveColumn,
    resetColumns,
    columnWidths,
    setColumnWidths,
    importTableWidth,
    selectedRowIds,
    isSelectionMenuOpen,
    setIsSelectionMenuOpen,
    isImportMenuOpen,
    setIsImportMenuOpen,
    importMode,
    setImportMode,
    isBusy,
    addBlankRow,
    toggleSelected,
    selectRows,
    clearSelection,
    removeSelected,
    moveRow,
    pasteCell,
  };
}
