"use client";

import { PartyImportBasicTemplateHeaders, PartyImportTemplateHeaders } from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import { PartyImportHeaderAliases } from "@gr8books/frontend/products/books/constants/parties/PartyImportHeaderAliases";
import { useImportHeaderMapping } from "@gr8books/frontend/shared/hooks/module/useImportHeaderMapping";
import { ImportHeaderMappingFooter, ImportHeaderMappingPanel, ImportPreviewHeading } from "@gr8books/frontend/shared/ui/modules/imports/ImportHeaderMappingPanel";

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
import { ModuleDataEntryColumnSettingsButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryColumnSettings";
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

  const headerMapping = useImportHeaderMapping({
    moduleKey: "party-management",
    fields: importDialog.fieldMode === "basic" ? PartyImportBasicTemplateHeaders : PartyImportTemplateHeaders,
    aliases: PartyImportHeaderAliases,
    isOpen,
    onBackToMapping: importDialog.resetImportState,
    onMappedFile: (file, originalName) => importDialog.handleFileUpload(file, originalName),
  });

  const title = "Import Parties";
  const titleId = "party-management-import-title";
  const description = "Choose Basic or Details, paste or upload spreadsheet rows, map headers, then validate and preview before importing.";
  const progress = importDialog.progress ? <ModuleImportProgressPanel progress={importDialog.progress} /> : null;
  const actions = headerMapping.isMapping ? null : (
    <div className="flex flex-wrap items-center gap-3">
      <ModuleDataEntryColumnSettingsButton
        columns={importDialog.columnOptions}
        menuZIndex={150}
        onMoveColumn={importDialog.moveColumn}
        onResetColumns={importDialog.resetColumns}
        onToggleColumnVisibility={importDialog.toggleColumnVisibility}
      />
      <ModuleImportHeaderActions
        accept={ModuleImportDefaultAcceptedFileExtensions}
        disabled={Boolean(importDialog.progress)}
        isParsing={importDialog.isParsing}

        onFileSelect={(file) => void headerMapping.openFile(file)}
      />
    </div>
  );
  const footer = headerMapping.isMapping ? (
    <ImportHeaderMappingFooter mapping={headerMapping} onCancel={onClose} importLabel="Import Parties" />
  ) : (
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
      onBackToMapping={headerMapping.canGoBack ? headerMapping.backToMapping : undefined}
      onImport={(mode) => void importDialog.handleImport(mode)}
      onReset={() => {
        importDialog.resetImportState();
        headerMapping.reset();
      }}
      onSetImportMode={importDialog.setImportSelection}
      onToggleImportMenu={() => importDialog.setIsImportMenuOpen((isOpen) => !isOpen)}
    />
  );
  const body = (
    <>
      <ImportHeaderMappingPanel templateLoading={importDialog.templateLoading} onDownloadTemplate={() => void downloadPartyImportTemplate(importDialog.fieldOrder, importDialog.templateSelections)}
        mapping={headerMapping}
        headerContent={
          <fieldset className="flex flex-wrap items-center gap-3 rounded-md border border-darknavy/10 bg-offwhite px-3 py-2 text-xs">
            <legend className="sr-only">Import field selection</legend>
            <span className="font-semibold">Import fields</span>
            <label className="flex cursor-pointer items-center gap-1.5">
              <input type="radio" name="party-import-fields" value="basic" checked={importDialog.fieldMode === "basic"} disabled={headerMapping.isBusy} onChange={() => importDialog.setImportFieldMode("basic")} />
              Basic and contact information
            </label>
            <label className="flex cursor-pointer items-center gap-1.5">
              <input type="radio" name="party-import-fields" value="details" checked={importDialog.fieldMode === "details"} disabled={headerMapping.isBusy} onChange={() => importDialog.setImportFieldMode("details")} />
              Details (all fields)
            </label>
          </fieldset>
        }
      />
      <div className={headerMapping.isMapping ? "hidden" : "h-full"}>
        <div className="flex h-full min-h-0 flex-col gap-3">
          <ImportPreviewHeading title="Parties" totalCount={importDialog.validatedRows.length} validCount={importDialog.validRows.length} />
          <p className="text-xs text-darknavy/65">Blank Party Entity values for non-individual Vendors or Customers default to Other. You can change them in the grid.</p>
          {importDialog.importError ? (
            <div className="flex gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm font-medium text-coralpink">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{importDialog.importError}</span>
            </div>
          ) : null}
          {importDialog.invalidRows.length > 0 && !importDialog.progress ? (
            <label className="flex items-center gap-2 text-sm font-medium text-darknavy">
              <input type="checkbox" className="size-4 accent-darknavy" checked={importDialog.showInvalidOnly} onChange={importDialog.toggleInvalidOnly} />
              Show invalid rows only ({importDialog.invalidRows.length}).
            </label>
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
              if (!isPartyImportGridPasteTarget(event.target)) {
                return;
              }

              const text = event.clipboardData.getData("text");

              if (text.trim()) {
                event.preventDefault();
                headerMapping.setPasteText(text);
              }
            }}
            className="module-import-reference-preview flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-darknavy/15 bg-white shadow-sm outline-none transition focus:border-skyblue/45 focus:ring-4 focus:ring-skyblue/10"
            aria-label={PartyImportPreviewGridLabel}
          >
            <div className="min-h-36 flex-1 overflow-auto">
              <table
                className="module-import-preview-table party-import-preview-table table-fixed text-left text-sm text-darknavy"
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
                    {importDialog.fieldOrder.map((field) => PartyImportColumnHeaders.find((column) => column.id === field)!).map((column) => (
                      <ModuleImportResizableColumnHeader
                        key={column.id}
                        className={`${column.className} ${column.id === "partyCodeNo" || column.id === "partyName" ? "z-[35]" : ""}`}
                        left={column.id === "partyCodeNo" ? ModuleImportFixedColumnsWidth : column.id === "partyName" ? ModuleImportFixedColumnsWidth + importDialog.columnWidths.partyCodeNo : undefined}
                        width={importDialog.columnWidths[column.id]}
                        onResize={(width) => importDialog.updateColumnWidth(column.id, width)}
                        onPaste={(text) => importDialog.pasteIntoPreviewColumn(column.id, text)}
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
                        partyCodeWidth={importDialog.columnWidths.partyCodeNo}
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
                        colSpan={importDialog.fieldOrder.length + 2}
                        className="module-import-empty-cell px-3 py-10 text-center text-sm font-medium text-darknavy/45"
                      >
                        <ModuleImportEmptyDropzone
                          accept={ModuleImportDefaultAcceptedFileExtensions}
                          acceptedFileLabel={ModuleImportDefaultAcceptedFileLabel}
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
    </>
  );

  if (inline) {
    return (
      <section aria-labelledby={titleId} className="mt-4 flex h-[75vh] min-h-96 flex-col gap-3 border border-black/10 p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 id={titleId} className="text-lg font-semibold text-darknavy">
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
      titleId={titleId}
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
