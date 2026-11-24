import type { SalesInvoiceAccountEntry, SalesInvoiceLineItem } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import type { SalesInvoiceReceiptLineBalance, SalesInvoiceVatContext } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
import { SalesInvoiceAccountEntryTable } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceAccountEntryTable";
import type { SalesInvoiceEntriesTab } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceEntryTabs";
import { SalesInvoiceItemEntryTable } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceItemEntryTable";
import type { SalesInvoiceDiscountControls } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceEntryColumns";

type SalesInvoiceEntriesProps = {
  accountRows: SalesInvoiceAccountEntry[];
  entryView: SalesInvoiceEntriesTab;
  isReadonly: boolean;
  partyName?: string;
  particulars?: string;
  receiptLineBalances?: Record<string, SalesInvoiceReceiptLineBalance>;
  rows: SalesInvoiceLineItem[];
  vatContext?: SalesInvoiceVatContext;
  discountControls?: SalesInvoiceDiscountControls;
  onAccountRowsChange: (rows: SalesInvoiceAccountEntry[]) => void;
  onRowsChange: (rows: SalesInvoiceLineItem[]) => void;
};

export function SalesInvoiceEntries({
  accountRows,
  entryView,
  isReadonly,
  partyName = "",
  particulars = "",
  onAccountRowsChange,
  onRowsChange,
  receiptLineBalances,
  rows,
  vatContext,
  discountControls,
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

  return <SalesInvoiceItemEntryTable isReadonly={isReadonly} receiptLineBalances={receiptLineBalances} rows={rows} vatContext={vatContext} discountControls={discountControls} title="Invoice Items" onRowsChange={onRowsChange} />;
}
