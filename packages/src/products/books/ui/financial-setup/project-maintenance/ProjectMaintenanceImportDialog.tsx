"use client";

import { downloadProjectImportTemplate } from "@gr8books/frontend/products/books/data/financial-setup/project-maintenance/ProjectMaintenanceImportData";
import { AlertCircle, Download } from "lucide-react";
import {
  ProjectImportColumns,
  ProjectImportPageSize,
} from "@gr8books/frontend/products/books/constants/financial-setup/project-maintenance/ProjectMaintenanceImportConstants";
import { useProjectMaintenanceImportDialog } from "@gr8books/frontend/products/books/hooks/financial-setup/project-maintenance/useProjectMaintenanceImportDialog";
import type { ProjectMaintenance } from "@gr8books/frontend/products/books/types/financial-setup/project-maintenance/ProjectMaintenanceTypes";
import { ProjectMaintenanceImportPreviewTableRow } from "@gr8books/frontend/products/books/ui/financial-setup/project-maintenance/ProjectMaintenanceImportPreviewTableRow";
import { ModuleDataEntryColumnSettingsButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryColumnSettings";
import { ModuleImportDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleImportDialog";
import {
  ModuleImportEmptyDropzone,
  ModuleImportHeaderActions,
  ModuleImportProgressPanel,
  ModuleImportFooter,
  ModuleImportPaginationBar,
  ModuleImportSelectionHeader,
  ModuleImportRowNumberHeader,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { ModuleImportResizableColumnHeader } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportResizableColumnHeader";
import { ImportPreviewHeading } from "@gr8books/frontend/shared/ui/modules/imports/ImportHeaderMappingPanel";
import {
  getModuleImportDataColumnWidth,
  ModuleImportSelectionColumnWidth,
  ModuleImportRowNumberColumnWidth,
  ModuleImportFixedColumnsWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";

export function ProjectMaintenanceImportDialog({
  isOpen,
  onClose,
  projects,
  canImport,
}: {
  isOpen: boolean;
  onClose: () => void;
  projects: ProjectMaintenance[];
  canImport: boolean;
}) {
  const uploader = useProjectMaintenanceImportDialog(projects, canImport, isOpen);
  const busy = uploader.isBusy;
  const ready = canImport && !busy && !uploader.isMapping;
  const totalWidth = uploader.columns.reduce((total, column) => total + uploader.columnWidths[column.id], 0);
  return (
    <ModuleImportDialog
      isOpen={isOpen}
      isBusy={busy}
      title="Import Projects"
      titleId="project-details-import-title"
      description="Upload a spreadsheet with any column order, map its fields, then review and import the projects. Project codes are generated automatically."
      onClose={onClose}
      actions={
        uploader.isMapping ? null : (
          <div className="flex flex-wrap items-center gap-3">
            <ModuleDataEntryColumnSettingsButton
              columns={uploader.columnOptions}
              menuZIndex={150}
              onMoveColumn={uploader.moveColumn}
              onResetColumns={uploader.resetColumns}
              onToggleColumnVisibility={uploader.toggleColumnVisibility}
            />
            <ModuleImportHeaderActions disabled={busy} isParsing={uploader.isParsing} onFileSelect={(file) => void uploader.upload(file)} />
          </div>
        )
      }
      progress={uploader.progress ? <ModuleImportProgressPanel progress={uploader.progress} /> : null}
      footer={
        uploader.isMapping ? (
          <div className="flex items-center justify-between gap-3 text-sm text-darknavy">
            <span className="text-xs">Map columns, then validate and preview</span>
            <div className="flex gap-2">
              <button type="button" className="rounded border border-darknavy/20 px-3 py-2" onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className="rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold disabled:opacity-45"
                disabled={!uploader.source?.mapping.includes("projectName") || !uploader.source?.rows.length}
                onClick={uploader.addMappedRows}
              >
                Validate and preview
              </button>
              <button type="button" className="rounded bg-darknavy px-3 py-2 font-semibold text-white opacity-45" disabled>
                Import Projects
              </button>
            </div>
          </div>
        ) : (
          <ModuleImportFooter
            canImportAllRows={ready && uploader.rows.length > 0}
            canImportAllValid={ready && uploader.validCount > 0}
            canImportSelectedValid={ready && uploader.selectedValidCount > 0}
            importLabel="Import Projects"
            importMode={uploader.importMode}
            isBusy={busy}
            isImportMenuOpen={uploader.isImportMenuOpen}
            selectedValidRowsCount={uploader.selectedValidCount}
            totalRowsCount={uploader.rows.length}
            validRowsCount={uploader.validCount}
            onCancel={onClose}
            onBackToMapping={uploader.canGoBack ? uploader.backToMapping : undefined}
            onImport={(mode) => void uploader.importProjects(mode)}
            onReset={uploader.reset}
            onSetImportMode={(mode) => {
              uploader.setImportMode(mode);
              uploader.setIsImportMenuOpen(false);
            }}
            onToggleImportMenu={() => uploader.setIsImportMenuOpen((open) => !open)}
          />
        )
      }
    >
      <div className="flex h-full min-h-0 flex-col gap-3">
        {!uploader.isMapping && (
          <ImportPreviewHeading title="Projects" totalCount={uploader.rows.length} validCount={uploader.validCount} />
        )}
        {uploader.error ? (
          <div
            role="alert"
            className="flex gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm font-medium text-coralpink"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{uploader.error}</span>
          </div>
        ) : null}
        {uploader.isMapping ? (
          <section className="flex h-full min-h-0 flex-col gap-3 overflow-auto text-sm text-darknavy" aria-label="Map uploaded columns">
            <p role="status" className="text-xs text-emerald-700">
              Review the column mapping, then validate and preview.
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="cursor-pointer rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold">
                Upload spreadsheet
                <input
                  className="sr-only"
                  type="file"
                  accept=".xlsx,.csv,.tsv,.txt"
                  disabled={busy}
                  onChange={(event) => {
                    void uploader.upload(event.target.files?.[0]);
                    event.target.value = "";
                  }}
                />
              </label>
              <button type="button" disabled={busy} onClick={() => void downloadProjectImportTemplate()} className="inline-flex items-center gap-2 rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold"><Download className="h-4 w-4" /> Download Template</button>
              <span>.xlsx, .csv, .tsv, .txt · {uploader.source?.fileName ?? "No file selected"}</span>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={uploader.hasHeader}
                  disabled={busy}
                  onChange={(event) => uploader.setSourceHeader(event.target.checked)}
                />
                First row contains headers
              </label>
              <button
                type="button"
                disabled={!uploader.source?.hasHeader || busy}
                onClick={() => void uploader.suggestWithAssistant()}
                className="rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold disabled:opacity-45"
              >
                {uploader.isSuggesting ? "Mapping…" : "AI mapping assistant"}
              </button>
            </div>
            <textarea
              aria-label="Paste project spreadsheet rows"
              placeholder="Paste copied Excel rows here (tab or comma separated)"
              value={uploader.pasteText}
              onChange={(event) => uploader.pasteSourceText(event.target.value)}
              onPaste={(event) => { const pasted = event.clipboardData.getData("text"); if (pasted) { event.preventDefault(); uploader.pasteSourceText(pasted); } }}
              className="min-h-24 w-full shrink-0 resize-y rounded border border-darknavy/20 bg-white p-2 font-mono text-xs"
            />
            <div className="flex flex-wrap items-end gap-2 rounded-md border border-darknavy/10 bg-offwhite p-3 text-xs">
              <label className="grid min-w-44 flex-1 gap-1 font-medium">
                Save mapping as
                <input
                  className="rounded border border-darknavy/20 bg-white p-2"
                  value={uploader.mappingName}
                  onChange={(event) => uploader.setMappingName(event.target.value)}
                  placeholder="e.g. Legacy project export"
                />
              </label>
              <button
                type="button"
                disabled={!uploader.mappingName.trim()}
                onClick={uploader.saveSourceMapping}
                className="rounded border border-darknavy/20 bg-white px-3 py-2 font-semibold disabled:opacity-45"
              >
                Save mapping
              </button>
              {uploader.savedMappings.length > 0 && (
                <label className="grid min-w-44 flex-1 gap-1 font-medium">
                  Saved mappings
                  <select
                    defaultValue=""
                    onChange={(event) => uploader.applySourceMapping(event.target.value)}
                    className="rounded border border-darknavy/20 bg-white p-2"
                  >
                    <option value="">Choose a saved mapping</option>
                    {uploader.savedMappings.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {uploader.source && (
              <div className="rounded border border-skyblue/30 bg-skyblue/5 p-3 text-xs">
                <h3 className="font-semibold">Match project fields to uploaded columns</h3>
                <p className="mt-1 text-darknavy/65">
                  Known header names are suggested. Project Name is required; unused columns are ignored.
                </p>
                <div className="mt-3 grid max-h-64 gap-x-3 gap-y-2 overflow-auto sm:grid-cols-2 lg:grid-cols-3">
                  {ProjectImportColumns.map((column) => {
                    const selectedIndex = uploader.source?.mapping.indexOf(column.id) ?? -1;
                    return (
                      <label key={column.id} className="grid min-w-0 gap-1 font-medium">
                        <span>
                          {column.label}
                          {column.id === "projectName" ? " *" : ""}
                        </span>
                        <select
                          aria-label={`Source column for ${column.label}`}
                          className="rounded border border-darknavy/20 bg-white p-2"
                          value={selectedIndex}
                          onChange={(event) => {
                            const index = Number(event.target.value);
                            if (index < 0) {
                              if (selectedIndex >= 0) uploader.setSourceMapping(selectedIndex, null);
                            } else uploader.setSourceMapping(index, column.id);
                          }}
                        >
                          <option value={-1}>Not mapped</option>
                          {uploader.source?.headers.map((header, index) => (
                            <option key={index} value={index}>
                              {header}
                            </option>
                          ))}
                        </select>
                      </label>
                    );
                  })}
                </div>
                <p className="mt-3 text-darknavy/65">
                  {uploader.source.rows.length} data rows found. Validate and preview to check every field.
                </p>
              </div>
            )}
          </section>
        ) : null}
        <div
          tabIndex={0}
          aria-label="Project import preview grid. Paste copied Excel rows here."
          className={
            uploader.isMapping
              ? "hidden"
              : "module-import-reference-preview flex min-h-0 flex-1 flex-col overflow-hidden rounded-lg border border-darknavy/15 bg-white shadow-sm outline-none transition focus:border-skyblue/45 focus:ring-4 focus:ring-skyblue/10"
          }
          onDragOver={(event) => {
            event.preventDefault();
          }}
          onDrop={(event) => {
            event.preventDefault();
            if (!busy) void uploader.upload(event.dataTransfer.files[0]);
          }}
          onPaste={(event) => {
            if (
              event.target instanceof HTMLInputElement ||
              event.target instanceof HTMLSelectElement ||
              event.target instanceof HTMLTextAreaElement
            )
              return;
            const text = event.clipboardData.getData("text");
            if (!busy && text.trim()) {
              event.preventDefault();
              uploader.pasteSourceText(text);
            }
          }}
        >
          <div className="min-h-36 flex-1 overflow-auto">
            <table
              className="module-import-preview-table table-fixed text-left text-sm text-darknavy"
              style={{ width: `max(100%, ${uploader.importTableWidth}px)` }}
            >
              <colgroup>
                <col style={{ width: ModuleImportSelectionColumnWidth }} />
                <col style={{ width: ModuleImportRowNumberColumnWidth }} />
                {uploader.columns.map((column) => (
                  <col key={column.id} style={{ width: getModuleImportDataColumnWidth(uploader.columnWidths[column.id], totalWidth) }} />
                ))}
              </colgroup>
              <thead className="text-xs uppercase text-darknavy/55">
                <tr>
                  <ModuleImportSelectionHeader
                    checked={uploader.selectedRowIds.size > 0}
                    disabled={!uploader.rows.length || busy}
                    isOpen={uploader.isSelectionMenuOpen}
                    onClearSelection={uploader.clearSelection}
                    onSelectAll={() => uploader.selectRows("all")}
                    onSelectPage={() => uploader.selectRows("page")}
                    onToggleOpen={() => uploader.setIsSelectionMenuOpen((open) => !open)}
                  />
                  <ModuleImportRowNumberHeader />
                  {uploader.columns.map((column, index) => (
                    <ModuleImportResizableColumnHeader
                      key={column.id}
                      className={index === 0 ? "module-import-first-data-column sticky z-40" : undefined}
                      left={index === 0 ? ModuleImportFixedColumnsWidth : undefined}
                      width={uploader.columnWidths[column.id]}
                      onResize={(width) => uploader.setColumnWidths((current) => ({ ...current, [column.id]: width }))}
                    >
                      {column.label}
                      {column.id === "projectName" ? " *" : ""}
                    </ModuleImportResizableColumnHeader>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-darknavy/8 bg-white">
                {uploader.visibleRows.length ? (
                  uploader.visibleRows.map((row, offset) => {
                    const index = (uploader.currentPage - 1) * ProjectImportPageSize + offset;
                    return (
                      <ProjectMaintenanceImportPreviewTableRow
                        key={row.id}
                        row={row}
                        rowNumber={index + 1}
                        columns={uploader.columns}
                        errors={uploader.errors[index]}
                        selected={uploader.selectedRowIds.has(row.id)}
                        disabled={busy}
                        onUpdate={uploader.update}
                        onPaste={uploader.pasteCell}
                        onToggle={uploader.toggleSelected}
                        onMove={uploader.moveRow}
                      />
                    );
                  })
                ) : (
                  <tr>
                    <td
                      colSpan={uploader.columns.length + 2}
                      className="module-import-empty-cell px-3 py-10 text-center text-sm font-medium text-darknavy/45"
                    >
                      <ModuleImportEmptyDropzone
                        disabled={busy}
                        isParsing={uploader.isParsing}
                        onFileSelect={(file) => void uploader.upload(file)}
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <ModuleImportPaginationBar
            currentPage={uploader.currentPage}
            errorPages={uploader.errorPages}
            invalidCount={uploader.rows.length - uploader.validCount}
            isBusy={busy}
            selectedCount={uploader.selectedRowIds.size}
            totalRowsCount={uploader.rows.length}
            totalPages={uploader.totalPages}
            onAddRow={uploader.addBlankRow}
            onGoToPage={uploader.setPage}
            onNextPage={() => uploader.setPage(Math.min(uploader.totalPages, uploader.currentPage + 1))}
            onPreviousPage={() => uploader.setPage(Math.max(1, uploader.currentPage - 1))}
            onRemoveSelected={uploader.removeSelected}
          />
        </div>
      </div>
    </ModuleImportDialog>
  );
}
