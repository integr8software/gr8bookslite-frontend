import { getSalesInvoiceItemAmounts } from "@/app/src/products/accounting/data/sales/sales-invoice/SalesInvoiceData";
import type { SalesInvoiceAccountEntry, SalesInvoiceLineItem } from "@/app/src/products/accounting/types/sales/sales-invoice/SalesInvoiceTypes";
import type { ModuleDataEntryColumn } from "@/app/src/products/accounting/ui/editable-entry-tables/ModuleDataEntry";
import {
  SalesInvoiceEntryAmountInput,
  SalesInvoiceEntryInput,
} from "@/app/src/products/accounting/ui/sales/sales-invoice/entries/SalesInvoiceEntryCellControls";
import { formatSalesInvoiceEntryAmount } from "@/app/src/products/accounting/ui/sales/sales-invoice/entries/SalesInvoiceEntryRowUtils";

export function createSalesInvoiceItemColumns(
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceLineItem>) => void,
): ModuleDataEntryColumn<SalesInvoiceLineItem>[] {
  return [
    itemTextColumn("itemCode", "Item Code", 108, isReadonly, onUpdateEntry),
    itemTextColumn("name", "Item Name", 150, isReadonly, onUpdateEntry),
    itemTextColumn("uom", "UOM", 68, isReadonly, onUpdateEntry),
    itemAmountColumn("quantity", "Qty", 76, isReadonly, onUpdateEntry),
    itemAmountColumn("price", "Unit Price", 104, isReadonly, onUpdateEntry),
    readOnlyItemAmountColumn("grossAmount", "Gross Amount", 112, "grossAmount"),
    itemAmountColumn("discount", "Discount", 100, isReadonly, onUpdateEntry),
    readOnlyItemAmountColumn("netOfVatAmount", "Net before VAT", 120, "netOfVatAmount"),
    readOnlyItemAmountColumn("vatAmount", "VAT Amount", 104, "vatAmount"),
    readOnlyItemAmountColumn("lineTotal", "Line Total", 108, "lineTotal"),
  ];
}

export function createSalesInvoiceAccountColumns(
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceAccountEntry>) => void,
): ModuleDataEntryColumn<SalesInvoiceAccountEntry>[] {
  return [
    accountTextColumn("accountCode", "Acct Code", 180, isReadonly, onUpdateEntry),
    accountTextColumn("accountTitle", "Acct Title", 320, isReadonly, onUpdateEntry),
    accountAmountColumn("debit", "Debit", 150, isReadonly, onUpdateEntry),
    accountAmountColumn("credit", "Credit", 150, isReadonly, onUpdateEntry),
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
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceAccountEntry>) => void,
): ModuleDataEntryColumn<SalesInvoiceAccountEntry> {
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

function accountAmountColumn(
  id: keyof SalesInvoiceAccountEntry,
  header: string,
  width: number,
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceAccountEntry>) => void,
): ModuleDataEntryColumn<SalesInvoiceAccountEntry> {
  return {
    header,
    id,
    width,
    widthClassName: `w-[${width / 16}rem]`,
    renderCell: (row) => (
      <SalesInvoiceEntryAmountInput
        readOnly={isReadonly}
        value={String(row[id])}
        onValueChange={(value) => onUpdateEntry(row.id, { [id]: value })}
      />
    ),
  };
}
