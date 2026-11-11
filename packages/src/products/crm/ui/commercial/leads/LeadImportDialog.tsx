"use client";

import { AlertCircle, CheckCircle2, FileSpreadsheet, Info, XCircle } from "lucide-react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { ModuleImportDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleImportDialog";
import {
  ModuleImportEmptyDropzone,
  ModuleImportFooter,
  ModuleImportHeaderActions,
  ModuleImportProgressPanel,
  type ModuleImportMode,
} from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { useLeadImportDialog } from "../../../hooks/leads/useLeadImportDialog";

interface LeadImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function LeadImportDialog({ isOpen, onClose }: LeadImportDialogProps) {
  const {
    file,
    parsedRows,
    validRows,
    invalidRows,
    selectedRowIndexes,
    validSelectedRows,
    isParsing,
    isImporting,
    importError,
    progress,
    importMode,
    setImportMode,
    isImportMenuOpen,
    setIsImportMenuOpen,
    handleFileUpload,
    toggleSelectRow,
    toggleSelectAll,
    handleImport,
    resetImportState,
    downloadTemplate,
  } = useLeadImportDialog({ isOpen, onClose });

  if (!isOpen) return null;

  const acceptedExtensions = ".xlsx,.xls,.csv";
  const hasRows = parsedRows.length > 0;

