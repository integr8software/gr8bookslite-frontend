"use client";

import { AlertCircle, Sparkles } from "lucide-react";
import { ApproverSetupImportColumns, ApproverSetupImportFields } from "@gr8books/frontend/products/books/constants/approval-management/ApproverSetupImportConstants";
import { downloadApproverSetupImportTemplate } from "@gr8books/frontend/products/books/data/approval-management/ApproverSetupImportData";
import { useApproverSetupImportDialog } from "@gr8books/frontend/products/books/hooks/approval-management/useApproverSetupImportDialog";
import type { ApproverSetupModuleOption, ApproverSetupRecord, ApproverSetupUser } from "@gr8books/frontend/products/books/types/system-administration/user-management/approver-setup/ApproverSetupTypes";
import type { CreateApproverSetupDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { ModuleImportFixedColumnsWidth, ModuleImportRowNumberColumnWidth, ModuleImportSelectionColumnWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { ModuleDataEntryColumnSettingsButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryColumnSettings";
import { ModuleImportDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleImportDialog";
import { ModuleImportEmptyDropzone, ModuleImportFooter, ModuleImportHeaderActions, ModuleImportPaginationBar, ModuleImportProgressPanel, ModuleImportRowNumberHeader, ModuleImportSelectionHeader } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { ModuleImportResizableColumnHeader } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportResizableColumnHeader";
import { ApproverSetupImportPreviewRow } from "./ApproverSetupImportPreviewRow";

export function ApproverSetupImportDialog({ isOpen, onClose, onImportAssignment, records, users, modules }: {
  isOpen: boolean;
  onClose: () => void;
  onImportAssignment: (payload: CreateApproverSetupDto) => Promise<ApproverSetupRecord>;
  records: ApproverSetupRecord[];
  users: ApproverSetupUser[];
  modules: ApproverSetupModuleOption[];
}) {
  const dialog = useApproverSetupImportDialog({ records, users, modules, onClose, onImportAssignment });
  const busy = Boolean(dialog.progress);
  return <ModuleImportDialog
    isOpen={isOpen}
    isBusy={busy}
    title="Import Approver Setups"
    titleId="approver-setup-import-title"
    description="Upload a template, paste rows into the grid, or focus a column header and paste Excel cells. Review user and module matches before importing."
    onClose={onClose}
    actions={<div className="flex flex-wrap items-center gap-3"><ModuleDataEntryColumnSettingsButton
      columns={dialog.previewColumns.options} menuZIndex={150}
      onMoveColumn={dialog.previewColumns.move} onResetColumns={dialog.previewColumns.reset}
      onToggleColumnVisibility={dialog.previewColumns.toggle}
    /><ModuleImportHeaderActions
      disabled={busy} isParsing={dialog.isParsing}
      onDownloadTemplate={() => void downloadApproverSetupImportTemplate(users, modules)}
      onFileSelect={(file) => void dialog.handleFileUpload(file)}
    /></div>}
    progress={dialog.progress ? <ModuleImportProgressPanel progress={dialog.progress} /> : null}
    footer={<ModuleImportFooter
      canImportAllRows={dialog.nonBlankRows.length > 0 && !busy}
      canImportAllValid={dialog.validRows.length > 0 && !busy}
      canImportSelectedValid={dialog.validSelectedRows.length > 0 && !busy}
      importLabel="Import Approvers"
      importMode={dialog.importMode}
      isBusy={busy}
      isImportMenuOpen={dialog.isImportMenuOpen}
      selectedValidRowsCount={dialog.validSelectedRows.length}
      totalRowsCount={dialog.nonBlankRows.length}
      validRowsCount={dialog.validRows.length}
      onCancel={onClose}
      onImport={(mode) => void dialog.handleImport(mode)}
      onReset={dialog.reset}
      onSetImportMode={(mode) => { dialog.setImportMode(mode); dialog.setIsImportMenuOpen(false); }}
      onToggleImportMenu={() => dialog.setIsImportMenuOpen((open) => !open)}
    />}
  >
    <div className="flex h-full min-h-0 flex-col gap-3">
      {dialog.notice ? <div role="status" className="flex gap-2 rounded-md border border-skyblue/20 bg-skyblue/8 px-3 py-2 text-sm font-medium text-darknavy"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span>{dialog.notice}</span></div> : null}
      {dialog.sourceRows.length > 0 ? <div className="rounded-lg border border-darknavy/10 bg-white px-3 py-2 text-xs text-darknavy">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold">{dialog.sourceName} column mapping</span>
          <label className="inline-flex items-center gap-1.5"><input type="checkbox" checked={dialog.hasHeader} disabled={busy} onChange={(event) => dialog.setHasHeader(event.target.checked)} />First row contains headers</label>
          <button type="button" disabled={!dialog.hasHeader || dialog.isSuggesting || busy} onClick={() => void dialog.suggestWithAssistant()} className="inline-flex h-8 items-center gap-1 rounded-md border border-purple-300 px-2 font-semibold text-purple-600 disabled:opacity-45"><Sparkles className="h-3.5 w-3.5" />{dialog.isSuggesting ? "Mapping…" : "AI Map Headers"}</button>
          <button type="button" disabled={busy} onClick={() => dialog.applyMapping()} className="h-8 rounded-md bg-darknavy px-3 font-semibold text-white">Apply Mapping</button>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{ApproverSetupImportColumns.map((column) => <label key={column.id} className="grid gap-1 font-medium"><span>{column.label}</span><select value={dialog.mapping[column.id]} disabled={busy} onChange={(event) => dialog.setMapping((current) => ({ ...current, [column.id]: Number(event.target.value) }))} className="h-8 rounded border border-darknavy/15 bg-white px-2"><option value={-1}>Not mapped</option>{(dialog.sourceRows[0] ?? []).map((value, index) => <option key={index} value={index}>{dialog.hasHeader ? value || `Column ${index + 1}` : `Column ${index + 1}`}</option>)}</select></label>)}</div>
      </div> : null}
      <div
        tabIndex={0}
        onDragOver={(event) => { if (!busy) event.preventDefault(); }}
        onDrop={(event) => { event.preventDefault(); if (!busy) void dialog.handleFileUpload(event.dataTransfer.files[0]); }}
        onPaste={(event) => {
          if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLTextAreaElement) return;
          const text = event.clipboardData.getData("text");
          if (text.trim()) { event.preventDefault(); dialog.pasteIntoPreviewGrid(text); }
        }}
        className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm outline-none focus:ring-4 focus:ring-skyblue/10"
        aria-label="Approver setup import preview. Paste copied Excel rows here."
      >
        <div className="min-h-36 flex-1 overflow-auto">
          <table className="module-import-preview-table table-fixed text-left text-sm text-darknavy" style={{ width: `max(100%, ${dialog.importTableWidth}px)` }}>
            <colgroup><col style={{ width: ModuleImportSelectionColumnWidth }} /><col style={{ width: ModuleImportRowNumberColumnWidth }} />
              {dialog.previewFields.map((field) => <col key={field} style={{ width: dialog.columnWidths[ApproverSetupImportFields.indexOf(field)] }} />)}<col style={{ width: 270 }} />
            </colgroup>
            <thead className="text-xs uppercase text-darknavy/55"><tr>
              <ModuleImportSelectionHeader
                checked={dialog.selectedRowIds.size > 0} disabled={!dialog.visibleRows.length || busy}
                isOpen={dialog.isSelectionMenuOpen}
                onClearSelection={() => dialog.setSelectedRowIds(new Set())}
                onSelectAll={() => dialog.selectRows("all")}
                onSelectPage={() => dialog.selectRows("page")}
                onToggleOpen={() => dialog.setIsSelectionMenuOpen((open) => !open)}
              />
              <ModuleImportRowNumberHeader />
              {dialog.previewFields.map((field, index) => <ModuleImportResizableColumnHeader
                key={field} left={index === 0 ? ModuleImportFixedColumnsWidth : undefined}
                width={dialog.columnWidths[ApproverSetupImportFields.indexOf(field)]}
                onResize={(width) => dialog.updateColumnWidth(ApproverSetupImportFields.indexOf(field), width)}
                onPaste={(text) => dialog.pasteIntoPreviewColumn(field, text)}
              >{ApproverSetupImportColumns[ApproverSetupImportFields.indexOf(field)].label}</ModuleImportResizableColumnHeader>)}
              <th className="module-import-preview-header sticky top-0 z-30 h-12 px-3">Validation / Match</th>
            </tr></thead>
            <tbody className="divide-y divide-darknavy/8 bg-white">{dialog.visibleRows.length ? dialog.visibleRows.map((row) => <ApproverSetupImportPreviewRow
              key={row.id} row={row} fields={dialog.previewFields} selected={dialog.selectedRowIds.has(row.id)}
              onUpdate={dialog.updatePreviewCell} onPasteCell={dialog.pasteIntoPreviewCell}
              onToggle={dialog.toggleRowSelection} onMoveRow={dialog.movePreviewRow}
            />) : <tr><td colSpan={dialog.previewFields.length + 3} className="module-import-empty-cell px-3 py-10 text-center text-sm font-medium text-darknavy/45"><ModuleImportEmptyDropzone
              disabled={busy} isParsing={dialog.isParsing} onFileSelect={(file) => void dialog.handleFileUpload(file)}
            /></td></tr>}</tbody>
          </table>
        </div>
        <ModuleImportPaginationBar
          currentPage={dialog.safePreviewPage} invalidCount={dialog.invalidRows.length}
          isBusy={busy} selectedCount={dialog.selectedRowIds.size}
          totalRowsCount={dialog.validatedRows.length} totalPages={dialog.totalPages}
          onAddRow={dialog.addBlankRow} onGoToPage={dialog.setPreviewPage}
          onNextPage={() => dialog.setPreviewPage((page) => Math.min(dialog.totalPages, page + 1))}
          onPreviousPage={() => dialog.setPreviewPage((page) => Math.max(1, page - 1))}
          onRemoveSelected={dialog.removeSelectedRows}
        />
      </div>
    </div>
  </ModuleImportDialog>;
}
