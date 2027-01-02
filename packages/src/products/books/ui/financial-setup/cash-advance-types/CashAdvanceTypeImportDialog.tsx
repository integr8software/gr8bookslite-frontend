"use client";

import { CashAdvanceTypeImportHeaders } from "@gr8books/frontend/products/books/constants/financial-setup/cash-advance-types/CashAdvanceTypeConstants";
import { useImportHeaderMapping } from "@gr8books/frontend/shared/hooks/module/useImportHeaderMapping";
import { CashAdvanceTypeImportHeaderAliases } from "@gr8books/frontend/products/books/constants/financial-setup/FinancialSetupImportAliases";
import { ImportHeaderMappingFooter, ImportHeaderMappingPanel, ImportPreviewHeading } from "@gr8books/frontend/shared/ui/modules/imports/ImportHeaderMappingPanel";

import { useQuery } from "@tanstack/react-query";
import { fetchCashAdvanceAdvanceAccountOptions } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import { CashAdvanceQueryKeys } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceQueryKeys";
import { useEffect, useMemo, useState } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import {
  CashAdvanceTypeCashDisbursementMethodName,
  CashAdvanceTypeImportColumnHeaders,
  CashAdvanceTypeImportFieldOrder,
  CashAdvanceTypeImportPreviewColumnCount,
} from "@gr8books/frontend/products/books/constants/financial-setup/cash-advance-types/CashAdvanceTypeConstants";
import {
  downloadCashAdvanceTypeImportTemplate,
  isCashAdvanceTypeImportGridPasteTarget,
} from "@gr8books/frontend/products/books/data/financial-setup/cash-advance-types/CashAdvanceTypeImportData";
import { useCashAdvanceTypeImportDialog } from "@gr8books/frontend/products/books/hooks/financial-setup/cash-advance-types/useCashAdvanceTypeImportDialog";
import { usePaymentTypeLookup } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-methods/usePaymentTypeLookup";
import { useTermDropdownOptions } from "@gr8books/frontend/products/books/hooks/financial-setup/payment-terms/useTermDropdownOptions";
import type { CashAdvanceType } from "@gr8books/frontend/products/books/services/financial-setup/cash-advance-types/CashAdvanceTypeApi";
import { GetTransactionNumberSetupBootstrap } from "@gr8books/frontend/products/books/services/system-administration/transaction-number-setup/TransactionNumberSetupApi";
import type { CashAdvanceTypeImport } from "@gr8books/frontend/products/books/types/financial-setup/cash-advance-types/CashAdvanceTypeTypes";
import { CashAdvanceTypeImportPreviewTableRow } from "@gr8books/frontend/products/books/ui/financial-setup/cash-advance-types/CashAdvanceTypeImportPreviewTableRow";
import {
  getModuleImportDataColumnWidth,
  ModuleImportDefaultPreviewGridLabel,
  ModuleImportFixedColumnsWidth,
  ModuleImportRowNumberColumnWidth,
  ModuleImportSelectionColumnWidth,
} from "@gr8books/frontend/shared/constants/module/ModuleImportConstants";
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

