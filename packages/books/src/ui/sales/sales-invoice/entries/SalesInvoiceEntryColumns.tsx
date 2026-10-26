import { getSalesInvoiceItemAmounts } from "@gr8books/books/data/sales/sales-invoice/SalesInvoiceData";
import type { SalesInvoiceAccountEntry, SalesInvoiceLineItem } from "@gr8books/books/types/sales/sales-invoice/SalesInvoiceTypes";
import type { ModuleDataEntryColumn } from "@gr8books/books/ui/editable-entry-tables/ModuleDataEntry";
import {
  SalesInvoiceEntryAmountInput,
  SalesInvoiceEntryInput,
} from "@gr8books/books/ui/sales/sales-invoice/entries/SalesInvoiceEntryCellControls";
import { formatSalesInvoiceEntryAmount } from "@gr8books/books/ui/sales/sales-invoice/entries/SalesInvoiceEntryRowUtils";

export function createSalesInvoiceItemColumns(
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceLineItem>) => void,
): ModuleDataEntryColumn<SalesInvoiceLineItem>[] {
  return [
    itemTextColumn("itemCode", "Item Code", 108, isReadonly, onUpdateEntry),
    itemTextColumn("name", "Item Name", 150, isReadonly, onUpdateEntry),
    itemTextColumn("uom", "UOM", 68, isReadonly, onUpdateEntry),
    itemAmountColumn("quantity", "QTY", 76, isReadonly, onUpdateEntry),
    itemAmountColumn("price", "Unit Price", 104, isReadonly, onUpdateEntry),
    readOnlyItemAmountColumn("grossAmount", "Gross Amount", 112, "grossAmount"),
    itemAmountColumn("discount", "Discount", 100, isReadonly, onUpdateEntry),
    readOnlyItemAmountColumn("netOfVatAmount", "Net before VAT", 120, "netOfVatAmount"),
    readOnlyItemAmountColumn("vatAmount", "VAT Amount", 104, "vatAmount"),
    readOnlyItemAmountColumn("lineTotal", "Net Amount", 108, "lineTotal"),
  ];
}

export function createSalesInvoiceAccountColumns(
  partyName: string,
  particulars: string,
): ModuleDataEntryColumn<SalesInvoiceAccountEntry>[] {
  return [
    accountTextColumn("accountCode", "Account Code", 180),
    accountTextColumn("accountTitle", "Account Title", 320),
    accountAmountColumn("debit", "Debit", 150),
    accountAmountColumn("credit", "Credit", 150),
    { id: "partyName", header: "Party Name", width: 220, widthClassName: "w-[13.75rem]", renderCell: () => <SalesInvoiceEntryInput readOnly value={partyName} onChange={() => undefined} /> },
    { id: "particulars", header: "Particulars", width: 320, widthClassName: "w-[20rem]", renderCell: () => <SalesInvoiceEntryInput readOnly value={particulars} onChange={() => undefined} /> },
  ];
}

function itemTextColumn(
  id: keyof SalesInvoiceLineItem,
  header: string,
  width: number,
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceLineItem>) => void,
): ModuleDataEntryColumn<SalesInvoiceLineItem> {
  return {
    header,
    id,
    width,
    widthClassName: `w-[${width / 16}rem]`,
    renderCell: (row) => (
      <SalesInvoiceEntryInput readOnly={isReadonly} value={String(row[id])} onChange={(value) => onUpdateEntry(row.id, { [id]: value })} />
    ),
  };
}

function itemAmountColumn(
  id: keyof SalesInvoiceLineItem,
  header: string,
  width: number,
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceLineItem>) => void,
): ModuleDataEntryColumn<SalesInvoiceLineItem> {
  return {
    header,
    id,
    width,
    widthClassName: `w-[${width / 16}rem]`,
    renderCell: (row) => (
      <SalesInvoiceEntryAmountInput
        readOnly={isReadonly}
        value={formatSalesInvoiceEntryAmount(Number(String(row[id]).replaceAll(",", "")) || 0)}
        onValueChange={(value) => onUpdateEntry(row.id, { [id]: value })}
      />
    ),
  };
}

function readOnlyItemAmountColumn(
  id: string,
  header: string,
  width: number,
  amountKey: "grossAmount" | "lineTotal" | "netOfVatAmount" | "vatAmount",
): ModuleDataEntryColumn<SalesInvoiceLineItem> {
  return {
    header,
    id,
    width,
    widthClassName: `w-[${width / 16}rem]`,
    renderCell: (row) => (
      <SalesInvoiceEntryAmountInput
        readOnly
        value={formatSalesInvoiceEntryAmount(getSalesInvoiceItemAmounts(row)[amountKey])}
        onValueChange={() => undefined}
      />
    ),
  };
}

function accountTextColumn(
  id: keyof SalesInvoiceAccountEntry,
  header: string,
  width: number,
): ModuleDataEntryColumn<SalesInvoiceAccountEntry> {
  return {
    header,
    id,
    width,
    widthClassName: `w-[${width / 16}rem]`,
    renderCell: (row) => (
      <SalesInvoiceEntryInput readOnly value={String(row[id])} onChange={() => undefined} />
    ),
  };
}

function accountAmountColumn(
  id: keyof SalesInvoiceAccountEntry,
  header: string,
  width: number,
): ModuleDataEntryColumn<SalesInvoiceAccountEntry> {
  return {
    header,
    id,
    width,
    widthClassName: `w-[${width / 16}rem]`,
    renderCell: (row) => (
      <SalesInvoiceEntryAmountInput
        readOnly
        value={Number(row[id]) === 0 ? "" : String(row[id])}
        onValueChange={() => undefined}
      />
    ),
  };
}
