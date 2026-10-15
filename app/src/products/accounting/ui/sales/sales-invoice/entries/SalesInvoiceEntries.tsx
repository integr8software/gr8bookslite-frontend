import type { SalesInvoiceAccountEntry, SalesInvoiceLineItem } from "@/app/src/products/accounting/types/sales/sales-invoice/SalesInvoiceTypes";
import { SalesInvoiceAccountEntryTable } from "@/app/src/products/accounting/ui/sales/sales-invoice/entries/SalesInvoiceAccountEntryTable";
import type { SalesInvoiceEntriesTab } from "@/app/src/products/accounting/ui/sales/sales-invoice/entries/SalesInvoiceEntryTabs";
import { SalesInvoiceItemEntryTable } from "@/app/src/products/accounting/ui/sales/sales-invoice/entries/SalesInvoiceItemEntryTable";

type SalesInvoiceEntriesProps = {
  accountRows: SalesInvoiceAccountEntry[];
  entryView: SalesInvoiceEntriesTab;
  isReadonly: boolean;
  rows: SalesInvoiceLineItem[];
  onAccountRowsChange: (rows: SalesInvoiceAccountEntry[]) => void;
  onRowsChange: (rows: SalesInvoiceLineItem[]) => void;
};

export function SalesInvoiceEntries({
  accountRows,
  entryView,
  isReadonly,
  onAccountRowsChange,
  onRowsChange,
  rows,
}: SalesInvoiceEntriesProps) {
  if (entryView === "accounts") {
    return (
      <SalesInvoiceAccountEntryTable
        isReadonly={isReadonly}
        rows={accountRows}
        title="Accounting Entries"
        onRowsChange={onAccountRowsChange}
      />
    );
  }

  return <SalesInvoiceItemEntryTable isReadonly={isReadonly} rows={rows} title="Invoice Items" onRowsChange={onRowsChange} />;
}