export function CashAdvanceTypeImportDialog({
  existing,
  isOpen,
  onClose,
  onImport,
}: {
  existing: CashAdvanceType[];
  isOpen: boolean;
  onClose: () => void;
  onImport: (rows: CashAdvanceTypeImport[]) => Promise<void>;
}) {
  const [numberingMode, setNumberingMode] = useState<"Auto" | "Manual">("Auto");
  const advanceAccountsQuery = useQuery({ queryKey: CashAdvanceQueryKeys.advanceAccountOptions(), queryFn: fetchCashAdvanceAdvanceAccountOptions });
  const advanceAccounts = advanceAccountsQuery.data;
  const termsQuery = useTermDropdownOptions({ includeHours: true });
  const paymentTypesQuery = usePaymentTypeLookup();
  const terms = termsQuery.terms;
  const paymentTypes = paymentTypesQuery.data;
  const lookups = useMemo(
    () => ({ advanceAccounts: (advanceAccounts ?? []).map((item) => ({ value: item.accountId, name: item.accountTitle, code: item.accountCode })), existing, terms, paymentTypes: paymentTypes ?? [], numberingMode }),
    [advanceAccounts, existing, terms, paymentTypes, numberingMode],
  );
  const termOptions = useMemo(() => ["", ...termsQuery.options.map((option) => option.name)], [termsQuery.options]);
  const paymentMethodOptions = useMemo(
    () => [
      "",
      CashAdvanceTypeCashDisbursementMethodName,
      ...(paymentTypes ?? []).filter((option) => option.classification !== "Cash").map((option) => option.name),
    ],
    [paymentTypes],
  );
  const importDialog = useCashAdvanceTypeImportDialog({ lookups, onImport, onClose });
  const headerMapping = useImportHeaderMapping({ moduleKey: "cash-advance-types", fields: CashAdvanceTypeImportHeaders, requiredFields: [CashAdvanceTypeImportHeaders[1]], aliases: CashAdvanceTypeImportHeaderAliases, isOpen, onBackToMapping: importDialog.resetImportState, onMappedFile: (file, originalName) => importDialog.handleFileUpload(file, originalName) });
  const lookupQueries = [advanceAccountsQuery, termsQuery, paymentTypesQuery];
  const isLookupsLoading = lookupQueries.some((query) => query.isLoading);
  const hasLookupsError = lookupQueries.some((query) => query.isError);
  const retryLookups = () => lookupQueries.filter((query) => query.isError).forEach((query) => void query.refetch());
  const isBusy = Boolean(importDialog.progress);
  const isUploadDisabled = isBusy || isLookupsLoading || hasLookupsError;
  const totalColumnWidth = Object.values(importDialog.columnWidths).reduce((total, width) => total + width, 0);
  const frozenLefts = {
    code: ModuleImportFixedColumnsWidth,
    name: ModuleImportFixedColumnsWidth + importDialog.columnWidths.code,
    description: ModuleImportFixedColumnsWidth + importDialog.columnWidths.code + importDialog.columnWidths.name,
  };

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    void GetTransactionNumberSetupBootstrap()
      .then(({ setups }) => {
        if (active) setNumberingMode(setups.find((setup) => setup.moduleCode === "CATM")?.inputMode ?? "Auto");
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isOpen]);

  return (
    <ModuleImportDialog
      isOpen={isOpen}
      isBusy={isBusy}
      title="Import Cash Advance Types"
      titleId="cash-advance-type-import-title"
      description="Upload, validate, edit, and import data in queued batches."
      onClose={onClose}
      actions={headerMapping.isMapping ? null : (<ModuleImportHeaderActions
          disabled={isUploadDisabled}
          isParsing={importDialog.isParsing}

          onFileSelect={(file) => void headerMapping.openFile(file)}
        />)}
      progress={importDialog.progress ? <ModuleImportProgressPanel progress={importDialog.progress} /> : null}
      footer={headerMapping.isMapping ? <ImportHeaderMappingFooter mapping={headerMapping} onCancel={onClose} importLabel="Import Cash Advance Types" /> : (<ModuleImportFooter
          canImportAllRows={!headerMapping.isMapping && importDialog.canImportAllRows}
          canImportAllValid={!headerMapping.isMapping && importDialog.canImportAllValid}
          canImportSelectedValid={!headerMapping.isMapping && importDialog.canImportSelectedValid}
          importLabel="Import Cash Advance Types"
          importMode={importDialog.importMode}
          isBusy={isBusy}
          isImportMenuOpen={importDialog.isImportMenuOpen}
          selectedValidRowsCount={importDialog.validSelectedRows.length}
          totalRowsCount={importDialog.validatedRows.length}
          validRowsCount={importDialog.validRows.length}
          onCancel={onClose}
          onBackToMapping={headerMapping.canGoBack ? headerMapping.backToMapping : undefined}
          onImport={(mode) => void importDialog.handleImport(mode)}
          onReset={() => { importDialog.resetImportState(); headerMapping.reset(); }}
          onSetImportMode={importDialog.setImportSelection}
          onToggleImportMenu={() => importDialog.setIsImportMenuOpen((open) => !open)}
        />)}
    >
      <ImportHeaderMappingPanel templateLoading={isLookupsLoading} onDownloadTemplate={() => void downloadCashAdvanceTypeImportTemplate(lookups.advanceAccounts, termOptions, paymentMethodOptions)} mapping={headerMapping} headerContent={<p className="text-xs text-darknavy/65">Match Cash Advance Type fields to spreadsheet columns. Review account and lookup matches in the grid before import.</p>} />
      <div className={headerMapping.isMapping ? "hidden" : "h-full"}>
      <div className="flex h-full min-h-0 flex-col gap-3">
        <ImportPreviewHeading title="Cash Advance Types" totalCount={importDialog.validatedRows.length} validCount={importDialog.validRows.length} />
        {hasLookupsError ? (
          <div role="alert" className="flex items-center gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm font-medium text-coralpink">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="flex-1">Unable to load advance accounts, terms, or payment methods. Uploads are disabled until they load.</span>
            <button type="button" className="shrink-0 font-semibold underline underline-offset-2" onClick={retryLookups}>
              Retry
            </button>
          </div>
        ) : isLookupsLoading ? (
          <div role="status" className="flex items-center gap-2 rounded-md border border-darknavy/10 bg-darknavy/4 px-3 py-2 text-sm font-medium text-darknavy/60">
            <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
            <span>Loading advance accounts, terms, and payment methods...</span>
          </div>
        ) : null}

        {importDialog.importError ? (
          <div className="flex gap-2 rounded-md border border-coralpink/25 bg-coralpink/8 px-3 py-2 text-sm font-medium text-coralpink">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{importDialog.importError}</span>
          </div>
        ) : null}

        <div
          tabIndex={0}
          onDragOver={(event) => {
            if (!isBusy) event.preventDefault();
          }}
          onDrop={(event) => {
            event.preventDefault();
            if (!isUploadDisabled) void headerMapping.openFile(event.dataTransfer.files[0]);
          }}
          onPaste={(event) => {
            if (!isCashAdvanceTypeImportGridPasteTarget(event.target)) return;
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
              style={{ width: `max(100%, ${importDialog.importTableWidth}px)` }}
            >
              <colgroup>
                <col style={{ width: ModuleImportSelectionColumnWidth }} />
                <col style={{ width: ModuleImportRowNumberColumnWidth }} />
                {CashAdvanceTypeImportFieldOrder.map((field) => (
                  <col key={field} style={{ width: getModuleImportDataColumnWidth(importDialog.columnWidths[field], totalColumnWidth) }} />
                ))}
              </colgroup>
              <thead className="text-xs uppercase text-darknavy/55">
                <tr>
                  <ModuleImportSelectionHeader
                    checked={importDialog.selectedRowIds.size > 0}
                    disabled={importDialog.visibleRows.length === 0 || isBusy}
                    isOpen={importDialog.isSelectionMenuOpen}
                    onClearSelection={importDialog.clearRowSelection}
                    onSelectAll={() => importDialog.selectRows("all")}
                    onSelectPage={() => importDialog.selectRows("page")}
                    onToggleOpen={() => importDialog.setIsSelectionMenuOpen((open) => !open)}
                  />
                  <ModuleImportRowNumberHeader />
                  {CashAdvanceTypeImportColumnHeaders.map((column) => (
                    <ModuleImportResizableColumnHeader
                      key={column.id}
                      className={column.className}
                      left={column.id in frozenLefts ? frozenLefts[column.id as keyof typeof frozenLefts] : undefined}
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
                    <CashAdvanceTypeImportPreviewTableRow
                      key={row.id}
                      row={row}
                      isSelected={importDialog.selectedRowIds.has(row.id)}
                      accountOptions={lookups.advanceAccounts}
                      frozenLefts={frozenLefts}
                      termOptions={termOptions}
                      paymentMethodOptions={paymentMethodOptions}
                      onUpdateCell={importDialog.updatePreviewCell}
                      onPasteCell={importDialog.pasteIntoPreviewCell}
                      onMoveRow={importDialog.movePreviewRow}
                      onToggleSelected={importDialog.toggleRowSelection}
                    />
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={CashAdvanceTypeImportPreviewColumnCount + 1}
                      className="module-import-empty-cell px-3 py-10 text-center text-sm font-medium text-darknavy/45"
                    >
                      <ModuleImportEmptyDropzone
                        disabled={isUploadDisabled}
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
            isBusy={isBusy}
            selectedCount={isBusy ? 0 : importDialog.selectedRowIds.size}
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
