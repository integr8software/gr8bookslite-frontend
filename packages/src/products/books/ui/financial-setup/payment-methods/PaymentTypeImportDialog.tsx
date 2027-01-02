"use client";

import { PaymentTypeImportTemplateHeaders } from "@gr8books/frontend/products/books/constants/financial-setup/payment-methods/PaymentTypeConstants";
import { useImportHeaderMapping } from "@gr8books/frontend/shared/hooks/module/useImportHeaderMapping";
import { ImportHeaderMappingFooter, ImportHeaderMappingPanel, ImportPreviewHeading } from "@gr8books/frontend/shared/ui/modules/imports/ImportHeaderMappingPanel";

import { AlertCircle } from "lucide-react";
import {
  getModuleImportDataColumnWidth,
  ModuleImportDefaultPreviewGridLabel,
  ModuleImportFixedColumnsWidth,
  ModuleImportRowNumberColumnWidth,
  ModuleImportSelectionColumnWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import {
  PaymentTypeImportColumnHeaders,
  PaymentTypeImportFieldOrder,
  PaymentTypeImportPreviewColumnCount,
} from "@gr8books/frontend/products/books/constants/financial-setup/payment-methods/PaymentTypeConstants";
import {
  downloadPaymentTypeImportTemplate,
  isPaymentTypeImportGridPasteTarget,
} from "@gr8books/frontend/products/books/data/financial-setup/payment-methods/PaymentTypeData";
import { usePaymentTypeImportDialog } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-methods/usePaymentTypeImportDialog";
import type { PaymentTypeImportDialogProps } from "@gr8books/frontend/products/books/types/financial-setup/payment-methods/PaymentTypeTypes";
import { ModuleDataEntryColumnSettingsButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryColumnSettings";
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
import { PaymentTypeImportPreviewTableRow } from "@gr8books/frontend/products/books/ui/financial-setup/payment-methods/PaymentTypeImportPreviewTableRow";

export function PaymentTypeImportDialog({ existingPaymentTypes, isOpen, onClose, onImportPaymentTypes }: PaymentTypeImportDialogProps) {
  const importDialog = usePaymentTypeImportDialog({
    existingPaymentTypes,
    onClose,
    onImportPaymentTypes,
  });

  const headerMapping = useImportHeaderMapping({ moduleKey: "payment-type", fields: PaymentTypeImportTemplateHeaders, isOpen, onBackToMapping: importDialog.resetImportState, onMappedFile: (file, originalName) => importDialog.handleFileUpload(file, originalName) });
  return (
    <ModuleImportDialog
      isOpen={isOpen}
      isBusy={Boolean(importDialog.progress)}
      title="Import Payment Types"
      titleId="payment-type-import-title"
      description="Upload, validate, edit, and import data in queued batches."
      onClose={onClose}
      actions={headerMapping.isMapping ? null : (<div className="flex flex-wrap items-center gap-3">
          <ModuleDataEntryColumnSettingsButton
            columns={importDialog.previewColumns.options}
            menuZIndex={150}
            onMoveColumn={importDialog.previewColumns.move}
            onResetColumns={importDialog.previewColumns.reset}
            onToggleColumnVisibility={importDialog.previewColumns.toggle}
          />
          <ModuleImportHeaderActions
          disabled={Boolean(importDialog.progress)}
          isParsing={importDialog.isParsing}

          onFileSelect={(file) => void headerMapping.openFile(file)}
          />
        </div>)}
      progress={importDialog.progress ? <ModuleImportProgressPanel progress={importDialog.progress} /> : null}
      footer={headerMapping.isMapping ? <ImportHeaderMappingFooter mapping={headerMapping} onCancel={onClose} importLabel="Import Payment Types" /> : (<ModuleImportFooter
          canImportAllRows={!headerMapping.isMapping && importDialog.canImportAllRows}
          canImportAllValid={!headerMapping.isMapping && importDialog.canImportAllValid}
          canImportSelectedValid={!headerMapping.isMapping && importDialog.canImportSelectedValid}
          importLabel="Import Payment Types"
          importMode={importDialog.importMode}
          isBusy={Boolean(importDialog.progress)}
          isImportMenuOpen={importDialog.isImportMenuOpen}
          selectedValidRowsCount={importDialog.validSelectedRows.length}
          totalRowsCount={importDialog.validatedRows.length}
          validRowsCount={importDialog.validRows.length}
          onCancel={onClose}
          onBackToMapping={headerMapping.canGoBack ? headerMapping.backToMapping : undefined}
          onImport={(mode) => void importDialog.handleImport(mode)}
          onReset={() => { importDialog.resetImportState(); headerMapping.reset(); }}
          onSetImportMode={importDialog.setImportSelection}
          onToggleImportMenu={() => importDialog.setIsImportMenuOpen((isOpen) => !isOpen)}
        />)}
    >
      <ImportHeaderMappingPanel onDownloadTemplate={() => void downloadPaymentTypeImportTemplate()} mapping={headerMapping} />
      <div className={headerMapping.isMapping ? "hidden" : "h-full"}>
      <div className="flex h-full min-h-0 flex-col gap-3">
        <ImportPreviewHeading title="Payment Types" totalCount={importDialog.validatedRows.length} validCount={importDialog.validRows.length} />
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
            if (!importDialog.progress) void headerMapping.openFile(event.dataTransfer.files[0]);
          }}
          onPaste={(event) => {
            if (!isPaymentTypeImportGridPasteTarget(event.target)) {
              return;
            }

            const text = event.clipboardData.getData("text");

            if (text.trim()) {
              event.preventDefault();
              headerMapping.setPasteText(text);
            }
          }}
          className="module-import-reference-preview flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-darknavy/15 bg-white shadow-sm outline-none focus:ring-2 focus:ring-skyblue/15"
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
                {importDialog.previewFields.map((field) => (
                  <col
                    key={field}
                    style={{
                      width: getModuleImportDataColumnWidth(
                        importDialog.columnWidths[field],
                        importDialog.previewFields.reduce((total, field) => total + importDialog.columnWidths[field], 0),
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
                  {importDialog.previewColumns.columns.map((column) => (
                    <ModuleImportResizableColumnHeader
                      key={column.id}
                      className={column.id === importDialog.previewFields[0] ? "module-import-first-data-column sticky z-40" : undefined}
                      left={column.id === importDialog.previewFields[0] ? ModuleImportFixedColumnsWidth : undefined}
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
                    <PaymentTypeImportPreviewTableRow
                      fields={importDialog.previewFields}
                      key={row.id}
                      row={row}
                      isSelected={importDialog.selectedRowIds.has(row.id)}
                      onUpdateCell={importDialog.updatePreviewCell}
                      onPasteCell={importDialog.pasteIntoPreviewCell}
                      onMoveRow={importDialog.movePreviewRow}
                      onToggleSelected={importDialog.toggleRowSelection}
                    />
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={importDialog.previewFields.length + 2}
                      className="module-import-empty-cell px-3 py-10 text-center text-sm font-medium text-darknavy/45"
                    >
                      <ModuleImportEmptyDropzone
                        disabled={Boolean(importDialog.progress)}
                        isParsing={importDialog.isParsing}
                        onFileSelect={(file) => void headerMapping.openFile(file)}
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <ModuleImportPaginationBar
            currentPage={importDialog.safePreviewPage}
            errorPages={importDialog.errorPages}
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
    </div>
    </ModuleImportDialog>
  );
}
