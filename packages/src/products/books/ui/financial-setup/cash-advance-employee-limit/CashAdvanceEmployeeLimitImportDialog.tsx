"use client";

import { useImportHeaderMapping } from "@gr8books/frontend/shared/hooks/module/useImportHeaderMapping";
import {
  ImportHeaderMappingFooter,
  ImportHeaderMappingPanel,
  ImportPreviewHeading,
} from "@gr8books/frontend/shared/ui/modules/imports/ImportHeaderMappingPanel";

import { CashAdvanceEmployeeLimitImportHeaders } from "@gr8books/frontend/products/books/constants/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitConstants";
import { downloadCashAdvanceEmployeeLimitImportTemplate } from "@gr8books/frontend/products/books/data/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitImportData";
import { useCashAdvanceEmployeeLimitImportDialog } from "@gr8books/frontend/products/books/hooks/financial-setup/cash-advance-employee-limit/useCashAdvanceEmployeeLimitImportDialog";
import type { EmployeeCashAdvanceLimit } from "@gr8books/frontend/products/books/services/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitApi";
import type { EmployeeLimitImport } from "@gr8books/frontend/products/books/types/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitTypes";
import { ModuleImportDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleImportDialog";
import { ModuleImportEmptyDropzone, ModuleImportHeaderActions, ModuleImportPageNavigation } from "@gr8books/frontend/shared/ui/modules/imports/ModuleImportControls";
import { moduleHeaderActionClassNames } from "@gr8books/frontend/shared/ui/modules/screen-elements/ModuleHeader";

export function CashAdvanceEmployeeLimitImportDialog({
  employees,
  isOpen,
  onClose,
  onImport,
}: {
  employees: EmployeeCashAdvanceLimit[];
  isOpen: boolean;
  onClose: () => void;
  onImport: (rows: EmployeeLimitImport[]) => Promise<void>;
}) {
  const dialog = useCashAdvanceEmployeeLimitImportDialog({ employees, onImport, onClose });

  const headerMapping = useImportHeaderMapping({
    moduleKey: "employee-cash-advance-limit",
    fields: CashAdvanceEmployeeLimitImportHeaders,
    isOpen,
    onBackToMapping: dialog.reset,
    onMappedFile: (file) => dialog.handleFileUpload(file),
  });
  return (
    <ModuleImportDialog
      isOpen={isOpen}
      isBusy={dialog.isImporting}
      title="Import Employee Cash Advance Limits"
      titleId="employee-cash-advance-limit-import-title"
      description="Upload an Excel, CSV, or TSV file, or paste rows. Match existing employees by Employee Code."
      onClose={onClose}
      actions={
        headerMapping.isMapping ? null : (
          <ModuleImportHeaderActions
            accept=".xlsx,.csv,.tsv,.txt"
            disabled={dialog.isImporting}
            isParsing={dialog.isParsing}

            onFileSelect={(file) => void headerMapping.openFile(file)}
          />
        )
      }
      footer={
        headerMapping.isMapping ? (
          <ImportHeaderMappingFooter mapping={headerMapping} onCancel={onClose} importLabel="Import Limits" />
        ) : (
          <div className="flex w-full justify-end gap-2">
            {headerMapping.canGoBack && (
              <button
                type="button"
                className={moduleHeaderActionClassNames.secondary}
                disabled={dialog.isImporting}
                onClick={headerMapping.backToMapping}
              >
                Back to mapping
              </button>
            )}
            <button type="button" className={moduleHeaderActionClassNames.secondary} disabled={dialog.isImporting} onClick={() => { dialog.reset(); headerMapping.reset(); }}>
              Reset
            </button>
            <button type="button" className={moduleHeaderActionClassNames.secondary} disabled={dialog.isImporting} onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className={moduleHeaderActionClassNames.primary}
              disabled={!dialog.canImport || dialog.isImporting || Boolean(headerMapping.isMapping)}
              onClick={() => void dialog.handleImport()}
            >
              {dialog.isImporting ? "Importing..." : `Import ${dialog.validRows.length} Limits`}
            </button>
          </div>
        )
      }
    >
      <ImportHeaderMappingPanel onDownloadTemplate={() => void downloadCashAdvanceEmployeeLimitImportTemplate(employees)} mapping={headerMapping} />
      <div className={headerMapping.isMapping ? "hidden" : "h-full"}>
        <div className="grid gap-3 p-4 text-darknavy">
          <ImportPreviewHeading
            title="Employee Cash Advance Limits"
            totalCount={dialog.previewRows.length}
            validCount={dialog.validRows.length}
          />
          {dialog.error && (
            <p role="alert" className="text-sm text-coralpink">
              {dialog.error}
            </p>
          )}
          <label className="grid gap-1 text-sm font-medium">
            Paste CSV or tab-separated rows
            <textarea
              className="min-h-28 w-full rounded-md border border-darknavy/20 p-2 font-normal"
              value={dialog.text}
              disabled={dialog.isImporting}
              onChange={(event) => dialog.setText(event.target.value)}
              placeholder={CashAdvanceEmployeeLimitImportHeaders.join(",")}
            />
          </label>
          {dialog.previewRows.length === 0 ? (
            <ModuleImportEmptyDropzone
              accept=".xlsx,.csv,.tsv,.txt"
              disabled={dialog.isImporting}
              isParsing={dialog.isParsing}
              onFileSelect={(file) => void headerMapping.openFile(file)}
            />
          ) : (
            <div className="max-h-80 overflow-auto rounded-md border border-darknavy/10">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr>
                    {CashAdvanceEmployeeLimitImportHeaders.map((header) => (
                      <th key={header} className="whitespace-nowrap border-b px-3 py-2">
                        {header}
                      </th>
                    ))}
                    <th className="border-b px-3 py-2">Validation</th>
                  </tr>
                </thead>
                <tbody>
                  {dialog.visibleRows.map((row, offset) => {
                    const index = dialog.pageStart + offset;
                    return <tr key={index} className="border-b">
                      {CashAdvanceEmployeeLimitImportHeaders.map((header, cell) => (
                        <td key={header} className="px-3 py-2">
                          <input
                            aria-label={`${header} for row ${index + 1}`}
                            className="w-full min-w-32 rounded border border-darknavy/15 bg-white px-2 py-1"
                            disabled={dialog.isImporting}
                            value={row.values[cell] ?? ""}
                            onChange={(event) => dialog.updatePreviewCell(index, cell, event.target.value)}
                          />
                        </td>
                      ))}
                      <td className={`px-3 py-2 ${row.error ? "text-coralpink" : ""}`}>{row.error ?? "Ready"}</td>
                    </tr>;
                  })}
                </tbody>
              </table>
            </div>
          )}
          {dialog.previewRows.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <ModuleImportPageNavigation currentPage={dialog.currentPage} totalPages={dialog.totalPages} errorPages={dialog.errorPages} onGoToPage={dialog.setPage} onNextPage={() => dialog.setPage(Math.min(dialog.totalPages, dialog.currentPage + 1))} onPreviousPage={() => dialog.setPage(Math.max(1, dialog.currentPage - 1))} />
              <p className="text-sm">
              {dialog.validRows.length} ready; {dialog.previewRows.length - dialog.validRows.length} need correction. Import is available
              when every row is valid.
              </p>
            </div>
          )}
        </div>
      </div>
    </ModuleImportDialog>
  );
}
