"use client";

import { AlertCircle } from "lucide-react";
import { ProjectImportColumns, ProjectImportPageSize } from "@gr8books/frontend/products/books/constants/financial-maintenance/project-maintenance/ProjectMaintenanceImportConstants";
import { useProjectMaintenanceImportDialog } from "@gr8books/frontend/products/books/hooks/financial-maintenance/project-maintenance/useProjectMaintenanceImportDialog";
import type { ProjectMaintenance } from "@gr8books/frontend/products/books/types/financial-maintenance/project-maintenance/ProjectMaintenanceTypes";
import { ProjectMaintenanceImportPreviewTableRow } from "@gr8books/frontend/products/books/ui/financial-maintenance/project-maintenance/ProjectMaintenanceImportPreviewTableRow";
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
  const uploader = useProjectMaintenanceImportDialog(projects, canImport);
  const busy = uploader.isBusy;
  const ready = canImport && !busy && !uploader.source;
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
        <div className="flex flex-wrap items-center gap-3">
          <ModuleDataEntryColumnSettingsButton
            columns={uploader.columnOptions}
            menuZIndex={150}
            onMoveColumn={uploader.moveColumn}
            onResetColumns={uploader.resetColumns}
            onToggleColumnVisibility={uploader.toggleColumnVisibility}
          />
          <ModuleImportHeaderActions
            disabled={busy}
            isParsing={uploader.isParsing}
            onFileSelect={(file) => void uploader.upload(file)}
          />
        </div>
      }
      progress={uploader.progress ? <ModuleImportProgressPanel progress={uploader.progress} /> : null}
      footer={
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
          onImport={(mode) => void uploader.importProjects(mode)}
          onReset={uploader.reset}
          onSetImportMode={(mode) => {
            uploader.setImportMode(mode);
            uploader.setIsImportMenuOpen(false);
          }}
          onToggleImportMenu={() => uploader.setIsImportMenuOpen((open) => !open)}
        />
      }
    >
      <div className="flex h-full min-h-0 flex-col gap-3">
        {uploader.error ? (
          <div
            role="alert"
            className="flex gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm font-medium text-coralpink"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{uploader.error}</span>
          </div>
        ) : null}
        {uploader.source ? (
          <section className="max-h-[45%] overflow-auto rounded-lg border border-skyblue/25 bg-skyblue/5 p-3 text-sm text-darknavy" aria-label="Map uploaded columns">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">Map uploaded columns</h3>
                <p className="text-xs text-darknavy/60">{uploader.source.assistance === "ai" ? "AI suggested these matches from header names. " : "Common header matches are suggested. "}Choose Project Name and any other fields you want to import; unused columns are ignored.</p>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium">
                <input type="checkbox" checked={uploader.source.hasHeader} onChange={(event) => uploader.setSourceHeader(event.target.checked)} />
                First row contains headers
              </label>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {uploader.source.headers.map((header, index) => (
                <label key={index} className="flex flex-col gap-1 text-xs font-medium">
                  <span className="truncate" title={header}>{header} <span className="text-darknavy/45">({uploader.source?.rows[0]?.[index] || "empty sample"})</span></span>
                  <select
                    value={uploader.source?.mapping[index] ?? ""}
                    onChange={(event) => uploader.setSourceMapping(index, event.target.value ? event.target.value as (typeof ProjectImportColumns)[number]["id"] : null)}
                    className="rounded-md border border-darknavy/20 bg-white px-2 py-1.5 text-sm"
                  >
                    <option value="">Ignore column</option>
                    {ProjectImportColumns.map((column) => <option key={column.id} value={column.id}>{column.label}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="text-xs text-darknavy/55">{uploader.source.rows.length} data rows found</span>
              <button type="button" onClick={uploader.addMappedRows} disabled={!uploader.source.mapping.includes("projectName") || !uploader.source.rows.length} className="rounded-md bg-skyblue px-3 py-2 text-xs font-semibold text-white disabled:opacity-45">Add rows to preview</button>
            </div>
          </section>
        ) : null}
        <div
          tabIndex={0}
          aria-label="Project import preview grid. Paste copied Excel rows here."
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-darknavy/10 bg-white shadow-sm outline-none transition focus:border-skyblue/45 focus:ring-4 focus:ring-skyblue/10"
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
              uploader.paste(text);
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
