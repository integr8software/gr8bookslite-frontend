"use client";

import { AlertCircle } from "lucide-react";
import { ResponsibilityCenterImportFields, ResponsibilityCenterImportHeaders } from "@gr8books/frontend/products/books/constants/financial-maintenance/responsibility-center/ResponsibilityCenterConstants";
import { downloadResponsibilityCenterImportTemplate } from "@gr8books/frontend/products/books/data/financial-maintenance/responsibility-center/ResponsibilityCenterImportData";
import { useResponsibilityCenterImportDialog } from "@gr8books/frontend/products/books/hooks/financial-maintenance/responsibility-center/useResponsibilityCenterImportDialog";
import type { ResponsibilityCenter, ResponsibilityCenterClassification, ResponsibilityCenterFormValues, ResponsibilityCenterTypeOption } from "@gr8books/frontend/products/books/types/financial-maintenance/responsibility-center/ResponsibilityCenterTypes";
import { getModuleImportDataColumnWidth, ModuleImportFixedColumnsWidth, ModuleImportRowNumberColumnWidth, ModuleImportSelectionColumnWidth } from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { ModuleImportDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleImportDialog";
import { ModuleDataEntryColumnSettingsButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryColumnSettings";
import {
  ModuleImportEmptyDropzone, ModuleImportFooter, ModuleImportHeaderActions, ModuleImportPaginationBar,
  ModuleImportProgressPanel, ModuleImportRowNumberHeader, ModuleImportSelectionHeader,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { ModuleImportResizableColumnHeader } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportResizableColumnHeader";
import { ResponsibilityCenterImportPreviewRow } from "@gr8books/frontend/products/books/ui/financial-maintenance/responsibility-center/ResponsibilityCenterImportPreviewRow";

export function ResponsibilityCenterImportDialog({ centers, classifications, types, isOpen, onClose, onImportCenter, onImported }: {
  centers: ResponsibilityCenter[];
  classifications: ResponsibilityCenterClassification[];
  types: ResponsibilityCenterTypeOption[];
  isOpen: boolean;
  onClose: () => void;
  onImportCenter: (values: ResponsibilityCenterFormValues) => Promise<ResponsibilityCenter>;
  onImported: () => void;
}) {
  const dialog = useResponsibilityCenterImportDialog({ centers, classifications, types, onClose, onImportCenter, onImported });
  return <ModuleImportDialog
    isOpen={isOpen}
    isBusy={Boolean(dialog.progress)}
    title="Import Responsibility Centers"
    titleId="responsibility-center-import-title"
    description="Upload a template, paste rows, or focus a column header and paste Excel cells. Parent centers must appear before their children."
    onClose={onClose}
    actions={<div className="flex flex-wrap items-center gap-3"><ModuleDataEntryColumnSettingsButton
      columns={dialog.previewColumns.options} menuZIndex={150}
      onMoveColumn={dialog.previewColumns.move} onResetColumns={dialog.previewColumns.reset}
      onToggleColumnVisibility={dialog.previewColumns.toggle}
    /><ModuleImportHeaderActions
      disabled={Boolean(dialog.progress)}
      isParsing={dialog.isParsing}
      onDownloadTemplate={() => void downloadResponsibilityCenterImportTemplate(classifications, types, centers)}
      onFileSelect={(file) => void dialog.handleFileUpload(file)}
    /></div>}
    progress={dialog.progress ? <ModuleImportProgressPanel progress={dialog.progress} /> : null}
    footer={<ModuleImportFooter
      canImportAllRows={dialog.validatedRows.length > 0 && !dialog.progress}
      canImportAllValid={dialog.validRows.length > 0 && !dialog.progress}
      canImportSelectedValid={dialog.validSelectedRows.length > 0 && !dialog.progress}
      importLabel="Import Centers"
      importMode={dialog.importMode}
      isBusy={Boolean(dialog.progress)}
      isImportMenuOpen={dialog.isImportMenuOpen}
      selectedValidRowsCount={dialog.validSelectedRows.length}
      totalRowsCount={dialog.validatedRows.length}
      validRowsCount={dialog.validRows.length}
      onCancel={onClose}
      onImport={(mode) => void dialog.handleImport(mode)}
      onReset={dialog.resetImportState}
      onSetImportMode={(mode) => { dialog.setImportMode(mode); dialog.setIsImportMenuOpen(false); }}
      onToggleImportMenu={() => dialog.setIsImportMenuOpen((open) => !open)}
    />}
  >
    <div className="flex h-full min-h-0 flex-col gap-3">
      {dialog.importError ? <div className="flex gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm font-medium text-coralpink"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span>{dialog.importError}</span></div> : null}
      <div
        tabIndex={0}
        onDragOver={(event) => { if (!dialog.progress) event.preventDefault(); }}
        onDrop={(event) => { event.preventDefault(); if (!dialog.progress) void dialog.handleFileUpload(event.dataTransfer.files[0]); }}
        onPaste={(event) => {
          if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLTextAreaElement) return;
          const text = event.clipboardData.getData("text");
          if (text.trim()) { event.preventDefault(); dialog.pasteIntoPreviewGrid(text); }
        }}
        className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm outline-none focus:ring-4 focus:ring-skyblue/10"
        aria-label="Responsibility center import preview. Paste copied Excel rows here."
      >
        <div className="min-h-36 flex-1 overflow-auto">
          <table className="module-import-preview-table table-fixed text-left text-sm text-darknavy" style={{ width: `max(100%, ${dialog.importTableWidth}px)` }}>
            <colgroup>
              <col style={{ width: ModuleImportSelectionColumnWidth }} /><col style={{ width: ModuleImportRowNumberColumnWidth }} />
              {dialog.previewFields.map((field) => <col key={field} style={{ width: getModuleImportDataColumnWidth(dialog.columnWidths[ResponsibilityCenterImportFields.indexOf(field)], dialog.previewFields.reduce((total, current) => total + dialog.columnWidths[ResponsibilityCenterImportFields.indexOf(current)], 0)) }} />)}
            </colgroup>
            <thead className="text-xs uppercase text-darknavy/55"><tr>
              <ModuleImportSelectionHeader
                checked={dialog.selectedRowIds.size > 0}
                disabled={!dialog.visibleRows.length || Boolean(dialog.progress)}
                isOpen={dialog.isSelectionMenuOpen}
                onClearSelection={() => dialog.setSelectedRowIds(new Set())}
                onSelectAll={() => dialog.selectRows("all")}
                onSelectPage={() => dialog.selectRows("page")}
                onToggleOpen={() => dialog.setIsSelectionMenuOpen((open) => !open)}
              />
              <ModuleImportRowNumberHeader />
              {dialog.previewFields.map((field, index) => <ModuleImportResizableColumnHeader
                key={field}
                left={index === 0 ? ModuleImportFixedColumnsWidth : undefined}
                width={dialog.columnWidths[ResponsibilityCenterImportFields.indexOf(field)]}
                onResize={(width) => dialog.updateColumnWidth(ResponsibilityCenterImportFields.indexOf(field), width)}
                onPaste={(text) => dialog.pasteIntoPreviewColumn(field, text)}
              >{ResponsibilityCenterImportHeaders[ResponsibilityCenterImportFields.indexOf(field)]}</ModuleImportResizableColumnHeader>)}
            </tr></thead>
            <tbody className="divide-y divide-darknavy/8 bg-white">
              {dialog.visibleRows.length ? dialog.visibleRows.map((row) => <ResponsibilityCenterImportPreviewRow
                key={row.id} row={row} fields={dialog.previewFields} selected={dialog.selectedRowIds.has(row.id)}
                onUpdate={dialog.updatePreviewCell} onPasteCell={dialog.pasteIntoPreviewCell}
                onToggle={dialog.toggleRowSelection} onMoveRow={dialog.movePreviewRow}
              />) : <tr><td colSpan={dialog.previewFields.length + 2} className="module-import-empty-cell px-3 py-10 text-center text-sm font-medium text-darknavy/45"><ModuleImportEmptyDropzone
                disabled={Boolean(dialog.progress)} isParsing={dialog.isParsing}
                onFileSelect={(file) => void dialog.handleFileUpload(file)}
              /></td></tr>}
            </tbody>
          </table>
        </div>
        <ModuleImportPaginationBar
          currentPage={dialog.safePreviewPage} invalidCount={dialog.invalidRows.length}
          isBusy={Boolean(dialog.progress)} selectedCount={dialog.selectedRowIds.size}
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
