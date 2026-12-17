"use client";

import {
	ModuleImportDefaultAcceptedFileExtensions,
	ModuleImportDefaultAcceptedFileLabel,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import {
  PartyImportColumnHeaders,
  PartyImportPreviewGridLabel,
} from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import { AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import {
  getModuleImportDataColumnWidth,
  ModuleImportFixedColumnsWidth,
  ModuleImportRowNumberColumnWidth,
  ModuleImportSelectionColumnWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import {
  downloadPartyImportTemplate,
  isPartyImportGridPasteTarget,
} from "@gr8books/frontend/products/books/data/parties/PartiesData";
import { usePartiesImportDialog } from "@gr8books/frontend/products/books/hooks/parties/usePartiesImportDialog";
import type { PartiesImportDialogProps } from "@gr8books/frontend/products/books/types/parties/PartiesTypes";
import { PartiesImportPreviewTableRow } from "@gr8books/frontend/products/books/ui/parties/dialogs/PartiesImportPreviewTableRow";
import {
  ModuleImportEmptyDropzone,
  ModuleImportFooter,
  ModuleImportHeaderActions,
  ModuleImportPaginationBar,
  ModuleImportProgressPanel,
  ModuleImportRowNumberHeader,
  ModuleImportSelectionHeader,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { ModuleImportDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleImportDialog";
import { ModuleImportResizableColumnHeader } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportResizableColumnHeader";
import { AlertCircle } from "lucide-react";

export function PartiesImportDialog({
  existingParties,
  initialRows,
  allowBlankAddress,
  deferEmployeePayable,
  inline = false,
  isOpen,
  onClose,
  onImportParties,
}: PartiesImportDialogProps) {
  const importDialog = usePartiesImportDialog({
    existingParties,
    initialRows,
    allowBlankAddress,
    deferEmployeePayable,
    onClose,
    onImportParties,
  });

  const title = "Import Parties";
  const description = "Upload a template or paste spreadsheet rows, review validation, then import the ready party records.";
  const progress = importDialog.progress ? <ModuleImportProgressPanel progress={importDialog.progress} /> : null;
  const actions = (
    <div className="flex flex-wrap items-center gap-3">
      <label className="flex items-center gap-2 text-sm font-medium text-darknavy">
        Uploader
        <select
          value={importDialog.uploaderMode}
          disabled={importDialog.isParsing || Boolean(importDialog.progress)}
          onChange={(event) => importDialog.setUploaderMode(event.target.value as "basic" | "detailed")}
          className="rounded-md border border-darknavy/20 bg-white px-3 py-2"
        >
          <option value="basic">Basic Uploader</option>
          <option value="detailed">Detailed Uploader</option>
        </select>
      </label>
      <ModuleImportHeaderActions
        accept={ModuleImportDefaultAcceptedFileExtensions}
        disabled={Boolean(importDialog.progress)}
        isParsing={importDialog.isParsing}
        onDownloadTemplate={() => void downloadPartyImportTemplate(importDialog.fieldOrder)}
        onFileSelect={(file) => void importDialog.handleFileUpload(file)}
      />
    </div>
  );
  const footer = (
    <ModuleImportFooter
      canImportAllRows={importDialog.canImportAllRows}
      canImportAllValid={importDialog.canImportAllValid}
      canImportSelectedValid={importDialog.canImportSelectedValid}
      importLabel="Import Parties"
      importMode={importDialog.importMode}
      isBusy={Boolean(importDialog.progress)}
      isImportMenuOpen={importDialog.isImportMenuOpen}
      selectedValidRowsCount={importDialog.validSelectedRows.length}
      totalRowsCount={importDialog.validatedRows.length}
      validRowsCount={importDialog.validRows.length}
      onCancel={onClose}
      onImport={(mode) => void importDialog.handleImport(mode)}
      onReset={importDialog.resetImportState}
      onSetImportMode={importDialog.setImportSelection}
      onToggleImportMenu={() => importDialog.setIsImportMenuOpen((isOpen) => !isOpen)}
    />
  );
  const body = (
    <div className="flex h-full min-h-0 flex-col gap-3">
      {importDialog.importError ? (
        <div className="flex gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm font-medium text-coralpink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{importDialog.importError}</span>
        </div>
      ) : null}
      {importDialog.invalidRows.length > 0 && !importDialog.progress ? (
        <label className="flex items-center gap-2 text-sm font-medium text-darknavy">
          <input type="checkbox" className="size-4 accent-darknavy" checked={importDialog.showInvalidOnly} onChange={importDialog.toggleInvalidOnly} />
          Show invalid rows only ({importDialog.invalidRows.length}).{inline ? null : " Point at a red icon to see what to fix."}
        </label>
      ) : null}

      <div
        tabIndex={0}
        onDragOver={(event) => {
          if (!importDialog.progress) event.preventDefault();
        }}
        onDrop={(event) => {
          event.preventDefault();
          if (!importDialog.progress) void importDialog.handleFileUpload(event.dataTransfer.files[0]);
        }}
        onPaste={(event) => {
          if (!isPartyImportGridPasteTarget(event.target)) {
            return;
          }

          const text = event.clipboardData.getData("text");

          if (text.trim()) {
            event.preventDefault();
            importDialog.pasteIntoPreviewGrid(text);
          }
        }}
        className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm outline-none transition focus:border-skyblue/45 focus:ring-4 focus:ring-skyblue/10"
        aria-label={PartyImportPreviewGridLabel}
      >
        <div className="min-h-36 flex-1 overflow-auto">
          <table
            className="module-import-preview-table table-fixed text-left text-sm text-darknavy"
            style={{ width: `max(100%, ${importDialog.importTableWidth}px)` }}
          >
            <colgroup>
              <col style={{ width: ModuleImportSelectionColumnWidth }} />
              <col style={{ width: ModuleImportRowNumberColumnWidth }} />
              {importDialog.fieldOrder.map((field) => (
                <col
                  key={field}
                  style={{
                    width: getModuleImportDataColumnWidth(
                      importDialog.columnWidths[field],
                      importDialog.fieldOrder.reduce((total, field) => total + importDialog.columnWidths[field], 0),
                    ),
                  }}
                />
              ))}
            </colgroup>
            <thead className="text-xs uppercase text-darknavy/55">
              <tr>
                <ModuleImportSelectionHeader
                  checked={importDialog.selectedRowIds.size > 0}
                  disabled={importDialog.visibleRows.length === 0 || Boolean(importDialog.progress)}
                  isOpen={importDialog.isSelectionMenuOpen}
                  onClearSelection={importDialog.clearRowSelection}
                  onSelectAll={() => importDialog.selectRows("all")}
                  onSelectPage={() => importDialog.selectRows("page")}
                  onToggleOpen={() => importDialog.setIsSelectionMenuOpen((isOpen) => !isOpen)}
                />
                <ModuleImportRowNumberHeader />
                {PartyImportColumnHeaders.filter((column) => importDialog.fieldOrder.includes(column.id)).map((column) => (
                  <ModuleImportResizableColumnHeader
                    key={column.id}
                    className={column.className}
                    left={column.id === importDialog.fieldOrder[0] ? ModuleImportFixedColumnsWidth : undefined}
                    width={importDialog.columnWidths[column.id]}
                    onResize={(width) => importDialog.updateColumnWidth(column.id, width)}
                  >
                    {column.label}
                  </ModuleImportResizableColumnHeader>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-darknavy/8 bg-white">
              {importDialog.visibleRows.length > 0 ? (
                importDialog.visibleRows.map((row) => (
                  <PartiesImportPreviewTableRow
                    key={row.id}
                    row={row}
                    fields={importDialog.fieldOrder}
                    isSelected={importDialog.selectedRowIds.has(row.id)}
                    showErrorText={inline}
                    onUpdateCell={importDialog.updatePreviewCell}
                    onPasteCell={importDialog.pasteIntoPreviewCell}
                    onMoveRow={importDialog.movePreviewRow}
                    onToggleSelected={importDialog.toggleRowSelection}
                  />
                ))
              ) : (
                <tr>
                  <td
                    colSpan={importDialog.fieldOrder.length + 2}
                    className="module-import-empty-cell px-3 py-10 text-center text-sm font-medium text-darknavy/45"
                  >
                    <ModuleImportEmptyDropzone
                      accept={ModuleImportDefaultAcceptedFileExtensions}
                      acceptedFileLabel={ModuleImportDefaultAcceptedFileLabel}
                      disabled={Boolean(importDialog.progress)}
                      isParsing={importDialog.isParsing}
                      maxFileSizeLabel={AppMaxFileUploadSizeLabel}
                      onFileSelect={(file) => void importDialog.handleFileUpload(file)}
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <ModuleImportPaginationBar
          currentPage={importDialog.safePreviewPage}
          invalidCount={importDialog.invalidRows.length}
          isBusy={Boolean(importDialog.progress)}
          selectedCount={importDialog.progress ? 0 : importDialog.selectedRowIds.size}
          totalRowsCount={importDialog.validatedRows.length}
          totalPages={importDialog.totalPages}
          onAddRow={importDialog.addBlankRow}
          onGoToPage={importDialog.setPreviewPage}
          onNextPage={() => importDialog.setPreviewPage((page) => Math.min(importDialog.totalPages, page + 1))}
          onPreviousPage={() => importDialog.setPreviewPage((page) => Math.max(1, page - 1))}
          onRemoveSelected={importDialog.removeSelectedRows}
        />
      </div>
    </div>
  );

  if (inline) {
    return (
      <section aria-labelledby="parties-import-title" className="mt-4 flex h-[75vh] min-h-96 flex-col gap-3 border border-black/10 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 id="parties-import-title" className="text-lg font-semibold text-darknavy">
              {title}
            </h3>
            <p className="text-sm text-darknavy/70">{description}</p>
          </div>
          {actions}
        </div>
        {progress}
        <div className="min-h-0 flex-1">{body}</div>
        {footer}
      </section>
    );
  }

  return (
    <ModuleImportDialog
      isOpen={isOpen}
      isBusy={Boolean(importDialog.progress)}
      title={title}
      titleId="parties-import-title"
      description={description}
      onClose={onClose}
      actions={actions}
      progress={progress}
      footer={footer}
    >
      {body}
    </ModuleImportDialog>
  );
}
