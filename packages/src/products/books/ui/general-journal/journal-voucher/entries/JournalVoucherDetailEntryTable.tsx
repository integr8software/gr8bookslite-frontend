"use client";

import { useMemo } from "react";
import { formatJournalVoucherAmount, getJournalVoucherEnteredAmount, resolveJournalVoucherCopiedDisbursementType, resolveJournalVoucherTaxCode } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import type { JournalVoucherLookupTax, JournalVoucherMaintenanceType, JournalVoucherSourceDetail } from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryDropdownCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryDropdownCell";
import { ModuleDataEntryMoneyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryMoneyCell";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { ModuleDataEntryRemarksCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryRemarksCell";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import { AtcTreatmentSelectionOptions } from "@gr8books/frontend/shared/data/tax/TaxData";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { useJournalVoucherFormPage } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherFormPage";
import { getJournalVoucherVisibleDetails } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherLiquidationSummaryData";
import { JournalVoucherLiquidationDetailsTitle, JournalVoucherLiquidationVendorNameLabel, JournalVoucherLiquidationDisbursementTypeLabel, JournalVoucherInputVatTaxType, JournalVoucherOutputVatTaxType, JournalVoucherEwtTaxType, JournalVoucherCwtTaxType, JournalVoucherFwtTaxType } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { JournalVoucherDetailImportPanel } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/entries/JournalVoucherDetailImportPanel";

type DetailRow = JournalVoucherSourceDetail & { id: string; transactionDetail: string; amount: number };
type DetailColumnId = "partyName" | "transactionDetail" | "amount" | "grossAmount" | "vatType" | "vatPercent" | "vatAmount" | "netOfVat" | "atc" | "atcTreatment" | "atcPercent" | "atcAmount" | "netPayableAmount" | "particulars" | "responsibilityCenter" | "referenceNo";

const columnIds: DetailColumnId[] = ["partyName", "transactionDetail", "amount", "grossAmount", "vatType", "vatPercent", "vatAmount", "netOfVat", "atcTreatment", "atc", "atcPercent", "atcAmount", "netPayableAmount", "particulars", "responsibilityCenter", "referenceNo"];
const defaultVisibleColumns: DetailColumnId[] = ["partyName", "transactionDetail", "amount", "grossAmount", "vatType", "vatAmount", "atcTreatment", "atc", "atcAmount", "netPayableAmount", "particulars"];
const protectedColumns = new Set<DetailColumnId>(["partyName", "transactionDetail", "amount", "netPayableAmount"]);
const withholdingColumns = new Set<DetailColumnId>(["atcTreatment", "atc", "atcPercent", "atcAmount"]);
const labels: Record<DetailColumnId, string> = {
  partyName: "Party Name", transactionDetail: "Account Name", amount: "Amount", grossAmount: "Gross Amount",
  vatType: "VAT Type", vatPercent: "VAT %", vatAmount: "VAT Amount", netOfVat: "Net of Value Added Tax",
  atc: "ATC", atcTreatment: "WHT Treatment", atcPercent: "Withholding %", atcAmount: "WHT Amount",
  netPayableAmount: "Net Amount", particulars: "Particulars", responsibilityCenter: "Responsibility Center", referenceNo: "Reference No",
};
const widths: Record<DetailColumnId, number> = {
  partyName: 190, transactionDetail: 215, amount: 115, grossAmount: 115, vatType: 160, vatPercent: 70,
  vatAmount: 95, netOfVat: 100, atcTreatment: 125, atc: 95, atcPercent: 105, atcAmount: 100,
  netPayableAmount: 115, particulars: 220, responsibilityCenter: 190, referenceNo: 135,
};
const amountColumns = new Set<DetailColumnId>(["amount", "grossAmount", "vatAmount", "netOfVat", "atcAmount", "netPayableAmount"]);

export function JournalVoucherDetailEntryTable({ details: allDetails, isCashAdvanceProcess, maintenanceTypes, taxCodes, partyOptions, responsibilityCenterOptions, onAddPartyName, onAddResponsibilityCenter, onAddDisbursementType, page }: { details: JournalVoucherSourceDetail[]; isCashAdvanceProcess: boolean; maintenanceTypes: JournalVoucherMaintenanceType[]; taxCodes: JournalVoucherLookupTax[]; partyOptions: AppAdvancedDropdownOption[]; responsibilityCenterOptions: AppAdvancedDropdownOption[]; onAddPartyName?: (detailId: string) => void; onAddResponsibilityCenter?: (detailId: string) => void; onAddDisbursementType?: (detailId: string) => void; page: ReturnType<typeof useJournalVoucherFormPage> }) {
  // Employee advance rows are shown in the Liquidation Summary; keep them in form state for accounting.
  const details = useMemo(() => getJournalVoucherVisibleDetails(allDetails, isCashAdvanceProcess), [allDetails, isCashAdvanceProcess]);
  const preferences = useDataEntryTablePreferences<DetailColumnId>({
    storageKey: "journal-voucher-detail-columns-v8",
    defaultColumnOrder: columnIds,
    defaultVisibleColumnIds: defaultVisibleColumns,
    defaultColumnWidths: widths,
    defaultColumnLabels: labels,
    protectedColumnIds: protectedColumns,
  });
  const columnLabel = (id: DetailColumnId) =>
    id === "partyName" && isCashAdvanceProcess && preferences.columnLabels[id] === labels.partyName
      ? JournalVoucherLiquidationVendorNameLabel
      : id === "transactionDetail" && isCashAdvanceProcess && preferences.columnLabels[id] === labels.transactionDetail
      ? JournalVoucherLiquidationDisbursementTypeLabel
      : preferences.columnLabels[id];
  const rows = useMemo<DetailRow[]>(() => details.map((detail, index) => ({
    ...detail,
    amount: getJournalVoucherEnteredAmount(detail),
    id: detail.id ?? `${detail.source}:${detail.voucherNo}:${index}`,
    // A line with no maintenance type (count sheet fund/variance lines, saved records) shows its account title.
    transactionDetail: maintenanceTypes.find((type) => type.id === detail.maintenanceTypeId && type.source === detail.maintenanceTypeSource)?.name || detail.maintenanceTypeName ||
      detail.accountTitle || (detail.source !== "JV" || page.isCountSheetFundDetail(detail) ? resolveJournalVoucherCopiedDisbursementType({ accountCode: detail.accountCode }, maintenanceTypes)?.name || "" : ""),
  })), [details, maintenanceTypes, page]);
  // Cash Advance liquidation records expenses, so only Disbursement Types are offered there.
  const transactionDetailOptions = useMemo<AppAdvancedDropdownOption[]>(() => maintenanceTypes
    .filter((type) => !isCashAdvanceProcess || type.source === "DISBURSEMENT")
    .map((type) => ({
      label: type.source === "DISBURSEMENT" ? "Expenses" : type.source === "SERVICE" ? "Services" : "Collection",
      name: type.name,
      value: `${type.source}:${type.id}`,
    })), [isCashAdvanceProcess, maintenanceTypes]);
  const vatOptions = useMemo<(AppAdvancedDropdownOption & { taxType: string })[]>(() => taxCodes
    .filter((code) => [JournalVoucherInputVatTaxType, JournalVoucherOutputVatTaxType].includes(code.taxType.trim().toUpperCase()) && code.status?.trim().toUpperCase() !== "INACTIVE")
    .map((code) => ({
      taxType: code.taxType.trim().toUpperCase(),
      description: code.taxType.trim().toUpperCase() === JournalVoucherInputVatTaxType ? "Input VAT" : "Output VAT",
      name: `${code.taxDescription} (${code.taxRate}%)`,
      value: code.sourceKey || code.id || code.taxCode,
    })), [taxCodes]);
  const atcOptions = useMemo<(AppAdvancedDropdownOption & { taxType: string })[]>(() => taxCodes
    .filter((code) => [JournalVoucherEwtTaxType, JournalVoucherCwtTaxType, JournalVoucherFwtTaxType].includes(code.taxType.trim().toUpperCase()) && code.status?.trim().toUpperCase() !== "INACTIVE")
    .map((code) => ({
      taxType: code.taxType.trim().toUpperCase(),
      description: code.taxDescription.replace(/^[A-Z]{1,3}\s?\d{0,3}(?:\.\d+)?\s*\|\s*/, "").trim() || code.taxDescription,
      name: `${code.officialAtcCode || code.taxCode} (${Number(code.taxRate)}%) | ${code.taxType.trim().toUpperCase()}`,
      value: code.sourceKey || code.id || code.taxCode,
    })), [taxCodes]);
  const availableColumns = preferences.columnOrder.filter((id) =>
    columnIds.includes(id) && (!page.isCashAdvanceExpenseFlow || !withholdingColumns.has(id)));
  const columns: ModuleDataEntryColumn<DetailRow>[] = availableColumns
    .filter((id) => preferences.visibleColumnIds.includes(id))
    .map((id) => ({
      id,
      header: columnLabel(id),
      width: preferences.columnWidths[id],
      preserveWidth: id === "vatAmount" || id === "atcAmount",
      widthClassName: "w-auto",
      widthMode: "fixed" as const,
      isRemovable: !protectedColumns.has(id),
      renderCell: (row: DetailRow, _index, context) => {
        const errorKey = id === "amount" ? "grossAmount" : id;
        const fieldError = !page.isReadonly ? page.errors.detailErrors?.[row.id]?.[errorKey as "partyName" | "transactionDetail" | "grossAmount"] : undefined;
        if (id === "particulars") return <ModuleDataEntryRemarksCell inputId={context.fieldId} inputName={context.fieldName} isReadonly={page.isReadonly} value={row.particulars}
          dialogTitle="Particulars" placeholder="" textareaId={`${context.fieldId}-dialog`} onChange={(value) => page.updateDetail(row.id, { particulars: value })} />;
        // Amount is what the user enters; Gross Amount is computed from it by the WHT treatment.
        // updateDetail treats a grossAmount patch as the entered amount and recalculates the line.
        if (id === "amount") return <ModuleDataEntryMoneyCell readOnly={page.isReadonly || page.isCountSheetFundDetail(row)} allowNegative id={context.fieldId} name={context.fieldName} isInvalid={Boolean(fieldError)} title={fieldError} value={getJournalVoucherEnteredAmount(row)} onChange={(value) => page.updateDetail(row.id, { grossAmount: parseMoneyNumberInput(value) })} />;
        if (id === "grossAmount") return <ModuleDataEntryReadonlyCell align="right" value={formatJournalVoucherAmount(Number(row.grossAmount ?? 0))} />;
        if (!page.isReadonly && row.source === "JV" && !page.isCountSheetFundDetail(row)) {
          const inputClass = "h-8 w-full min-w-0 bg-transparent px-2 text-sm outline-none focus:bg-white focus:ring-1 focus:ring-[#09265b]";
          if (id === "partyName" || id === "responsibilityCenter") return (
            <ModuleDataEntryDropdownCell
              id={context.fieldId}
              name={context.fieldName}
              value={String(row[id] ?? "")}
              isInvalid={Boolean(fieldError)}
              title={fieldError}
              options={id === "partyName" ? partyOptions : responsibilityCenterOptions}
              searchPlaceholder={id === "partyName" && isCashAdvanceProcess ? "Search Vendor Name" : `Search ${labels[id]}`}
              // Cash Advance liquidation details record the vendor paid by the employee.
              addAction={id === "partyName" && onAddPartyName ? { label: isCashAdvanceProcess ? "Add Vendor" : "Add Party", onClick: () => onAddPartyName(row.id) } : id === "responsibilityCenter" && onAddResponsibilityCenter ? { label: "Add Responsibility Center", onClick: () => onAddResponsibilityCenter(row.id) } : undefined}
              onChange={(value) => page.updateDetail(row.id, { [id]: value })}
            />
          );
          // A prefilled account with no maintenance type (e.g. a count sheet's Cash Over/Short line) still shows its title.
          const accountOnlyValue = !row.maintenanceTypeId && row.accountTitle ? `account:${row.accountCode ?? ""}` : "";
          if (id === "transactionDetail") return (
            <ModuleDataEntryDropdownCell id={context.fieldId} name={context.fieldName} isInvalid={Boolean(fieldError)} title={fieldError} value={row.maintenanceTypeId ? `${row.maintenanceTypeSource}:${row.maintenanceTypeId}` : accountOnlyValue} options={accountOnlyValue ? [...transactionDetailOptions, { value: accountOnlyValue, name: row.accountTitle ?? "", label: row.accountCode ?? "" }] : transactionDetailOptions} searchPlaceholder={isCashAdvanceProcess ? "Search Disbursement Type" : "Search Account Name"} addAction={onAddDisbursementType ? { label: "Add Disbursement Type", onClick: () => onAddDisbursementType(row.id) } : undefined} onChange={(value) => {
              if (value && value === accountOnlyValue) return;
              const selected = maintenanceTypes.find((type) => `${type.source}:${type.id}` === value);
              page.updateDetail(row.id, selected ? { maintenanceTypeId: selected.id, maintenanceTypeSource: selected.source, maintenanceTypeName: selected.name, accountCode: selected.accountCode, accountTitle: selected.accountTitle } : { maintenanceTypeId: "", maintenanceTypeSource: "", maintenanceTypeName: "", accountCode: "", accountTitle: "" });
            }} />
          );
          if (id === "vatType" || id === "atc") {
            const types = id === "vatType" ? [JournalVoucherInputVatTaxType, JournalVoucherOutputVatTaxType] : [JournalVoucherEwtTaxType, JournalVoucherCwtTaxType, JournalVoucherFwtTaxType];
            const selected = resolveJournalVoucherTaxCode(taxCodes, row[id], types);
            const value = selected ? selected.sourceKey || selected.id || selected.taxCode : String(row[id] ?? "");
            const options = id === "vatType" ? vatOptions.filter(option => page.getDetailTaxTypes(row).vat.includes(option.taxType)) : atcOptions.filter(option => page.getDetailTaxTypes(row).atc.includes(option.taxType));
            // Keep saved selections visible while party lookups load or a historical tax is unavailable.
            if (value && !options.some(option => option.value === value)) options.push({
              taxType: selected?.taxType ?? "",
              description: selected?.taxDescription ?? "Saved tax selection",
              name: selected ? (id === "vatType" ? selected.taxDescription : selected.officialAtcCode || selected.taxCode) + " (" + Number(selected.taxRate) + "%)" : value,
              value, disabled: true,
            });
            return <ModuleDataEntryDropdownCell id={context.fieldId} name={context.fieldName} value={value} options={options} menuMinWidth={id === "atc" ? 480 : undefined} optionViewToggle={id === "atc"} readOnly={id === "atc" && (row.atcTreatment !== "Inclusive" && row.atcTreatment !== "Gross Up")} searchPlaceholder={id === "vatType" ? "Search Input or Output VAT" : "Search tax name, code, rate, or description"} onChange={(nextValue) => {
              const nextTax = resolveJournalVoucherTaxCode(taxCodes, nextValue, types);
              page.updateDetail(row.id, id === "vatType" ? { vatType: nextValue, vatPercent: Number(nextTax?.taxRate ?? 0) } : { atc: nextValue, atcPercent: Number(nextTax?.taxRate ?? 0) });
            }} />;
          }
          if (id === "atcTreatment") return (
            <ModuleDataEntryDropdownCell id={context.fieldId} name={context.fieldName} value={row.atcTreatment === "None" ? "" : row.atcTreatment ?? ""} options={AtcTreatmentSelectionOptions} isSearchable={false} onChange={(value) => page.updateDetail(row.id, value === "Inclusive" || value === "Gross Up" ? { atcTreatment: value } : { atcTreatment: "None", atc: "", atcPercent: 0, atcAmount: 0 })} />
          );
          if (id === "referenceNo") return <ModuleDataEntryReadonlyCell value={row.source === "JV" ? "" : `${row.source}:${row.voucherNo}`} />;
          if (id === "netPayableAmount" || id === "vatAmount" || id === "netOfVat" || id === "atcAmount" || id === "vatPercent" || id === "atcPercent") return <ModuleDataEntryReadonlyCell align="right" value={id === "vatPercent" || id === "atcPercent" ? (Number(row[id] ?? 0) ? `${Number(row[id])}%` : "") : Number(row[id] ?? 0) ? formatJournalVoucherAmount(Number(row[id])) : ""} />;
          return <input className={inputClass} value={String(row[id] ?? "")} onChange={(event) => page.updateDetail(row.id, { [id]: event.target.value })} />;
        }
        const value = row[id];
        const tax = id === "vatType" || id === "atc"
          ? resolveJournalVoucherTaxCode(taxCodes, String(value ?? ""), id === "vatType" ? [JournalVoucherInputVatTaxType, JournalVoucherOutputVatTaxType] : [JournalVoucherEwtTaxType, JournalVoucherCwtTaxType, JournalVoucherFwtTaxType])
          : undefined;
        const display = id === "referenceNo" ? (row.source === "JV" ? "" : `${row.source}:${row.voucherNo}`) : amountColumns.has(id)
          ? formatJournalVoucherAmount(Number(value ?? 0))
          : id === "vatPercent" || id === "atcPercent" ? `${Number(value ?? 0)}%`
            : id === "vatType" ? tax?.taxDescription || String(value ?? "")
              : id === "atc" ? tax?.officialAtcCode || tax?.taxCode || String(value ?? "")
                : id === "atcTreatment" && value === "None" ? "" : String(value ?? "");
        return <ModuleDataEntryReadonlyCell align={amountColumns.has(id) || id === "vatPercent" || id === "atcPercent" ? "right" : "left"} value={display} />;
      },
    }));
  const totalDetails = page.isCashAdvanceLiquidation ? details.filter((detail) => detail.source === "JV") : details;
  const totals = totalDetails.reduce((sum, detail) => ({
    amount: sum.amount + getJournalVoucherEnteredAmount(detail),
    grossAmount: sum.grossAmount + Number(detail.grossAmount ?? 0),
    netPayableAmount: sum.netPayableAmount + Number(detail.netPayableAmount ?? 0),
    vatAmount: sum.vatAmount + Number(detail.vatAmount ?? 0),
    netOfVat: sum.netOfVat + Number(detail.netOfVat ?? 0),
    atcAmount: sum.atcAmount + Number(detail.atcAmount ?? 0),
  }), { amount: 0, grossAmount: 0, netPayableAmount: 0, vatAmount: 0, netOfVat: 0, atcAmount: 0 });

  return (
    <>
    <ModuleDataEntry
      headerActions={<JournalVoucherDetailImportPanel isReadonly={page.isReadonly} maintenanceTypes={maintenanceTypes} partyOptions={partyOptions} onImport={page.importDetails} />}
      rowNumberColumnWidth={64}
      autoGrow
      fitColumnsToContainer
      integratedHeader
      bordered
      collapsible
      collapseOnHeaderClick
      sectionNumber={4}
      addButtonLabel="Add Entry"
      title={isCashAdvanceProcess ? JournalVoucherLiquidationDetailsTitle : "Transaction Details"}
      emptyRowLabel="row"
      error={page.errors.sourceDetails ?? page.errors.lines ?? page.errors.balance}
      columns={columns}
      columnOptions={availableColumns.map((id) => ({ id, label: columnLabel(id), width: preferences.columnWidths[id], widthMode: "fixed", isHideable: !protectedColumns.has(id), isVisible: preferences.visibleColumnIds.includes(id) }))}
      rows={rows}
      isReadonly={page.isReadonly}
      isRowReadonly={(row) => row.source !== "JV" || page.isCountSheetFundDetail(row)}
      canConfigureColumnsWhenReadonly
      isDraggable={false}
      summaryRowHeader="Total"
      summaryCells={details.length ? {
        amount: formatJournalVoucherAmount(totals.amount),
        grossAmount: formatJournalVoucherAmount(totals.grossAmount),
        netPayableAmount: formatJournalVoucherAmount(totals.netPayableAmount),
        vatAmount: formatJournalVoucherAmount(totals.vatAmount),
        netOfVat: formatJournalVoucherAmount(totals.netOfVat),
        atcAmount: formatJournalVoucherAmount(totals.atcAmount),
      } : undefined}
      getCellValue={(row, columnId) => columnId === "referenceNo" && row.source !== "JV" ? `${row.source}:${row.voucherNo}` : String(row[columnId as DetailColumnId] ?? "")}
      onAddRows={page.addDetails}
      onDuplicateRow={page.duplicateDetail}
      onInsertRow={page.insertDetail}
      onMoveRow={() => undefined}
      onRemoveRow={page.removeDetail}
      onMoveColumn={(from, to) => { if (columnIds.includes(from as DetailColumnId) && columnIds.includes(to as DetailColumnId)) preferences.handleMoveColumn(from as DetailColumnId, to as DetailColumnId); }}
      onToggleColumnVisibility={(id, visible) => { if (columnIds.includes(id as DetailColumnId)) preferences.handleToggleColumnVisibility(id as DetailColumnId, visible); }}
      onUpdateColumnHeader={(id, header) => { if (columnIds.includes(id as DetailColumnId)) preferences.handleUpdateColumnHeader(id as DetailColumnId, header); }}
      onUpdateColumnWidth={(id, width) => { if (columnIds.includes(id as DetailColumnId)) preferences.handleUpdateColumnWidth(id as DetailColumnId, width); }}
      onFitColumnWidth={(id) => { if (columnIds.includes(id as DetailColumnId)) preferences.handleFitColumnWidth(id as DetailColumnId, rows, (row, columnId) => row[columnId]); }}
      onResetColumns={preferences.handleResetColumns}
    />
    </>
  );
}
