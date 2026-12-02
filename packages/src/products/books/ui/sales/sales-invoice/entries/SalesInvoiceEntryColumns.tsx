import { getSalesInvoiceItemAmounts, getSalesInvoiceLineVatRate } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceData";
import { SalesInvoiceEwtTypeOptions } from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceOptions";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import type { SalesInvoiceAccountEntry, SalesInvoiceLineItem } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import {
  getSalesInvoiceItemPricing,
  type SalesInvoiceReceiptLineBalance,
  type SalesInvoiceVatContext,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceFactories";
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
  receiptLineBalances: Record<string, SalesInvoiceReceiptLineBalance> = {},
  vatContext?: SalesInvoiceVatContext,
  discountOptions: Discount[] = [],
  discountControls: SalesInvoiceDiscountControls = DefaultSalesInvoiceDiscountControls,
): ModuleDataEntryColumn<SalesInvoiceLineItem>[] {
  return [
    itemTextColumn("itemCode", "Item Code", 108, true, onUpdateEntry),
    itemNameColumn(isReadonly, onUpdateEntry, itemOptions, vatContext),
    itemTextColumn("uom", "UOM", 68, true, onUpdateEntry),
    itemAmountColumn("quantity", "QTY", 76, isReadonly, onUpdateEntry),
    receiptBalanceColumn("drQty", "DR Qty", 84, receiptLineBalances),
    receiptBalanceColumn("unservedDrQty", "Unserved DR Qty", 120, receiptLineBalances),
    itemAmountColumn("price", "Unit Price", 104, isReadonly, onUpdateEntry),
    readOnlyItemAmountColumn("grossAmount", "Gross Amount", 112, "grossAmount"),
    ...discountColumns(isReadonly, onUpdateEntry, discountOptions, discountControls),
    readOnlyItemAmountColumn("netOfVatAmount", "Net before VAT", 120, "netOfVatAmount"),
    vatRateColumn(),
    readOnlyItemAmountColumn("vatAmount", "VAT Amount", 104, "vatAmount"),
    ewtRateColumn(isReadonly, onUpdateEntry),
    readOnlyItemAmountColumn("ewtAmount", "CWT Amount", 104, "ewtAmount"),
    readOnlyItemAmountColumn("lineTotal", "Net Amount", 108, "lineTotal"),
    readOnlyItemAmountColumn("netAmount", "Expected Collection", 132, "netAmount"),
  ];
}

function itemNameColumn(
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceLineItem>) => void,
  itemOptions: ItemRecord[],
  vatContext?: SalesInvoiceVatContext,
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
            onUpdateEntry(row.id, item ? getSalesInvoiceItemUpdates(item, vatContext) : clearSalesInvoiceItemSelection());
          }}
        />
      );
    },
  };
}

