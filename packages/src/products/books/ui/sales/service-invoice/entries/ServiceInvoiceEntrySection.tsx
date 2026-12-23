import { usePersistedColumnVisibility } from "@gr8books/frontend/shared/hooks/module/usePersistedColumnVisibility";
import { useCallback, useMemo } from "react";
import toast from "react-hot-toast";
import { mergeServiceInvoiceImportedLines } from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceImportData";
import { createServiceInvoiceDetailExportRows, downloadServiceInvoiceDetails } from "@gr8books/frontend/products/books/services/sales/service-invoice/ServiceInvoiceDetailExport";
import { ServiceInvoiceImportPanel } from "@gr8books/frontend/products/books/ui/sales/service-invoice/entries/ServiceInvoiceImportPanel";
import {
  calculateServiceInvoiceTotals,
  createBlankServiceInvoiceLineEntry,
  createServiceInvoiceAccountingEntries as createDefaultServiceInvoiceAccountingEntries,
  formatServiceInvoiceAmount,
  ServiceInvoiceTaxTypeOptions,
  ServiceInvoiceVatTypeOptions,
} from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceData";
import type {
  ServiceInvoiceAccountingEntry,
  ServiceInvoiceEntryTab,
  ServiceInvoiceFormValues,
  ServiceInvoiceLineEntry,
} from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import type { ServiceInvoiceValidationResult } from "@gr8books/frontend/products/books/validations/sales/service-invoice/ServiceInvoiceValidation";
import {
  ModuleDataEntry,
  type ModuleDataEntryClearAction,
  type ModuleDataEntryColumn,
  type ModuleDataEntryColumnOption,
  type ModuleDataEntryExportOption,
} from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { AccountingEntryTable } from "@gr8books/frontend/products/books/ui/transactions/accounting-entries/AccountingEntryTable";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { createServiceInvoiceServiceDetailColumns } from "@gr8books/frontend/products/books/ui/sales/service-invoice/entries/ServiceInvoiceServiceDetailColumns";
import {
  createBlankServiceInvoiceAccountingEntry,
  createServiceInvoiceLineEntries,
  duplicateEntryRow,
  insertEntryRow,
  moveEntryRow,
  recalculateServiceInvoiceEntry,
  removeEntryRow,
  shouldClearServiceInvoiceLineEntry,
} from "@gr8books/frontend/products/books/ui/sales/service-invoice/entries/utils/ServiceInvoiceEntryRowUtils";

type ServiceInvoiceEntrySectionProps = {
  entryView: ServiceInvoiceEntryTab;
  partyOptions: AppAdvancedDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  errors?: ServiceInvoiceValidationResult;
  isReadonly: boolean;
  values: ServiceInvoiceFormValues;
  onAccountingRowsChange: (rows: ServiceInvoiceAccountingEntry[]) => void;
  onRowsChange: (rows: ServiceInvoiceLineEntry[]) => void;
};

