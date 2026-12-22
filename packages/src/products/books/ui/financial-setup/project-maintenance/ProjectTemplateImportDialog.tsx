"use client";

import { AlertCircle, Download } from "lucide-react";
import { ProjectMaintenanceStatusOptions } from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectMaintenanceConstants";
import {
  ProjectTemplateImportHeaderAliases,
  ProjectTemplateImportHeaders,
} from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectTemplateConstants";
import { downloadProjectTemplateImportFile } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectTemplateData";
import { useProjectTemplateImportDialog } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectTemplateImportDialog";
import type { ProjectTemplate } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectTemplateTypes";
import { ModuleDataEntryColumnSettingsButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryColumnSettings";
import {
  getModuleImportDataColumnWidth,
  ModuleImportDefaultPreviewGridLabel,
  ModuleImportFixedColumnsWidth,
  ModuleImportRowNumberColumnWidth,
  ModuleImportSelectionColumnWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { useImportHeaderMapping } from "@gr8books/frontend/shared/hooks/module/useImportHeaderMapping";
import { ModuleImportDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleImportDialog";
import { ImportHeaderMappingFooter, ImportHeaderMappingPanel, ImportPreviewHeading } from "@gr8books/frontend/shared/ui/modules/imports/ImportHeaderMappingPanel";
import {
  ModuleImportEditableCell,
  ModuleImportEditableSelect,
  ModuleImportEmptyDropzone,
  ModuleImportFooter,
  ModuleImportHeaderActions,
  ModuleImportPaginationBar,
  ModuleImportProgressPanel,
  ModuleImportRowNumberCell,
  ModuleImportRowNumberHeader,
  ModuleImportSelectionHeader,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { ModuleImportResizableColumnHeader } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportResizableColumnHeader";

const RequiredHeaders = ["Template Name"];

export function ProjectTemplateImportDialog({
  existing,
  isOpen,
  onClose,
}: {
  existing: ProjectTemplate[];
  isOpen: boolean;
  onClose: () => void;
}) {
  const uploader = useProjectTemplateImportDialog(existing, close);
  const mapping = useImportHeaderMapping({
    moduleKey: "project-template",
    fields: ProjectTemplateImportHeaders,
    requiredFields: RequiredHeaders,
    aliases: ProjectTemplateImportHeaderAliases,
    isOpen,
    onBackToMapping: uploader.reset,
    onMappedFile: uploader.loadMappedFile,
  });
  const columns = uploader.previewColumns.columns;

  function close() {
    uploader.reset();
    onClose();
  }

  return (
    <ModuleImportDialog
      isOpen={isOpen}
      isBusy={uploader.isBusy}
      title="Upload Project Templates"
      titleId="project-template-import-title"
      description="Upload a spreadsheet, map its columns, then review. Each row becomes one template."
      onClose={close}
      actions={
        mapping.isMapping ? null : (
          <div className="flex flex-wrap items-center gap-3">
            <ModuleDataEntryColumnSettingsButton
              columns={uploader.previewColumns.options}
              menuZIndex={150}
              onMoveColumn={uploader.previewColumns.move}
              onResetColumns={uploader.previewColumns.reset}
              onToggleColumnVisibility={uploader.previewColumns.toggle}
            />
            <ModuleImportHeaderActions
              disabled={uploader.isBusy}
              isParsing={mapping.isBusy}
              onDownloadTemplate={() => void downloadProjectTemplateImportFile()}
              onFileSelect={(file) => void mapping.openFile(file)}
            />
          </div>
        )
      }
      progress={uploader.progress ? <ModuleImportProgressPanel progress={uploader.progress} /> : null}
      footer={
        mapping.isMapping ? (
          <ImportHeaderMappingFooter mapping={mapping} onCancel={close} importLabel="Import Templates" />
        ) : (
          <ModuleImportFooter
            canImportAllRows={!uploader.isBusy && uploader.rows.length > 0}
            canImportAllValid={!uploader.isBusy && uploader.validCount > 0}
            canImportSelectedValid={!uploader.isBusy && uploader.selectedValidCount > 0}
            importLabel="Import Templates"
            importMode={uploader.importMode}
            isBusy={uploader.isBusy}
            isImportMenuOpen={uploader.isImportMenuOpen}
            selectedValidRowsCount={uploader.selectedValidCount}
            totalRowsCount={uploader.rows.length}
            validRowsCount={uploader.validCount}
            onCancel={close}
            onBackToMapping={mapping.canGoBack ? mapping.backToMapping : undefined}
            onImport={(mode) => void uploader.importTemplates(mode)}
            onReset={() => {
              uploader.reset();
              mapping.reset();
            }}
            onSetImportMode={uploader.setImportMode}
            onToggleImportMenu={() => uploader.setIsImportMenuOpen((open) => !open)}
          />
        )
      }
    >
      <ImportHeaderMappingPanel
        mapping={mapping}
        headerContent={
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-darknavy/65">
            <p>Only Template Name is required. Blank Status defaults to Active; other blank fields stay blank.</p>
            <button
              type="button"
              onClick={() => void downloadProjectTemplateImportFile()}
              className="inline-flex items-center gap-2 rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold text-darknavy"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Template
            </button>
          </div>
        }
      />
      {mapping.isMapping ? null : (
        <div className="flex h-full min-h-0 flex-col gap-3">
          <ImportPreviewHeading title="Project Templates" totalCount={uploader.rows.length} validCount={uploader.validCount} />
          {uploader.error ? (
            <div role="alert" className="flex gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm font-medium text-coralpink">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{uploader.error}</span>
            </div>
          ) : null}
          <div
            aria-label={ModuleImportDefaultPreviewGridLabel}
            className="module-import-reference-preview flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-darknavy/15 bg-white shadow-sm"
          >
            <div className="min-h-36 flex-1 overflow-auto">
              <table
                className="module-import-preview-table table-fixed text-left text-sm text-darknavy"
                style={{ width: `max(100%, ${uploader.tableWidth}px)` }}
              >
                <colgroup>
                  <col style={{ width: ModuleImportSelectionColumnWidth }} />
                  <col style={{ width: ModuleImportRowNumberColumnWidth }} />
                  {columns.map((column) => (
                    <col key={column.id} style={{ width: getModuleImportDataColumnWidth(uploader.columnWidths[column.id], uploader.dataWidth) }} />
                  ))}
                </colgroup>
                <thead className="text-xs uppercase text-darknavy/55">
                  <tr>
                    <ModuleImportSelectionHeader
                      checked={uploader.selectedRowIds.size > 0}
                      disabled={uploader.rows.length === 0 || uploader.isBusy}
                      isOpen={uploader.isSelectionMenuOpen}
                      onClearSelection={() => uploader.selectRows("none")}
                      onSelectAll={() => uploader.selectRows("all")}
                      onSelectPage={() => uploader.selectRows("page")}
                      onToggleOpen={() => uploader.setIsSelectionMenuOpen((open) => !open)}
                    />
                    <ModuleImportRowNumberHeader />
                    {columns.map((column, index) => (
                      <ModuleImportResizableColumnHeader
                        key={column.id}
                        className={index === 0 ? "module-import-first-data-column sticky z-40" : undefined}
                        left={index === 0 ? ModuleImportFixedColumnsWidth : undefined}
                        width={uploader.columnWidths[column.id]}
                        onResize={(width) => uploader.setColumnWidth(column.id, width)}
                      >
                        {column.label}
                      </ModuleImportResizableColumnHeader>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-darknavy/8 bg-white">
                  {uploader.visibleRows.length === 0 ? (
                    <tr>
                      <td colSpan={columns.length + 2} className="module-import-empty-cell px-3 py-10 text-center">
                        <ModuleImportEmptyDropzone
                          disabled={uploader.isBusy}
                          isParsing={mapping.isBusy}
                          onFileSelect={(file) => void mapping.openFile(file)}
                        />
                      </td>
                    </tr>
                  ) : null}
                  {uploader.visibleRows.map(({ row, rowNumber, errors }) => {
                    const isSelected = uploader.selectedRowIds.has(row.id);
                    const messages = Object.values(errors).filter(Boolean);
                    const background = isSelected ? "bg-skyblue/10" : messages.length ? "bg-coralpink/[0.025]" : "bg-white";
                    return [
                      <tr key={row.id} className={background}>
                        <td className={`module-import-selection-column sticky left-0 z-20 text-center ${background}`}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={uploader.isBusy}
                            onChange={(event) => uploader.toggleSelected(row.id, event.target.checked)}
                            aria-label={`Select row ${rowNumber}`}
                            className="h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/20"
                          />
                        </td>
                        <ModuleImportRowNumberCell rowId={row.id} rowNumber={rowNumber} disabled={uploader.isBusy} onMoveRow={uploader.moveRow} />
                        {columns.map((column, index) => {
                          const error = errors[column.id];
                          const cellProps = {
                            errors: error ? [error] : undefined,
                            onChange: (value: string) => uploader.updateCell(row.id, column.id, value),
                            onPaste: (text: string) => uploader.pasteCells(row.id, column.id, text),
                            value: row[column.id],
                          };
                          return (
                            <td
                              key={column.id}
                              className={`px-3 py-2 align-middle ${index === 0 ? `module-import-first-data-column sticky z-10 ${background}` : ""}`}
                              style={index === 0 ? { left: ModuleImportFixedColumnsWidth } : undefined}
                            >
                              <fieldset disabled={uploader.isBusy} aria-label={`Row ${rowNumber} ${column.label}`}>
                                {column.id === "status" ? (
                                  <ModuleImportEditableSelect {...cellProps} options={ProjectMaintenanceStatusOptions} />
                                ) : (
                                  <ModuleImportEditableCell {...cellProps} />
                                )}
                              </fieldset>
                            </td>
                          );
                        })}
                      </tr>,
                      messages.length ? (
                        <tr key={`${row.id}-errors`} className={background}>
                          <td />
                          <td />
                          <td colSpan={columns.length} className="px-3 pb-3 text-xs font-semibold text-coralpink">
                            {messages.join(" ")}
                          </td>
                        </tr>
                      ) : null,
                    ];
                  })}
                </tbody>
              </table>
            </div>
            <ModuleImportPaginationBar
              currentPage={uploader.currentPage}
              invalidCount={uploader.rows.length - uploader.validCount}
              isBusy={uploader.isBusy}
              selectedCount={uploader.isBusy ? 0 : uploader.selectedRowIds.size}
              totalRowsCount={uploader.rows.length}
              totalPages={uploader.totalPages}
              onAddRow={uploader.addRow}
              onGoToPage={uploader.setPage}
              onNextPage={() => uploader.setPage(Math.min(uploader.totalPages, uploader.currentPage + 1))}
              onPreviousPage={() => uploader.setPage(Math.max(1, uploader.currentPage - 1))}
              onRemoveSelected={uploader.removeSelected}
            />
          </div>
        </div>
      )}
    </ModuleImportDialog>
  );
}
