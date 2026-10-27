import { getSalesInvoiceItemAmounts } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import type { SalesInvoiceAccountEntry, SalesInvoiceLineItem } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import {
  AppAdvancedDropdown,
  type AppAdvancedDropdownOption,
} from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import {
  SalesInvoiceEntryAmountInput,
  SalesInvoiceEntryInput,
} from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceEntryCellControls";
import { formatSalesInvoiceEntryAmount } from "@gr8books/frontend/products/books/ui/sales/sales-invoice/entries/SalesInvoiceEntryRowUtils";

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
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceAccountEntry>) => void,
  accounts: Pick<SalesInvoiceAccountEntry, "accountCode" | "accountTitle">[],
  partyName: string,
  particulars: string,
): ModuleDataEntryColumn<SalesInvoiceAccountEntry>[] {
  const accountCodeOptions: AppAdvancedDropdownOption[] = accounts
    .filter((account) => account.accountCode)
    .map((account) => ({ label: account.accountCode, name: account.accountTitle, value: account.accountCode }));
  const accountTitleOptions: AppAdvancedDropdownOption[] = accounts.map((account) => ({
    label: account.accountTitle || account.accountCode,
    name: account.accountCode || account.accountTitle,
    value: account.accountCode || account.accountTitle,
  }));

  return [
    accountLookupColumn("accountCode", "Account Code", 180, isReadonly, onUpdateEntry, accounts, accountCodeOptions),
    accountLookupColumn("accountTitle", "Account Title", 320, isReadonly, onUpdateEntry, accounts, accountTitleOptions),
    accountAmountColumn("debit", "Debit", 150, isReadonly, onUpdateEntry),
    accountAmountColumn("credit", "Credit", 150, isReadonly, onUpdateEntry),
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

function accountLookupColumn(
  id: "accountCode" | "accountTitle",
  header: string,
  width: number,
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceAccountEntry>) => void,
  accounts: Pick<SalesInvoiceAccountEntry, "accountCode" | "accountTitle">[],
  options: AppAdvancedDropdownOption[],
): ModuleDataEntryColumn<SalesInvoiceAccountEntry> {
  return {
    header,
    id,
    width,
    widthClassName: `w-[${width / 16}rem]`,
    renderCell: (row, _index, context) => (
      <AppAdvancedDropdown
        id={context.fieldId}
        name={context.fieldName}
        className="min-w-0 [&_.app-advanced-dropdown-control]:!h-10 [&_.app-advanced-dropdown-control]:!rounded-none [&_.app-advanced-dropdown-control]:!border-0"
        readOnly={isReadonly}
        value={id === "accountCode" ? row.accountCode : row.accountCode || row.accountTitle}
        options={options}
        placeholder=""
        onChange={(value) => {
          const selectedValue = String(value);
          if (!selectedValue) {
            onUpdateEntry(row.id, { accountCode: "", accountTitle: "" });
            return;
          }
          const account = accounts.find((option) => (option.accountCode || option.accountTitle) === selectedValue);
          if (account) onUpdateEntry(row.id, { accountCode: account.accountCode, accountTitle: account.accountTitle });
        }}
      />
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
        value={Number(row[id]) === 0 ? "" : String(row[id])}
        onValueChange={(value) => onUpdateEntry(row.id, { [id]: value })}
      />
    ),
  };
}
