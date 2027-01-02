"use client";

import { useTransactionCurrency } from "@gr8books/frontend/shared/hooks/currency/useTransactionCurrency";

import { BankAccountsCashInBankAccountTitle, BankImportTemplateHeaders } from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import { BankImportHeaderAliases } from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankImportHeaderAliases";
import { useImportHeaderMapping } from "@gr8books/frontend/shared/hooks/module/useImportHeaderMapping";
import {
  ImportHeaderMappingFooter,
  ImportHeaderMappingPanel,
  ImportPreviewHeading,
} from "@gr8books/frontend/shared/ui/modules/imports/ImportHeaderMappingPanel";

import { AlertCircle } from "lucide-react";
import {
  getModuleImportDataColumnWidth,
  ModuleImportDefaultPreviewGridLabel,
  ModuleImportFixedColumnsWidth,
  ModuleImportRowNumberColumnWidth,
  ModuleImportSelectionColumnWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
import { useBankAccountsImportDialog } from "@gr8books/frontend/products/books/hooks/financial-setup/bank-accounts/useBankAccountsImportDialog";
import { ModuleImportDialog } from "@gr8books/frontend/shared/ui/modules/dialogs/ModuleImportDialog";
import { ModuleDataEntryColumnSettingsButton } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryColumnSettings";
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

import { BankImportFieldOrder } from "@gr8books/frontend/products/books/constants/financial-setup/bank-accounts/BankAccountsConstants";
import type { BankAccountsImportDialogProps, BankImportColumnId } from "@gr8books/frontend/products/books/types/financial-setup/bank-accounts/BankAccountsTypes";
import { BankImportRow } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsImportPreviewTableRow";
import { downloadBankImportTemplate } from "@gr8books/frontend/products/books/data/financial-setup/bank-accounts/BankAccountsData";

export function BankAccountsImportDialog({ existingBanks, isOpen, onClose, onImportBanks }: BankAccountsImportDialogProps) {
  const currency = useTransactionCurrency();
  const importDialog = useBankAccountsImportDialog({
    existingBanks,
    isOpen,
    onClose,
    onImportBanks,
  });

  const headerMapping = useImportHeaderMapping({
    moduleKey: "bank-masterfile",
    fields: BankImportTemplateHeaders,
    aliases: BankImportHeaderAliases,
    isOpen,
    onBackToMapping: importDialog.resetImportState,
    onMappedFile: (file, originalName) => importDialog.handleFileUpload(file, originalName),
  });
  const cashInBankAccounts = importDialog.postingAccounts.filter((account) =>
    account.accountTitle.toLocaleLowerCase().includes(BankAccountsCashInBankAccountTitle.toLocaleLowerCase()),
  );
  const stickyLeftByField: Partial<Record<BankImportColumnId, number>> = {};
  const branchIndex = importDialog.previewFields.indexOf("branch");
  let stickyLeft = ModuleImportFixedColumnsWidth;
  for (const field of importDialog.previewFields.slice(0, branchIndex < 0 ? 1 : branchIndex + 1)) {
    stickyLeftByField[field] = stickyLeft;
    stickyLeft += importDialog.columnWidths[BankImportFieldOrder.indexOf(field)];
  }
  return (
    <ModuleImportDialog
      isOpen={isOpen}
      isBusy={Boolean(importDialog.progress)}
      title="Import Bank Accounts"
      titleId="bank-accounts-import-title"
      description="Upload, validate, edit, and import bank accounts in queued batches."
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
          <ImportHeaderMappingFooter mapping={headerMapping} onCancel={onClose} importLabel="Import Bank Accounts" />
        ) : (
          <ModuleImportFooter
            canImportAllRows={!headerMapping.isMapping && importDialog.canImportAllRows}
            canImportAllValid={!headerMapping.isMapping && importDialog.canImportAllValid}
            canImportSelectedValid={!headerMapping.isMapping && importDialog.canImportSelectedValid}
            importLabel="Import Bank Accounts"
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
      <datalist id="bank-import-account-code-options">
        {cashInBankAccounts.map((account) => (
          <option key={account.accountId} value={account.accountCode} label={account.accountTitle} />
        ))}
      </datalist>
      <ImportHeaderMappingPanel templateLoading={importDialog.templateLoading || !currency.isBaseCurrencyResolved} onDownloadTemplate={() => void downloadBankImportTemplate(cashInBankAccounts, currency.currencyOptions.map((option) => String(option.value)))} mapping={headerMapping} />
      <div className={headerMapping.isMapping ? "hidden" : "h-full"}>
        <div className="flex h-full min-h-0 flex-col gap-3">
          <ImportPreviewHeading
            title="Bank Accounts"
            totalCount={importDialog.validatedRows.length}
            validCount={importDialog.validRows.length}
          />
          {importDialog.importError ? (
            <div className="flex gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm font-medium text-coralpink">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{importDialog.importError}</span>
            </div>
          ) : null}
          {importDialog.isAccountLookupError && (
            <div role="alert" className="flex flex-wrap items-center gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm text-coralpink">
              <span>Could not verify posting account codes.</span>
              <button type="button" className="font-semibold underline" onClick={() => void importDialog.retryAccountLookup()}>Retry</button>
            </div>
          )}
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
              if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement) {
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
                className="module-import-preview-table bank-import-preview-table table-fixed text-left text-sm text-darknavy"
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
                          importDialog.columnWidths[BankImportFieldOrder.indexOf(field)],
                          importDialog.previewFields.reduce(
                            (total, current) => total + importDialog.columnWidths[BankImportFieldOrder.indexOf(current)],
                            0,
                          ),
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
                        className={stickyLeftByField[column.id] === undefined ? undefined : "z-[35]"}
                        left={stickyLeftByField[column.id]}
                        width={importDialog.columnWidths[BankImportFieldOrder.indexOf(column.id)] ?? 160}
                        onResize={(width) => importDialog.updateColumnWidth(BankImportFieldOrder.indexOf(column.id), width)}
                      >
                        {column.label}
                      </ModuleImportResizableColumnHeader>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-darknavy/8 bg-white">
                  {importDialog.visibleRows.length > 0 ? (
                    importDialog.visibleRows.map((row) => (
                      <BankImportRow
                        key={row.id}
                        fields={importDialog.previewFields}
                        stickyLeftByField={stickyLeftByField}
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
                        colSpan={importDialog.previewFields.length + 2}
                        className="module-import-empty-cell px-3 py-10 text-center font-medium text-darknavy/45"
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
