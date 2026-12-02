"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { AppMaxFileUploadSizeBytes } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ModuleImportDefaultPreviewPageSize, ModuleImportFixedColumnsWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { ApproverSetupImportColumns, ApproverSetupImportFields, type ApproverSetupImportField } from "@gr8books/frontend/products/books/constants/approval-management/ApproverSetupImportConstants";
import { blankApproverSetupImportValues, emptyApproverSetupImportMapping, parseApproverSetupImportRows, readApproverSetupImportFile, suggestApproverSetupImportMapping, type ApproverSetupImportMapping, type ApproverSetupImportRow } from "@gr8books/frontend/products/books/data/approval-management/ApproverSetupImportData";
import { parseResponsibilityCenterImportCells } from "@gr8books/frontend/products/books/data/financial-maintenance/responsibility-center/ResponsibilityCenterImportData";
import type { ApproverSetupModuleOption, ApproverSetupRecord, ApproverSetupUser } from "@gr8books/frontend/products/books/types/system-administration/user-management/approver-setup/ApproverSetupTypes";
import { validateApproverSetupImportRows } from "@gr8books/frontend/products/books/validations/system-administration/approval-management/ApproverSetupImportValidation";
import type { CreateApproverSetupDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import { acquireModuleActionLock } from "@gr8books/frontend/shared/hooks/module/ModuleActionLock";
import { useModuleImportPreviewColumns } from "@gr8books/frontend/shared/hooks/module/useModuleImportPreviewColumns";
import type { ModuleImportMode, ModuleImportProgress } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { clampImportColumnWidth } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportResizableColumnHeader";
import { reorderModuleImportRows } from "@gr8books/frontend/shared/utils/module-import.util";

const isBlank = (row: ApproverSetupImportRow) => ApproverSetupImportFields.every((field) => field === "status" || !row.values[field].trim());
const makeRow = (rowNumber: number): ApproverSetupImportRow => ({ id: `approver-import-${crypto.randomUUID()}`, rowNumber, values: blankApproverSetupImportValues() });
const positionalMapping = () => Object.fromEntries(ApproverSetupImportFields.map((field, index) => [field, index])) as ApproverSetupImportMapping;

export function useApproverSetupImportDialog({ records, users, modules, onClose, onImportAssignment }: {
  records: ApproverSetupRecord[];
  users: ApproverSetupUser[];
  modules: ApproverSetupModuleOption[];
  onClose: () => void;
  onImportAssignment: (payload: CreateApproverSetupDto) => Promise<ApproverSetupRecord>;
}) {
  const [previewRows, setPreviewRows] = useState<ApproverSetupImportRow[]>([]);
  const [selectedRowIds, setSelectedRowIds] = useState<Set<string>>(() => new Set());
  const [pristineRowIds, setPristineRowIds] = useState<Set<string>>(() => new Set());
  const [previewPage, setPreviewPage] = useState(1);
  const [columnWidths, setColumnWidths] = useState(() => ApproverSetupImportFields.map(() => 180));
  const [sourceRows, setSourceRows] = useState<string[][]>([]);
  const [stagedRowIds, setStagedRowIds] = useState<string[]>([]);
  const [sourceName, setSourceName] = useState("");
  const [mapping, setMapping] = useState<ApproverSetupImportMapping>(emptyApproverSetupImportMapping);
  const [hasHeader, setHasHeader] = useState(true);
  const [importMode, setImportMode] = useState<ModuleImportMode>("all-rows");
  const [isImportMenuOpen, setIsImportMenuOpen] = useState(false);
  const [isSelectionMenuOpen, setIsSelectionMenuOpen] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [progress, setProgress] = useState<ModuleImportProgress | null>(null);
  const [notice, setNotice] = useState("");
  const previewColumns = useModuleImportPreviewColumns(ApproverSetupImportColumns.map(({ id, label }) => ({ id, label })), ["approvers", "moduleScope"]);
  const previewFields = previewColumns.columns.map((column) => column.id);
  const validatedRows = useMemo(() => validateApproverSetupImportRows(previewRows, records, users, modules), [previewRows, records, users, modules]);
  const nonBlankRows = validatedRows.filter((row) => !isBlank(row));
  const validRows = nonBlankRows.filter((row) => !row.error);
  const validSelectedRows = validRows.filter((row) => selectedRowIds.has(row.id));
  const invalidRows = nonBlankRows.filter((row) => row.error && !pristineRowIds.has(row.id));
  const totalPages = Math.max(1, Math.ceil(previewRows.length / ModuleImportDefaultPreviewPageSize));
  const safePreviewPage = Math.min(previewPage, totalPages);
  const visibleRows = validatedRows.slice((safePreviewPage - 1) * ModuleImportDefaultPreviewPageSize, safePreviewPage * ModuleImportDefaultPreviewPageSize)
    .map((row) => pristineRowIds.has(row.id) ? { ...row, error: "" } : row);
  const importTableWidth = ModuleImportFixedColumnsWidth + previewFields.reduce((total, field) => total + columnWidths[ApproverSetupImportFields.indexOf(field)], 0) + 270;

  function appendSource(rows: string[][], name: string) {
    const parsed = rows.filter((row) => row.some((cell) => cell.trim()));
    if (!parsed.length) { setNotice("No approver assignments were found."); return; }
    const suggested = suggestApproverSetupImportMapping(parsed[0]);
    const header = Object.values(suggested).filter((index) => index >= 0).length >= 2;
    const nextMapping = header ? suggested : positionalMapping();
    const nextRows = parseApproverSetupImportRows(parsed, nextMapping, header);
    setSourceRows(parsed); setSourceName(name); setHasHeader(header); setMapping(nextMapping);
    setStagedRowIds(nextRows.map((row) => row.id));
    setPreviewRows((current) => [...current, ...nextRows].map((row, index) => ({ ...row, rowNumber: index + 1 })));
    setPreviewPage(Math.max(1, Math.ceil((previewRows.length + nextRows.length) / ModuleImportDefaultPreviewPageSize)));
    setSelectedRowIds(new Set());
    setNotice(header ? "Headers mapped. Review the grid and adjust mappings if needed." : "Rows added by column position. Use header mapping if the first row contains headers.");
  }

  async function handleFileUpload(file?: File) {
    if (!file || progress) return;
    if (!file.size || file.size > AppMaxFileUploadSizeBytes) { setNotice("Choose a nonempty file within the upload size limit."); return; }
    setIsParsing(true);
    try { appendSource(await readApproverSetupImportFile(file), file.name); }
    catch (error) { setNotice(error instanceof Error ? error.message : "Could not read the file."); }
    finally { setIsParsing(false); }
  }

  function pasteIntoPreviewGrid(text: string) {
    if (progress || !text.trim()) return;
    appendSource(parseResponsibilityCenterImportCells(text), "Pasted data");
  }

  function applyMapping(nextMapping = mapping, nextHasHeader = hasHeader) {
    if (!sourceRows.length) return;
    const parsed = parseApproverSetupImportRows(sourceRows, nextMapping, nextHasHeader);
    const staged = new Set(stagedRowIds);
    setPreviewRows((current) => {
      const first = current.findIndex((row) => staged.has(row.id));
      const remaining = current.filter((row) => !staged.has(row.id));
      remaining.splice(first < 0 ? remaining.length : first, 0, ...parsed);
      return remaining.map((row, index) => ({ ...row, rowNumber: index + 1 }));
    });
    setStagedRowIds(parsed.map((row) => row.id));
    setSelectedRowIds(new Set());
    setNotice("Column mapping applied. Review matches and validation in the grid.");
  }

  async function suggestWithAssistant() {
    if (!hasHeader || !sourceRows.length || isSuggesting) return;
    setIsSuggesting(true);
    const suggested = suggestApproverSetupImportMapping(sourceRows[0]);
    try {
      const response = await ApiClient.post<{ assistance: "ai" | "rules"; mapping: Array<ApproverSetupImportField | null> }>("/approver-setups/import/analyze", { headers: sourceRows[0] });
      const next = { ...suggested };
      const used = new Set(Object.values(next).filter((index) => index >= 0));
      response.data.mapping.forEach((field, index) => {
        if (field && ApproverSetupImportFields.includes(field) && next[field] < 0 && !used.has(index)) { next[field] = index; used.add(index); }
      });
      setMapping(next); applyMapping(next, true);
      setNotice(response.data.assistance === "ai" ? "AI mapped headers. Review all matches before importing." : "Known headers mapped. Review all matches before importing.");
    } catch { setMapping(suggested); applyMapping(suggested, true); setNotice("AI mapping is unavailable. Review the suggested headers or map them manually."); }
    finally { setIsSuggesting(false); }
  }

  function updatePreviewCell(rowId: string, field: ApproverSetupImportField, value: string) {
    setPreviewRows((rows) => rows.map((row) => row.id === rowId ? { ...row, values: { ...row.values, [field]: value } } : row));
    setPristineRowIds((current) => new Set([...current].filter((id) => id !== rowId)));
    setNotice("");
  }
  function pasteIntoPreviewCell(rowId: string, field: ApproverSetupImportField, text: string) { pasteCells(rowId, field, text); }
  function pasteIntoPreviewColumn(field: ApproverSetupImportField, text: string) { pasteCells(null, field, text); }
  function pasteCells(rowId: string | null, field: ApproverSetupImportField, text: string) {
    if (progress || !text.trim()) return;
    const normalized = text.replace(/\r\n?/g, "\n");
    const cells = normalized.includes("\n") && !normalized.includes("\t")
      ? normalized.split("\n").map((value) => [value.trim()])
      : rowId === null && !normalized.includes("\t") ? [[normalized.trim()]] : parseResponsibilityCenterImportCells(text);
    if (normalized.endsWith("\n") && cells.length > 1 && cells.at(-1)?.every((value) => !value)) cells.pop();
    const startColumn = previewFields.indexOf(field);
    const startRow = rowId === null ? 0 : previewRows.findIndex((row) => row.id === rowId);
    if (startRow < 0 || startColumn < 0) return;
    setPreviewRows((rows) => {
      const next = [...rows];
      cells.forEach((pastedRow, rowOffset) => {
        const index = startRow + rowOffset;
        const row = next[index] ?? makeRow(index + 1);
        const values = { ...row.values };
        pastedRow.forEach((value, columnOffset) => {
          const target = previewFields[startColumn + columnOffset];
          if (target) values[target] = value;
        });
        next[index] = { ...row, values };
      });
      return next;
    });
    setPristineRowIds((current) => new Set([...current].filter((id) => !previewRows.slice(startRow, startRow + cells.length).some((row) => row.id === id))));
    setNotice("");
  }

  function addBlankRow() {
    const row = makeRow(previewRows.length + 1);
    setPreviewRows((current) => [...current, row]);
    setPristineRowIds((current) => new Set(current).add(row.id));
    setPreviewPage(Math.ceil((previewRows.length + 1) / ModuleImportDefaultPreviewPageSize));
  }
  function removeSelectedRows() {
    setPreviewRows((rows) => rows.filter((row) => !selectedRowIds.has(row.id)).map((row, index) => ({ ...row, rowNumber: index + 1 })));
    if (stagedRowIds.some((id) => selectedRowIds.has(id))) { setSourceRows([]); setStagedRowIds([]); setSourceName(""); }
    setSelectedRowIds(new Set());
  }
  function toggleRowSelection(rowId: string, selected: boolean) {
    setSelectedRowIds((current) => { const next = new Set(current); if (selected) next.add(rowId); else next.delete(rowId); return next; });
  }
  function selectRows(scope: "all" | "page") {
    setSelectedRowIds((current) => new Set([...current, ...(scope === "all" ? validatedRows : visibleRows).map((row) => row.id)]));
    setIsSelectionMenuOpen(false);
  }
  function movePreviewRow(sourceRowId: string, targetRowId: string, position: "before" | "after") {
    setPreviewRows((rows) => reorderModuleImportRows(rows, sourceRowId, targetRowId, position).map((row, index) => ({ ...row, rowNumber: index + 1 })));
  }
  function updateColumnWidth(index: number, width: number) {
    setColumnWidths((current) => current.map((value, currentIndex) => currentIndex === index ? clampImportColumnWidth(width) : value));
  }
  function reset() {
    if (progress) return;
    setPreviewRows([]); setSelectedRowIds(new Set()); setPristineRowIds(new Set()); setPreviewPage(1);
    setSourceRows([]); setStagedRowIds([]); setSourceName(""); setMapping(emptyApproverSetupImportMapping());
    setImportMode("all-rows"); setIsImportMenuOpen(false); setIsSelectionMenuOpen(false); setNotice("");
  }

  async function handleImport(mode: ModuleImportMode) {
    const release = acquireModuleActionLock("approval-management:approver-setup:import");
    if (!release) return;
    try {
      const rows = mode === "selected-valid" ? validSelectedRows : mode === "all-valid" ? validRows : nonBlankRows;
      if (mode === "all-rows" && rows.some((row) => row.error)) { setPristineRowIds(new Set()); setNotice("Fix or remove invalid rows before importing. No rows were imported."); return; }
      if (!rows.length || progress || isParsing) { setNotice("Select at least one valid row to import."); return; }
      setProgress({ imported: 0, total: rows.length }); setNotice("");
      const savedIds = new Set<string>();
      let failure = "";
      for (const row of rows) {
        if (!row.payload) continue;
        try { await onImportAssignment(row.payload); savedIds.add(row.id); setProgress({ imported: savedIds.size, total: rows.length }); }
        catch (error) { failure = error instanceof Error ? error.message : "Could not create approver setup."; break; }
      }
      if (savedIds.size) {
        setPreviewRows((current) => current.filter((row) => !savedIds.has(row.id)).map((row, index) => ({ ...row, rowNumber: index + 1 })));
        if (stagedRowIds.some((id) => savedIds.has(id))) { setSourceRows([]); setStagedRowIds([]); setSourceName(""); }
        setSelectedRowIds(new Set()); setPreviewPage(1);
        toast.success(`${savedIds.size} approver ${savedIds.size === 1 ? "setup" : "setups"} imported.`);
      }
      if (failure) setNotice(`${savedIds.size} imported. ${failure}`);
      else if (previewRows.every((row) => savedIds.has(row.id) || isBlank(row))) onClose();
    } finally { setProgress(null); release(); }
  }

  return {
    addBlankRow, applyMapping, columnWidths, handleFileUpload, handleImport, hasHeader, importMode, importTableWidth,
    invalidRows, isImportMenuOpen, isParsing, isSelectionMenuOpen, isSuggesting, mapping, movePreviewRow,
    nonBlankRows, notice, pasteIntoPreviewCell, pasteIntoPreviewColumn, pasteIntoPreviewGrid, previewColumns,
    previewFields, previewPage, previewRows, progress, removeSelectedRows, reset, safePreviewPage, selectRows,
    selectedRowIds, setHasHeader, setImportMode, setIsImportMenuOpen, setIsSelectionMenuOpen, setMapping,
    setPreviewPage, setSelectedRowIds, sourceName, sourceRows, suggestWithAssistant, toggleRowSelection,
    totalPages, updateColumnWidth, updatePreviewCell, validRows, validSelectedRows, validatedRows, visibleRows,
  };
}
