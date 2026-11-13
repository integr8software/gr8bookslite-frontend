import { getSalesInvoiceItemAmounts } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import { SalesInvoiceEwtTypeOptions } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceOptions";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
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
  itemOptions: ItemRecord[],
): ModuleDataEntryColumn<SalesInvoiceLineItem>[] {
  return [
    itemTextColumn("itemCode", "Item Code", 108, true, onUpdateEntry),
    itemNameColumn(isReadonly, onUpdateEntry, itemOptions),
    itemTextColumn("uom", "UOM", 68, true, onUpdateEntry),
    itemAmountColumn("quantity", "QTY", 76, isReadonly, onUpdateEntry),
    itemAmountColumn("price", "Unit Price", 104, isReadonly, onUpdateEntry),
    readOnlyItemAmountColumn("grossAmount", "Gross Amount", 112, "grossAmount"),
    itemAmountColumn("discount", "Discount", 100, isReadonly, onUpdateEntry),
    readOnlyItemAmountColumn("netOfVatAmount", "Net before VAT", 120, "netOfVatAmount"),
    readOnlyItemAmountColumn("vatAmount", "VAT Amount", 104, "vatAmount"),
    ewtRateColumn(isReadonly, onUpdateEntry),
    readOnlyItemAmountColumn("ewtAmount", "CWT Amount", 104, "ewtAmount"),
    readOnlyItemAmountColumn("lineTotal", "Net Amount", 108, "lineTotal"),
  ];
}

function itemNameColumn(
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceLineItem>) => void,
  itemOptions: ItemRecord[],
): ModuleDataEntryColumn<SalesInvoiceLineItem> {
  return {
    header: "Item Name",
    id: "name",
    width: 150,
    widthClassName: "w-[9.375rem]",
    renderCell: (row, _index, context) => {
      const selectedItem = itemOptions.find(
        (item) => item.id === row.itemId || item.code === row.itemCode || item.name.trim().toLowerCase() === row.name.trim().toLowerCase(),
      );
      const options: AppAdvancedDropdownOption[] = itemOptions.map((item) => ({
        label: `${item.code} · ${item.name}`,
        name: item.name,
        value: item.id,
      }));
      const selectedValue = selectedItem?.id ?? (row.itemId || row.name);

      if (row.name && !options.some((option) => option.value === selectedValue)) {
        options.unshift({ label: row.name, name: row.name, value: selectedValue });
      }

      return (
        <AppAdvancedDropdown
          id={context.fieldId}
          name={context.fieldName}
          className="min-w-0 [&_.app-advanced-dropdown-control]:!h-10 [&_.app-advanced-dropdown-control]:!rounded-none [&_.app-advanced-dropdown-control]:!border-0"
          readOnly={isReadonly}
          value={selectedValue}
          options={options}
          placeholder="Select item"
          searchPlaceholder="Search item code or name"
          onChange={(value) => {
            const item = itemOptions.find((option) => option.id === String(value));
            onUpdateEntry(row.id, item ? getSalesInvoiceItemUpdates(item) : clearSalesInvoiceItemSelection());
          }}
        />
      );
    },
  };
}

function getSalesInvoiceItemUpdates(item: ItemRecord): Partial<SalesInvoiceLineItem> {
  const taxTreatment = item.taxTreatment.trim();
  const normalizedTaxTreatment = taxTreatment.toLowerCase();
  const isVatExempt = normalizedTaxTreatment.includes("exempt");
  const isZeroRated = normalizedTaxTreatment.includes("zero rated") || normalizedTaxTreatment.includes("zero-rated");
  const isVatable = Boolean(taxTreatment) &&
    !normalizedTaxTreatment.includes("non-vat") &&
    !isVatExempt &&
    !isZeroRated;

  return {
    itemId: item.id,
    itemCode: item.code,
    barcode: item.barcode,
    name: item.name,
    uom: item.uom || "PC",
    price: item.sellingPrice.toFixed(4),
    discount: "0.00",
    vatType: isVatExempt ? "VAT Exempt" : isZeroRated ? "Zero Rated" : isVatable ? "VATable" : "",
    vatable: isVatable ? "True" : "False",
    vatInc: isVatable && normalizedTaxTreatment.includes("inclusive") ? "True" : "False",
    vatAmount: "0.00",
    ewtType: "0.00",
    ewtAmount: "0.00",
    withEwt: "False",
  };
}

function clearSalesInvoiceItemSelection(): Partial<SalesInvoiceLineItem> {
  return {
    itemId: "",
    itemCode: "",
    barcode: "",
    name: "",
    uom: "",
    price: "0.0000",
    discount: "0.00",
    vatType: "",
    vatable: "False",
    vatInc: "False",
    vatAmount: "0.00",
    ewtType: "0.00",
    ewtAmount: "0.00",
    withEwt: "False",
  };
}

function ewtRateColumn(
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceLineItem>) => void,
): ModuleDataEntryColumn<SalesInvoiceLineItem> {
  return {
    header: "CWT %",
    id: "ewtType",
    width: 96,
    widthClassName: "w-[6rem]",
    renderCell: (row, _index, context) => {
      const currentRate = String(row.ewtType || "0.00");
      const options = SalesInvoiceEwtTypeOptions.some((option) => option.value === currentRate)
        ? SalesInvoiceEwtTypeOptions
        : [...SalesInvoiceEwtTypeOptions, { name: currentRate, value: currentRate }];

      return (
        <AppAdvancedDropdown
          id={context.fieldId}
          name={context.fieldName}
          className="min-w-0 [&_.app-advanced-dropdown-control]:!h-10 [&_.app-advanced-dropdown-control]:!rounded-none [&_.app-advanced-dropdown-control]:!border-0"
          readOnly={isReadonly}
          value={currentRate}
          options={options}
          placeholder="0.00%"
          onChange={(value) => {
            const rate = String(value || "0.00");
            onUpdateEntry(row.id, { ewtType: rate, withEwt: Number(rate) > 0 ? "True" : "False" });
          }}
        />
      );
    },
  };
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
    .map((account) => ({ label: account.accountTitle, name: account.accountCode, value: account.accountCode }));
  const accountTitleOptions: AppAdvancedDropdownOption[] = accounts.map((account) => ({
    label: account.accountCode || account.accountTitle,
    name: account.accountTitle || account.accountCode,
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
  amountKey: "ewtAmount" | "grossAmount" | "lineTotal" | "netOfVatAmount" | "vatAmount",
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