function getSalesInvoiceItemUpdates(item: ItemRecord, vatContext?: SalesInvoiceVatContext): Partial<SalesInvoiceLineItem> {
  return {
    itemId: item.id,
    itemCode: item.code,
    barcode: item.barcode,
    name: item.name,
    uom: item.uom || "PC",
    ...getSalesInvoiceItemPricing(item, vatContext),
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
  amountKey: "ewtAmount" | "grossAmount" | "lineTotal" | "netAmount" | "netOfVatAmount" | "vatAmount",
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

export type SalesInvoiceDiscountControls = { allowManual: boolean; maxPercent: number };
export const DefaultSalesInvoiceDiscountControls: SalesInvoiceDiscountControls = { allowManual: true, maxPercent: 0 };

const discountDropdownClassName =
  "min-w-0 [&_.app-advanced-dropdown-control]:!h-10 [&_.app-advanced-dropdown-control]:!rounded-none [&_.app-advanced-dropdown-control]:!border-0";

/**
 * Discount, Disc. Type, Disc. Rate % and Disc. Amount. Without "Allow manual line discounts" only the
 * Discount Maintenance pick is editable, and lines copied from a Delivery Receipt keep the Sales Order discount.
 */
function discountColumns(
  isReadonly: boolean,
  onUpdateEntry: (rowId: string, updates: Partial<SalesInvoiceLineItem>) => void,
  discountOptions: Discount[],
  controls: SalesInvoiceDiscountControls,
): ModuleDataEntryColumn<SalesInvoiceLineItem>[] {
  const salesDiscounts = discountOptions.filter((discount) => discount.type === "Sales" && discount.status === "Active");
  const lineLocked = (row: SalesInvoiceLineItem) => isReadonly || (Boolean(row.sourceDeliveryReceiptLineId) && !controls.allowManual);
  const manualLocked = (row: SalesInvoiceLineItem) => lineLocked(row) || !controls.allowManual;
  const valueLabel = (discount: Discount) =>
    discount.discountType === "Percentage" ? `${discount.amount}%` : formatSalesInvoiceEntryAmount(discount.amount);
  return [
    {
      header: "Discount",
      id: "discountMaintenanceId",
      width: 170,
      widthClassName: "w-[10.625rem]",
      renderCell: (row, _index, context) => {
        const options: AppAdvancedDropdownOption[] = salesDiscounts.map((discount) => ({
          label: `${discount.name} · ${valueLabel(discount)}`,
          name: discount.name,
          selectedDetails: valueLabel(discount),
          value: discount.id,
        }));
        const selectedId = row.discountMaintenanceId ?? "";
        if (selectedId && !options.some((option) => option.value === selectedId)) {
          options.unshift({ label: `Discount ${selectedId}`, name: `Discount ${selectedId}`, value: selectedId });
        }
        return (
          <AppAdvancedDropdown
            id={context.fieldId}
            name={context.fieldName}
            className={discountDropdownClassName}
            readOnly={lineLocked(row)}
            value={selectedId}
            options={options}
            placeholder="No discount"
            searchPlaceholder="Search sales discounts"
            onChange={(value) => {
              const discount = salesDiscounts.find((option) => option.id === String(value));
              onUpdateEntry(
                row.id,
                discount
                  ? {
                      discountMaintenanceId: discount.id,
                      discountValueType: discount.discountType,
                      discountRate: discount.discountType === "Percentage" ? discount.amount.toFixed(2) : "0.00",
                      discount: discount.discountType === "Fixed" ? discount.amount.toFixed(2) : "0.00",
                    }
                  : { discountMaintenanceId: "", discountValueType: "Fixed", discountRate: "0.00", discount: "0.00" },
              );
            }}
          />
        );
      },
    },
    {
      header: "Disc. Type",
      id: "discountValueType",
      width: 120,
      widthClassName: "w-[7.5rem]",
      renderCell: (row, _index, context) => (
        <select
          id={context.fieldId}
          name={context.fieldName}
          value={row.discountValueType ?? "Fixed"}
          disabled={manualLocked(row)}
          onChange={(event) =>
            onUpdateEntry(row.id, {
              discountMaintenanceId: "",
              discountValueType: event.target.value as SalesInvoiceLineItem["discountValueType"],
              discountRate: "0.00",
              discount: "0.00",
            })
          }
          className="h-10 w-full min-w-0 border-0 bg-transparent px-2 text-sm text-darknavy disabled:opacity-70"
        >
          <option value="Percentage">Percentage</option>
          <option value="Fixed">Fixed amount</option>
        </select>
      ),
    },
    {
      header: "Disc. Rate %",
      id: "discountRate",
      width: 96,
      widthClassName: "w-[6rem]",
      renderCell: (row) =>
        row.discountValueType === "Percentage" ? (
          <SalesInvoiceEntryAmountInput
            readOnly={manualLocked(row)}
            value={formatSalesInvoiceEntryAmount(Number(String(row.discountRate ?? "0").replaceAll(",", "")) || 0)}
            onValueChange={(value) => onUpdateEntry(row.id, { discountRate: value, discountMaintenanceId: "" })}
          />
        ) : (
          <SalesInvoiceEntryInput readOnly value="—" onChange={() => undefined} />
        ),
    },
    {
      header: "Disc. Amount",
      id: "discount",
      width: 108,
      widthClassName: "w-[6.75rem]",
      renderCell: (row) => (
        <SalesInvoiceEntryAmountInput
          readOnly={manualLocked(row) || row.discountValueType === "Percentage"}
          value={formatSalesInvoiceEntryAmount(getSalesInvoiceItemAmounts(row).discountAmount)}
          onValueChange={(value) => onUpdateEntry(row.id, { discount: value, discountMaintenanceId: "" })}
        />
      ),
    },
  ];
}

// Read-only VAT rate resolved from company, customer and item tax settings ("-" for non-VAT lines).
function vatRateColumn(): ModuleDataEntryColumn<SalesInvoiceLineItem> {
  return {
    header: "VAT Rate",
    id: "vatRate",
    width: 84,
    widthClassName: "w-[5.25rem]",
    renderCell: (row) => {
      const isVatable = String(row.vatable).toLowerCase() === "true" || row.vatType === "VATable";
      const label = isVatable ? `${getSalesInvoiceLineVatRate(row).toFixed(2)}%` : row.vatType || "—";
      return <SalesInvoiceEntryInput readOnly value={label} onChange={() => undefined} />;
    },
  };
}

// Read-only DR Qty / Unserved DR Qty. Lines not copied from a Delivery Receipt show a dash.
function receiptBalanceColumn(
  id: "drQty" | "unservedDrQty",
  header: string,
  width: number,
  receiptLineBalances: Record<string, SalesInvoiceReceiptLineBalance>,
): ModuleDataEntryColumn<SalesInvoiceLineItem> {
  return {
    header,
    id,
    width,
    widthClassName: `w-[${width / 16}rem]`,
    renderCell: (row) => {
      const balance = receiptLineBalances[row.id];
      if (!balance) return <SalesInvoiceEntryInput readOnly value="—" onChange={() => undefined} />;
      return (
        <SalesInvoiceEntryAmountInput
          readOnly
          value={formatSalesInvoiceEntryAmount(id === "drQty" ? balance.drQty : balance.unservedQty)}
          onValueChange={() => undefined}
        />
      );
    },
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
