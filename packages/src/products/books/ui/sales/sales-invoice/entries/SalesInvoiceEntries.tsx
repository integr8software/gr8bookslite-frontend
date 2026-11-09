import type { SalesInvoiceAccountEntry, SalesInvoiceLineItem } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import { SalesInvoiceAccountEntryTable } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceAccountEntryTable";
import type { SalesInvoiceEntriesTab } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceEntryTabs";
import { SalesInvoiceItemEntryTable } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceItemEntryTable";
import type { SalesDiscountDisplay } from "@gr8books/frontend/products/books/ui/transactions/sales/SalesDiscountDisplayToggle";

type SalesInvoiceEntriesProps = {
  accountRows: SalesInvoiceAccountEntry[];
  discountDisplay?: SalesDiscountDisplay;
  entryView: SalesInvoiceEntriesTab;
  isReadonly: boolean;
  partyName?: string;
  particulars?: string;
  rows: SalesInvoiceLineItem[];
  onAccountRowsChange: (rows: SalesInvoiceAccountEntry[]) => void;
  onRowsChange: (rows: SalesInvoiceLineItem[]) => void;
};

export function SalesInvoiceEntries({
  accountRows,
  discountDisplay = "entries",
  entryView,
  isReadonly,
  partyName = "",
  particulars = "",
  onAccountRowsChange,
  onRowsChange,
  rows,
}: SalesInvoiceEntriesProps) {
  if (entryView === "accounts") {
    return (
      <SalesInvoiceAccountEntryTable
        isReadonly={isReadonly}
        partyName={partyName}
        particulars={particulars}
        rows={accountRows}
        title="Accounting Entries"
        onRowsChange={onAccountRowsChange}
      />
    );
  }

  return <SalesInvoiceItemEntryTable discountDisplay={discountDisplay} isReadonly={isReadonly} rows={rows} title="Invoice Items" onRowsChange={onRowsChange} />;
}
