"use client";

import { useMemo } from "react";
import { formatJournalVoucherAmount } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import type { JournalVoucherLookupTax, JournalVoucherMaintenanceType, JournalVoucherSourceDetail } from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import { ModuleDataEntry, type ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { useDataEntryTablePreferences } from "@gr8books/frontend/shared/hooks/module/useDataEntryTablePreferences";
import type { useJournalVoucherFormPage } from "@gr8books/frontend/products/books/hooks/general-journal/journal-voucher/useJournalVoucherFormPage";
import { JournalVoucherInputVatTaxType, JournalVoucherOutputVatTaxType, JournalVoucherEwtTaxType, JournalVoucherCwtTaxType } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";

type DetailRow = JournalVoucherSourceDetail & { id: string; transactionDetail: string };
type DetailColumnId = "partyName" | "transactionDetail" | "grossAmount" | "vatType" | "vatPercent" | "vatAmount" | "netOfVat" | "atc" | "atcTreatment" | "atcPercent" | "netPayableAmount" | "responsibilityCenter";

const columnIds: DetailColumnId[] = ["partyName", "transactionDetail", "grossAmount", "vatType", "vatPercent", "vatAmount", "netOfVat", "atc", "atcTreatment", "atcPercent", "netPayableAmount", "responsibilityCenter"];
const protectedColumns = new Set<DetailColumnId>(["partyName", "transactionDetail", "grossAmount", "netPayableAmount"]);
const labels: Record<DetailColumnId, string> = {
  partyName: "Party Name", transactionDetail: "Transaction Detail", grossAmount: "Gross Amount",
  vatType: "VAT Type", vatPercent: "VAT %", vatAmount: "VAT Amount", netOfVat: "Net of VAT",
  atc: "ATC Code", atcTreatment: "ATC Treatment", atcPercent: "ATC %",
  netPayableAmount: "Net Disbursement", responsibilityCenter: "Responsibility Center",
};
const widths: Record<DetailColumnId, number> = {
  partyName: 190, transactionDetail: 225, grossAmount: 145, vatType: 160, vatPercent: 100,
  vatAmount: 145, netOfVat: 145, atc: 140, atcTreatment: 160, atcPercent: 100,
  netPayableAmount: 155, responsibilityCenter: 180,
};
const amountColumns = new Set<DetailColumnId>(["grossAmount", "vatAmount", "netOfVat", "netPayableAmount"]);

export function JournalVoucherDetailEntryTable({ details, maintenanceTypes, taxCodes, page }: { details: JournalVoucherSourceDetail[]; maintenanceTypes: JournalVoucherMaintenanceType[]; taxCodes: JournalVoucherLookupTax[]; page: ReturnType<typeof useJournalVoucherFormPage> }) {
  const preferences = useDataEntryTablePreferences<DetailColumnId>({
    storageKey: "journal-voucher-detail-columns",
    defaultColumnOrder: columnIds,
    defaultVisibleColumnIds: columnIds.filter((id) => protectedColumns.has(id)),
    defaultColumnWidths: widths,
    defaultColumnLabels: labels,
    protectedColumnIds: protectedColumns,
  });
  const rows = useMemo<DetailRow[]>(() => details.map((detail, index) => ({
    ...detail,
    id: detail.id ?? `${detail.source}:${detail.voucherNo}:${index}`,
    transactionDetail: maintenanceTypes.find((type) => type.id === detail.maintenanceTypeId && type.source === detail.maintenanceTypeSource)?.name || detail.maintenanceTypeName,
  })), [details, maintenanceTypes]);
  const columns: ModuleDataEntryColumn<DetailRow>[] = preferences.columnOrder
    .filter((id) => preferences.visibleColumnIds.includes(id))
    .map((id) => ({
      id,
      header: preferences.columnLabels[id],
      width: preferences.columnWidths[id],
      widthClassName: "",
      widthMode: "fixed" as const,
      isRemovable: !protectedColumns.has(id),
      renderCell: (row: DetailRow) => {
        if (!page.isReadonly && row.source === "JV") {
          const inputClass = "h-8 w-full min-w-0 bg-transparent px-2 text-sm outline-none focus:bg-white focus:ring-1 focus:ring-[#09265b]";
          if (id === "transactionDetail") return (
            <select className={inputClass} value={`${row.maintenanceTypeSource}:${row.maintenanceTypeId}`} onChange={(event) => {
              const selected = maintenanceTypes.find((type) => `${type.source}:${type.id}` === event.target.value);
              page.updateDetail(row.id, selected ? { maintenanceTypeId: selected.id, maintenanceTypeSource: selected.source, maintenanceTypeName: selected.name, accountCode: selected.accountCode, accountTitle: selected.accountTitle } : { maintenanceTypeId: "", maintenanceTypeSource: "", maintenanceTypeName: "", accountCode: "", accountTitle: "" });
            }}>
              <option value=":">Select transaction detail</option>
              {maintenanceTypes.map((type) => <option key={`${type.source}:${type.id}`} value={`${type.source}:${type.id}`}>{type.name}</option>)}
            </select>
          );
          if (id === "vatType" || id === "atc") return (
            <select className={inputClass} value={String(row[id] ?? "")} onChange={(event) => {
              const selected = taxCodes.find((code) => (code.sourceKey || code.id || code.taxCode) === event.target.value);
              page.updateDetail(row.id, id === "vatType" ? { vatType: event.target.value, vatPercent: Number(selected?.taxRate ?? 0) } : { atc: event.target.value, atcPercent: Number(selected?.taxRate ?? 0) });
            }}>
              <option value="">None</option>
              {taxCodes.filter((code) => id === "vatType"
                ? code.taxType === JournalVoucherInputVatTaxType || code.taxType === JournalVoucherOutputVatTaxType
                : code.taxType === JournalVoucherEwtTaxType || code.taxType === JournalVoucherCwtTaxType,
              ).map((code) => <option key={code.id} value={code.sourceKey || code.id || code.taxCode}>{id === "vatType" ? code.taxDescription : code.officialAtcCode || code.taxCode}</option>)}
            </select>
          );
          if (id === "atcTreatment") return (
            <select className={inputClass} value={row.atcTreatment || "None"} onChange={(event) => page.updateDetail(row.id, { atcTreatment: event.target.value })}>
              {(["None", "Inclusive", "Top Up"] as const).map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
          );
          if (amountColumns.has(id) || id === "vatPercent" || id === "atcPercent") return (
            <input type="number" min="0" step="0.01" className={`${inputClass} text-right`} value={Number(row[id] ?? 0)} onChange={(event) => page.updateDetail(row.id, { [id]: Number(event.target.value || 0) })} />
          );
          return <input className={inputClass} value={String(row[id] ?? "")} onChange={(event) => page.updateDetail(row.id, { [id]: event.target.value })} />;
        }
        const value = row[id];
        const tax = id === "vatType" || id === "atc"
          ? taxCodes.find((code) => [code.sourceKey, code.taxCode, code.taxAlias, code.officialAtcCode].some((key) => key?.toLowerCase() === String(value ?? "").toLowerCase()))
          : undefined;
        const display = amountColumns.has(id)
          ? formatJournalVoucherAmount(Number(value ?? 0))
          : id === "vatPercent" || id === "atcPercent" ? `${Number(value ?? 0)}%`
            : id === "vatType" ? tax?.taxDescription || String(value ?? "")
              : id === "atc" ? tax?.officialAtcCode || tax?.taxCode || String(value ?? "")
                : String(value ?? "");
        return <ModuleDataEntryReadonlyCell align={amountColumns.has(id) || id === "vatPercent" || id === "atcPercent" ? "right" : "left"} value={display} />;
      },
    }));
  const totals = details.reduce((sum, detail) => ({
    grossAmount: sum.grossAmount + Number(detail.grossAmount ?? 0),
    netPayableAmount: sum.netPayableAmount + Number(detail.netPayableAmount ?? 0),
    vatAmount: sum.vatAmount + Number(detail.vatAmount ?? 0),
    netOfVat: sum.netOfVat + Number(detail.netOfVat ?? 0),
  }), { grossAmount: 0, netPayableAmount: 0, vatAmount: 0, netOfVat: 0 });

  return (
    <ModuleDataEntry
      rowNumberColumnWidth={48}
      autoGrow
      integratedHeader
      bordered
      collapsible
      collapseOnHeaderClick
      addButtonLabel="Add Entry"
      sectionNumber={4}
      title="Journal Voucher Details"
      emptyRowLabel="row"
      columns={columns}
      columnOptions={preferences.columnOrder.map((id) => ({ id, label: preferences.columnLabels[id], width: preferences.columnWidths[id], widthMode: "fixed", isHideable: !protectedColumns.has(id), isVisible: preferences.visibleColumnIds.includes(id) }))}
      rows={rows}
      isReadonly={page.isReadonly}
      isRowReadonly={(row) => row.source !== "JV"}
      canConfigureColumnsWhenReadonly
      isDraggable={false}
      summaryRowHeader="Totals"
      summaryCells={details.length ? {
        grossAmount: formatJournalVoucherAmount(totals.grossAmount),
        netPayableAmount: formatJournalVoucherAmount(totals.netPayableAmount),
        vatAmount: formatJournalVoucherAmount(totals.vatAmount),
        netOfVat: formatJournalVoucherAmount(totals.netOfVat),
      } : undefined}
      getCellValue={(row, columnId) => String(row[columnId as DetailColumnId] ?? "")}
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
  );
}