export function ServiceInvoiceEntrySection({
  entryView,
  partyOptions,
  responsibilityCenterOptions,
  errors,
  isReadonly,
  onAccountingRowsChange,
  onRowsChange,
  values,
}: ServiceInvoiceEntrySectionProps) {
  const [visibleDetailColumnIdsList, setVisibleDetailColumnIds] = usePersistedColumnVisibility<string>("service-invoice:details", InvoiceDefaultDetailColumnIds);
  const visibleDetailColumnIds = useMemo(() => new Set(visibleDetailColumnIdsList), [visibleDetailColumnIdsList]);
  const serviceRows = values.lineEntries;
  const accountingRows =
    values.accountingEntries?.length > 0 ? values.accountingEntries : createDefaultServiceInvoiceAccountingEntries(values);
  const updateServiceEntry = useCallback(
    (rowId: string, updates: Partial<ServiceInvoiceLineEntry>) => {
      onRowsChange(serviceRows.map((row) => (row.id === rowId ? recalculateServiceInvoiceEntry({ ...row, ...updates }, updates) : row)));
    },
    [onRowsChange, serviceRows],
  );
  const serviceColumns = useMemo(
    () => createServiceInvoiceServiceDetailColumns(isReadonly, updateServiceEntry, errors?.serviceLineErrors),
    [errors?.serviceLineErrors, isReadonly, updateServiceEntry],
  );
  const highlightedAccountingRowIds = useMemo(
    () => new Set(Object.keys(errors?.accountingEntryErrors ?? {})),
    [errors?.accountingEntryErrors],
  );

  if (entryView === "accounting") {
    return (
      <AccountingEntryTable
        tableKey="service-invoice"
        createBlankRow={createBlankServiceInvoiceAccountingEntry}
        description="Record service invoice accounting distributions."
        error={errors?.accountingEntries}
        fieldOptions={{
          partyName: partyOptions,
          vatType: ServiceInvoiceVatTypeOptions,
          atcCode: ServiceInvoiceTaxTypeOptions,
          responsibilityCenter: responsibilityCenterOptions,
        }}
        isReadonly
        columnIds={InvoiceAccountingColumnIds}
        visibleColumnIds={InvoiceAccountingColumnIds}
        rowNumberColumnWidth={64}
        highlightedAmountRowIds={highlightedAccountingRowIds}
        readOnlyFields={["partyCode"]}
        rows={accountingRows}
        summaryRowHeader="Total"
        title="Accounting Entries"
        onFieldChange={(row, columnId, value) => {
          if (columnId !== "partyName") return undefined;

          const selectedParty = partyOptions.find((option) => option.value === value);

          return {
            partyCode: selectedParty?.label ?? "",
            partyName: value,
          };
        }}
        onRowsChange={onAccountingRowsChange}
      />
    );
  }

  const visibleColumns = serviceColumns.filter((column) => visibleDetailColumnIds.has(column.id));
  const exportOptions = (["csv", "excel", "pdf"] as const).map((format) => ({
    id: format,
    label: format === "excel" ? "Excel" : format.toUpperCase(),
    onSelect: () => {
      const exportRows = createServiceInvoiceDetailExportRows(serviceRows, visibleColumns);
      if (exportRows.length === 0) {
        toast.error("There are no service details to export.");
        return;
      }
      void downloadServiceInvoiceDetails(format, exportRows, values.transactionNo).catch(() => toast.error("Unable to export the service details."));
    },
  })) satisfies ModuleDataEntryExportOption[];

  function addRows(count: number) {
    onRowsChange([...serviceRows, ...createServiceInvoiceLineEntries(count)]);
  }

  function clearRows(action: ModuleDataEntryClearAction) {
    if (action === "all") {
      onRowsChange([createBlankServiceInvoiceLineEntry()]);
      return;
    }

    const nextRows = serviceRows.filter((row) => !shouldClearServiceInvoiceLineEntry(row, action));
    onRowsChange(nextRows.length > 0 ? nextRows : [createBlankServiceInvoiceLineEntry()]);
  }

  return (
    <ModuleDataEntry
      columns={visibleColumns}
      columnOptions={createColumnOptions(serviceColumns, visibleDetailColumnIds)}
      canConfigureColumnsWhenReadonly
      description=""
      emptyRowLabel="entry"
      error={errors?.serviceLines}
      exportOptions={exportOptions}
      headerActions={isReadonly ? undefined : (
        <ServiceInvoiceImportPanel
          responsibilityCenterOptions={responsibilityCenterOptions}
          onImport={(lines) => onRowsChange(mergeServiceInvoiceImportedLines(serviceRows, lines))}
        />
      )}
      isDraggable
      isReadonly={isReadonly}
      rows={serviceRows}
      rowNumberColumnWidth={64}
      summaryCells={createServiceSummaryCells(serviceRows)}
      summaryRowHeader="Total"
      title="Service Details"
      onAddRows={addRows}
      onAutoColumnWidth={() => undefined}
      onClearRows={clearRows}
      onDuplicateRow={(rowId) => onRowsChange(duplicateEntryRow(serviceRows, rowId, () => createBlankServiceInvoiceLineEntry().id))}
      onFitColumnWidth={() => undefined}
      onInsertRow={(rowId, position) => onRowsChange(insertEntryRow(serviceRows, rowId, position, createBlankServiceInvoiceLineEntry))}
      onMoveRow={(fromRowId, toRowId) => onRowsChange(moveEntryRow(serviceRows, fromRowId, toRowId))}
      onRemoveRow={(rowId) => onRowsChange(removeEntryRow(serviceRows, rowId, createBlankServiceInvoiceLineEntry))}
      onToggleColumnVisibility={(columnId, isVisible) => setVisibleDetailColumnIds((current) => {
        const next = new Set(current);
        if (isVisible) next.add(columnId);
        else next.delete(columnId);
        return next;
      })}
      onUpdateColumnHeader={() => undefined}
      onUpdateColumnWidth={() => undefined}
    />
  );
}

function createColumnOptions<TRow>(
  columns: ModuleDataEntryColumn<TRow>[],
  visibleColumnIds: ReadonlySet<string>,
): ModuleDataEntryColumnOption[] {
  return columns.map((column) => ({
    id: column.id,
    isHideable: true,
    isVisible: visibleColumnIds.has(column.id),
    label: column.header,
    width: column.width,
    widthMode: column.widthMode,
  }));
}

function createServiceSummaryCells(rows: ServiceInvoiceLineEntry[]) {
  const totals = calculateServiceInvoiceTotals(rows);

  return {
    discountAmount: formatServiceInvoiceAmount(totals.discountAmount),
    ewtAmount: formatServiceInvoiceAmount(totals.ewtAmount),
    grossAmount: formatServiceInvoiceAmount(totals.grossAmount),
    netAmount: formatServiceInvoiceAmount(totals.netAmount),
    vatAmount: formatServiceInvoiceAmount(totals.vatAmount),
    wvatAmount: formatServiceInvoiceAmount(totals.wvatAmount),
  };
}

const InvoiceAccountingColumnIds = ["accountCode", "accountTitle", "debit", "credit", "partyName", "particulars"] as const;
const InvoiceDefaultDetailColumnIds = ["description", "amount", "quantity", "netAmount", "discountAmount", "vatAmount", "grossAmount", "ewtAmount"];
