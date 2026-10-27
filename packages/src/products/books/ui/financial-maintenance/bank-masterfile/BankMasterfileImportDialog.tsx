"use client";

import { AlertCircle } from "lucide-react";
import {
  getModuleImportDataColumnWidth,
  ModuleImportDefaultPreviewGridLabel,
  ModuleImportRowNumberColumnWidth,
  ModuleImportSelectionColumnWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { useBankMasterfileImportDialog } from "@gr8books/frontend/products/books/hooks/financial-maintenance/bank-masterfile/useBankMasterfileImportDialog";
import { ModuleImportDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleImportDialog";
import {
  ModuleImportFooter,
  ModuleImportEmptyDropzone,
  ModuleImportHeaderActions,
  ModuleImportPaginationBar,
  ModuleImportProgressPanel,
  ModuleImportRowNumberHeader,
  ModuleImportSelectionHeader,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { ModuleImportResizableColumnHeader } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportResizableColumnHeader";

import { BankImportTemplateHeaders } from "@gr8books/frontend/products/books/constants/financial-maintenance/bank-masterfile/BankMasterfileConstants";
import type { BankMasterfileImportDialogProps } from "@gr8books/frontend/products/books/types/financial-maintenance/bank-masterfile/BankMasterfileTypes";
import { BankImportRow } from "@gr8books/frontend/products/books/ui/financial-maintenance/bank-masterfile/BankMasterfileImportPreviewTableRow";
import { downloadBankImportTemplate } from "@gr8books/frontend/products/books/data/financial-maintenance/bank-masterfile/BankMasterfileData";

export function BankMasterfileImportDialog({ existingBanks, isOpen, onClose, onImportBanks }: BankMasterfileImportDialogProps) {
  const importDialog = useBankMasterfileImportDialog({
    existingBanks,
    onClose,
    onImportBanks,
  });

  return (
    <ModuleImportDialog
      isOpen={isOpen}
      isBusy={Boolean(importDialog.progress)}
      title="Import Bank Accounts"
      titleId="bank-masterfile-import-title"
      description="Upload, validate, edit, and import bank accounts in queued batches."
      onClose={onClose}
      actions={
        <ModuleImportHeaderActions
          disabled={Boolean(importDialog.progress)}
          isParsing={importDialog.isParsing}
          onDownloadTemplate={() => void downloadBankImportTemplate()}
          onFileSelect={(file) => void importDialog.handleFileUpload(file)}
        />
      }
      progress={importDialog.progress ? <ModuleImportProgressPanel progress={importDialog.progress} /> : null}
      footer={
        <ModuleImportFooter
          canImportAllRows={importDialog.canImportAllRows}
          canImportAllValid={importDialog.canImportAllValid}
          canImportSelectedValid={importDialog.canImportSelectedValid}
          importLabel="Import Bank Accounts"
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
      }
    >
      <div className="flex h-full min-h-0 flex-col gap-3">
        {importDialog.importError ? (
          <div className="flex gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm font-medium text-coralpink">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{importDialog.importError}</span>
          </div>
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
            if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) {
              return;
            }

            const text = event.clipboardData.getData("text");
            if (text.trim()) {
              event.preventDefault();
              importDialog.pasteRows(text);
            }
          }}
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-purple-200 shadow-[0_0_0_2px_rgba(168,85,247,0.08)] outline-none focus:ring-2 focus:ring-purple-500/15"
          aria-label={ModuleImportDefaultPreviewGridLabel}
        >
          <div className="min-h-36 flex-1 overflow-auto">
            <table
              className="module-import-preview-table table-fixed text-left text-sm text-darknavy"
              style={{
                width: `max(100%, ${importDialog.importTableWidth}px)`,
              }}
            >
              <colgroup>
                <col
                  style={{
                    width: ModuleImportSelectionColumnWidth,
                  }}
                />
                <col
                  style={{
                    width: ModuleImportRowNumberColumnWidth,
                  }}
                />
                {importDialog.columnWidths.map((width, index) => (
                  <col
                    key={`${BankImportTemplateHeaders[index]}-${index}`}
                    style={{
                      width: getModuleImportDataColumnWidth(
                        width,
                        importDialog.columnWidths.reduce((total, current) => total + current, 0),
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
                  {BankImportTemplateHeaders.map((header, index) => (
                    <ModuleImportResizableColumnHeader
                      key={header}
                      width={importDialog.columnWidths[index] ?? 160}
                      onResize={(width) => importDialog.updateColumnWidth(index, width)}
                    >
                      {header}
                    </ModuleImportResizableColumnHeader>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-darknavy/8 bg-white">
                {importDialog.visibleRows.length > 0 ? (
                  importDialog.visibleRows.map((row) => (
                    <BankImportRow
                      key={row.id}
                      row={row}
                      selected={importDialog.selectedRowIds.has(row.id)}
                      disabled={Boolean(importDialog.progress)}
                      onMoveRow={importDialog.movePreviewRow}
                      onPasteCell={importDialog.pasteIntoPreviewCell}
                      onToggle={importDialog.toggleRow}
                      onUpdate={importDialog.updateCell}
                    />
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={BankImportTemplateHeaders.length + 2}
                      className="module-import-empty-cell px-3 py-10 text-center font-medium text-darknavy/45"
                    >
                      <ModuleImportEmptyDropzone
                        disabled={Boolean(importDialog.progress)}
                        isParsing={importDialog.isParsing}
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
    </ModuleImportDialog>
  );
}
