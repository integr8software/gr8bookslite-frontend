"use client";

import { CreditDebitTypesImportTemplateHeaders } from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import { CreditDebitTypesImportHeaderAliases } from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesImportHeaderAliases";
import { useImportHeaderMapping } from "@gr8books/frontend/shared/hooks/module/useImportHeaderMapping";
import {
  ImportHeaderMappingFooter,
  ImportHeaderMappingPanel,
  ImportPreviewHeading,
} from "@gr8books/frontend/shared/ui/modules/imports/ImportHeaderMappingPanel";

import { AlertCircle } from "lucide-react";
import { AppMaxFileUploadSizeLabel } from "@gr8books/frontend/shared/constants/app/AppConstants";
import {
  getModuleImportDataColumnWidth,
  ModuleImportFixedColumnsWidth,
  ModuleImportRowNumberColumnWidth,
  ModuleImportSelectionColumnWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import {
  CreditDebitTypesImportAcceptedFileExtensions,
  CreditDebitTypesImportAcceptedFileLabel,
  CreditDebitTypesImportPreviewGridLabel,
} from "@gr8books/frontend/products/books/constants/financial-setup/credit-debit-types/CreditDebitTypesConstants";
import {
  downloadCreditDebitTypesImportTemplate,
  isCreditDebitTypesImportGridPasteTarget,
} from "@gr8books/frontend/products/books/data/financial-setup/credit-debit-types/CreditDebitTypesImportData";
import { useCreditDebitTypesImportDialog } from "@gr8books/frontend/products/books/hooks/financial-setup/credit-debit-types/useCreditDebitTypesImportDialog";
import type { CreditDebitTypesImportDialogProps } from "@gr8books/frontend/products/books/types/financial-setup/credit-debit-types/CreditDebitTypesTypes";
import { ModuleDataEntryColumnSettingsButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryColumnSettings";
import { ModuleImportDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleImportDialog";
import {
  ModuleImportEmptyDropzone,
  ModuleImportFooter,
  ModuleImportHeaderActions,
  ModuleImportPaginationBar,
  ModuleImportProgressPanel,
  ModuleImportRowNumberHeader,
  ModuleImportSelectionHeader,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { ModuleImportResizableColumnHeader } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportResizableColumnHeader";
import { CreditDebitTypesImportPreviewTableRow } from "@gr8books/frontend/products/books/ui/financial-setup/credit-debit-types/CreditDebitTypesImportPreviewTableRow";

export function CreditDebitTypesImportDialog({
  description = "Upload, validate, edit, and import credit/debit memo type templates in queued batches.",
  existingCreditDebitTypes,
  importLabel = "Import Credit & Debit Types",
  isOpen,
  onClose,
  onImportRow,
  onImported,
  title = "Import Credit & Debit Types",
}: CreditDebitTypesImportDialogProps) {
  const importDialog = useCreditDebitTypesImportDialog({
    existingCreditDebitTypes,
    isOpen,
    onClose,
    onImportRow,
    onImported,
  });

  const headerMapping = useImportHeaderMapping({
    moduleKey: "credit-debit-types",
    fields: CreditDebitTypesImportTemplateHeaders,
    requiredFields: CreditDebitTypesImportTemplateHeaders.slice(0, 3),
    aliases: CreditDebitTypesImportHeaderAliases,
    isOpen,
    onBackToMapping: importDialog.resetImportState,
    onMappedFile: (file, originalName) => importDialog.handleFileUpload(file, originalName),
  });
  return (
    <ModuleImportDialog
      isOpen={isOpen}
      isBusy={Boolean(importDialog.progress)}
      title={title}
      titleId="credit-debit-types-import-title"
      description={description}
      onClose={onClose}
      actions={
        headerMapping.isMapping ? null : (
          <div className="flex flex-wrap items-center gap-3">
            <ModuleDataEntryColumnSettingsButton
              columns={importDialog.previewColumns.options}
              menuZIndex={150}
              onMoveColumn={importDialog.previewColumns.move}
              onResetColumns={importDialog.previewColumns.reset}
              onToggleColumnVisibility={importDialog.previewColumns.toggle}
            />
            <ModuleImportHeaderActions
              accept={CreditDebitTypesImportAcceptedFileExtensions}
              disabled={Boolean(importDialog.progress)}
              isParsing={importDialog.isParsing}

              onFileSelect={(file) => void headerMapping.openFile(file)}
            />
          </div>
        )
      }
      progress={importDialog.progress ? <ModuleImportProgressPanel progress={importDialog.progress} /> : null}
      footer={
        headerMapping.isMapping ? (
          <ImportHeaderMappingFooter mapping={headerMapping} onCancel={onClose} importLabel={importLabel} />
        ) : (
          <ModuleImportFooter
            canImportAllRows={!headerMapping.isMapping && importDialog.canImportAllRows}
            canImportAllValid={!headerMapping.isMapping && importDialog.canImportAllValid}
            canImportSelectedValid={!headerMapping.isMapping && importDialog.canImportSelectedValid}
            importLabel={importLabel}
            importMode={importDialog.importMode}
            isBusy={Boolean(importDialog.progress)}
            isImportMenuOpen={importDialog.isImportMenuOpen}
            selectedValidRowsCount={importDialog.validSelectedRows.length}
            totalRowsCount={importDialog.validatedRows.length}
            validRowsCount={importDialog.validRows.length}
            onCancel={onClose}
            onBackToMapping={headerMapping.canGoBack ? headerMapping.backToMapping : undefined}
            onImport={(mode) => void importDialog.handleImport(mode)}
            onReset={() => {
              importDialog.resetImportState();
              headerMapping.reset();
            }}
            onSetImportMode={importDialog.setImportSelection}
            onToggleImportMenu={() => importDialog.setIsImportMenuOpen((isOpen) => !isOpen)}
          />
        )
      }
    >
      <ImportHeaderMappingPanel templateLoading={importDialog.templateLoading} onDownloadTemplate={() => void downloadCreditDebitTypesImportTemplate(importDialog.accountOptions)}
        mapping={headerMapping}
        headerContent={
          <p className="text-xs text-darknavy/65">
            Map Memo Type, Memo Category, Purpose, Default Account Code or Title, and Status. Exact, shortened, reordered, and slightly
            misspelled headers are suggested automatically.
          </p>
        }
      />
      <div className={headerMapping.isMapping ? "hidden" : "h-full"}>
        <div className="flex h-full min-h-0 flex-col gap-3">
          <ImportPreviewHeading
            title={title.replace(/^Import /, "")}
            totalCount={importDialog.validatedRows.length}
            validCount={importDialog.validRows.length}
          />
          <p className="text-xs text-darknavy/65">
            Enter or choose an active posting account code or title. Selecting either fills the matching account. Blank Status defaults to
            Active.
          </p>
          {importDialog.accountOptionsError ? <p className="text-xs text-coralpink">{importDialog.accountOptionsError}</p> : null}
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
              if (!importDialog.progress) {
                void headerMapping.openFile(event.dataTransfer.files[0]);
              }
            }}
            onPaste={(event) => {
              if (!isCreditDebitTypesImportGridPasteTarget(event.target)) return;
              const text = event.clipboardData.getData("text");
              if (text.trim()) {
                event.preventDefault();
                headerMapping.setPasteText(text);
              }
            }}
            className="module-import-reference-preview flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-darknavy/15 bg-white shadow-sm outline-none focus:ring-2 focus:ring-skyblue/15"
            aria-label={CreditDebitTypesImportPreviewGridLabel}
          >
            <div className="min-h-36 flex-1 overflow-auto">
              <table
                className="module-import-preview-table table-fixed text-left text-sm text-darknavy"
                style={{ width: `max(100%, ${importDialog.importTableWidth}px)` }}
              >
                <colgroup>
                  <col style={{ width: ModuleImportSelectionColumnWidth }} />
                  <col style={{ width: ModuleImportRowNumberColumnWidth }} />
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
                      <CreditDebitTypesImportPreviewTableRow
                        accountOptions={importDialog.accountOptions}
                        fields={importDialog.previewFields}
                        key={row.id}
                        row={row}
                        isSelected={importDialog.selectedRowIds.has(row.id)}
                        onMoveRow={importDialog.movePreviewRow}
                        onPasteCell={importDialog.pasteIntoPreviewCell}
                        onToggleSelected={importDialog.toggleRowSelection}
                        onUpdateCell={importDialog.updatePreviewCell}
                      />
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={importDialog.previewFields.length + 2}
                        className="module-import-empty-cell px-3 py-10 text-center text-sm font-medium text-darknavy/45"
                      >
                        <ModuleImportEmptyDropzone
                          accept={CreditDebitTypesImportAcceptedFileExtensions}
                          acceptedFileLabel={CreditDebitTypesImportAcceptedFileLabel}
                          disabled={Boolean(importDialog.progress)}
                          isParsing={importDialog.isParsing}
                          maxFileSizeLabel={AppMaxFileUploadSizeLabel}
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