  return (
    <ModuleImportDialog
      isOpen={isOpen}
      isBusy={isImporting || isParsing}
      title="Import Leads from Excel"
      titleId="crm-leads-import-title"
      description="Upload an Excel (.xlsx / .xls) or CSV spreadsheet to bulk import prospective clients into your CRM."
      onClose={onClose}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <ModuleImportHeaderActions
            accept={acceptedExtensions}
            disabled={isImporting || isParsing}
            isParsing={isParsing}
            onDownloadTemplate={downloadTemplate}
            onFileSelect={(f) => {
              if (f) void handleFileUpload(f);
            }}
          />
        </div>
      }
      progress={
        progress ? (
          <ModuleImportProgressPanel
            label={progress.label || "Importing leads..."}
            progress={{ imported: progress.current, total: progress.total }}
          />
        ) : null
      }
      footer={
        <ModuleImportFooter
          canImportAllRows={validRows.length > 0}
          canImportAllValid={validRows.length > 0}
          canImportSelectedValid={validSelectedRows.length > 0}
          importLabel="Import Leads"
          importMode={
            importMode === "selected"
              ? "selected-valid"
              : importMode === "all"
                ? "all-rows"
                : "all-valid"
          }
          isBusy={isImporting || isParsing}
          isImportMenuOpen={isImportMenuOpen}
          selectedValidRowsCount={validSelectedRows.length}
          totalRowsCount={parsedRows.length}
          validRowsCount={validRows.length}
          onCancel={onClose}
          onImport={(mode: ModuleImportMode) => {
            const mapped = mode === "selected-valid" ? "selected" : mode === "all-rows" ? "all" : "valid";
            void handleImport(mapped);
          }}
          onReset={resetImportState}
          onSetImportMode={(mode: ModuleImportMode) => {
            setImportMode(mode === "selected-valid" ? "selected" : mode === "all-rows" ? "all" : "valid");
          }}
          onToggleImportMenu={() => setIsImportMenuOpen((prev) => !prev)}
        />
      }
    >
      <div className="flex h-full min-h-[24rem] flex-col gap-3">
        {/* Error notification if any */}
        {importError && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/70 p-3 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{importError}</span>
          </div>
        )}

        {/* Empty Dropzone State */}
        {!hasRows ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-darknavy/15 bg-offwhite/40 p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-skyblue/10 text-skyblue mb-3">
              <FileSpreadsheet className="h-7 w-7" />
            </div>
            <h3 className="text-base font-bold text-darknavy">Upload Leads Spreadsheet</h3>
            <p className="mt-1 text-xs text-darknavy/60 max-w-md">
              Drag and drop your Excel or CSV file below, or download our ready-to-use template with required and optional lead fields.
            </p>

            <div className="mt-6 w-full max-w-sm">
              <ModuleImportEmptyDropzone
                accept={acceptedExtensions}
                disabled={isParsing}
                isParsing={isParsing}
                onFileSelect={(f) => {
                  if (f) void handleFileUpload(f);
                }}
              />
            </div>

            <div className="mt-6 flex items-center gap-2 rounded-xl border border-darknavy/10 bg-white px-3.5 py-2 text-xs text-darknavy/60">
              <Info className="h-3.5 w-3.5 text-skyblue" />
              <span>
                Required fields: <strong>Company Name</strong> and <strong>Contact Person</strong>.
              </span>
            </div>
          </div>
        ) : (
          /* Preview Data Table */
          <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-darknavy/10 bg-white">
            {/* Summary Bar */}
            <div className="flex flex-wrap items-center justify-between border-b border-darknavy/10 bg-offwhite/50 px-4 py-2.5 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-semibold text-darknavy">
                  File: <span className="font-mono text-skyblue">{file?.name}</span>
                </span>
                <span className="text-darknavy/30">|</span>
                <span className="text-darknavy/70">
                  Total Rows: <strong>{parsedRows.length}</strong>
                </span>
                <span className="text-emerald-700 font-medium flex items-center gap-1">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {validRows.length} ready
                </span>
                {invalidRows.length > 0 && (
                  <span className="text-rose-600 font-medium flex items-center gap-1">
                    <XCircle className="h-3.5 w-3.5" /> {invalidRows.length} missing required fields
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={toggleSelectAll}
                className="text-xs font-semibold text-skyblue hover:underline"
              >
                {selectedRowIndexes.size === validRows.length ? "Deselect All" : "Select All Valid"}
              </button>
            </div>

            {/* Table Container */}
            <div className="flex-1 overflow-auto">
              <table className="w-full border-separate border-spacing-0 text-left text-xs">
                <thead className="sticky top-0 z-20 bg-darknavy text-white">
                  <tr>
                    <th className="w-10 px-3 py-2.5 text-center">
                      <input
                        type="checkbox"
                        checked={validRows.length > 0 && selectedRowIndexes.size === validRows.length}
                        onChange={toggleSelectAll}
                        className="rounded border-white/20 text-skyblue focus:ring-0"
                      />
                    </th>
                    <th className="w-12 px-2 py-2.5 text-center font-mono text-[11px] text-white/70">#</th>
                    <th className="w-24 px-3 py-2.5 font-semibold">Status</th>
                    <th className="min-w-44 px-3 py-2.5 font-semibold">Company Name *</th>
                    <th className="min-w-40 px-3 py-2.5 font-semibold">Contact Person *</th>
                    <th className="min-w-36 px-3 py-2.5 font-semibold">Designation</th>
                    <th className="min-w-44 px-3 py-2.5 font-semibold">Email</th>
                    <th className="min-w-32 px-3 py-2.5 font-semibold">Contact No</th>
                    <th className="min-w-32 px-3 py-2.5 text-right font-semibold">Est. Value (PHP)</th>
                    <th className="min-w-28 px-3 py-2.5 font-semibold">Lead Source</th>
                    <th className="min-w-36 px-3 py-2.5 font-semibold">Assigned Rep</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-darknavy/5 text-darknavy">
                  {parsedRows.map((row) => {
                    const isSelected = selectedRowIndexes.has(row.rowIndex);
                    return (
                      <tr
                        key={row.rowIndex}
                        className={`transition hover:bg-darknavy/[0.02] ${
                          !row.isValid ? "bg-rose-50/40" : isSelected ? "bg-sky-50/30" : ""
                        }`}
                      >
                        <td className="px-3 py-2 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={!row.isValid}
                            onChange={() => toggleSelectRow(row.rowIndex)}
                            className="rounded border-darknavy/20 text-skyblue focus:ring-0 disabled:opacity-40"
                          />
                        </td>
                        <td className="px-2 py-2 text-center font-mono text-[11px] text-darknavy/40">
                          {row.rowIndex}
                        </td>
                        <td className="px-3 py-2">
                          {row.isValid ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                              <CheckCircle2 className="h-3 w-3" /> Ready
                            </span>
                          ) : (
                            <span
                              title={row.errors.join(", ")}
                              className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700 border border-rose-200"
                            >
                              <XCircle className="h-3 w-3" /> Incomplete
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2 font-semibold text-darknavy">
                          {row.data.companyName || <span className="text-rose-500 font-italic">Missing</span>}
                        </td>
                        <td className="px-3 py-2 text-darknavy">
                          {row.data.contactPerson || <span className="text-rose-500 font-italic">Missing</span>}
                        </td>
                        <td className="px-3 py-2 text-darknavy/70">{row.data.position || "—"}</td>
                        <td className="px-3 py-2 font-mono text-darknavy/70">{row.data.email || "—"}</td>
                        <td className="px-3 py-2 text-darknavy/70">{row.data.contactNo || "—"}</td>
                        <td className="px-3 py-2 text-right font-medium text-darknavy">
                          {row.data.estimatedValue ? formatCurrency(row.data.estimatedValue) : "₱0"}
                        </td>
                        <td className="px-3 py-2 text-darknavy/70">{row.data.source || "Website"}</td>
                        <td className="px-3 py-2 text-darknavy/70">{row.data.assignedToName || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </ModuleImportDialog>
  );
}
