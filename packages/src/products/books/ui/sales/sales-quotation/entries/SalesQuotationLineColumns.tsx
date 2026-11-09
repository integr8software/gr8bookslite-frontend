import {
  SalesQuotationBooleanOptions,
  SalesQuotationUomOptions,
} from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import {
  formatSalesQuotationCurrency,
  formatSalesQuotationMoney,
  getSalesQuotationCurrencySymbol,
  getSalesQuotationItemDiscountAmount,
  getSalesQuotationItemEwtAmount,
  getSalesQuotationItemGrossAmount,
  getSalesQuotationItemGrossOfVat,
  getSalesQuotationItemNetOfVatAmount,
  getSalesQuotationItemNetAmount,
  getSalesQuotationItemVatAmount,
} from "@gr8books/frontend/products/books/data/sales/sales-quotation/SalesQuotationData";
import type { SalesQuotationItem } from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { Discount } from "@gr8books/frontend/products/books/types/financial-maintenance/discount-maintenance/DiscountMaintenanceTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import { ModuleDataEntryReadonlyCell } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryReadonlyCell";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

const AmountColumnKind = "amount";
const DateColumnKind = "date";
const SelectColumnKind = "select";
const TextColumnKind = "text";

type SalesQuotationEntryColumnKind = typeof AmountColumnKind | typeof DateColumnKind | typeof SelectColumnKind | typeof TextColumnKind;

type SalesQuotationEntryColumnConfig = {
  header: string;
  id: keyof SalesQuotationItem | "grossAmount" | "grossWithVatAmount" | "discountValue" | "netOfVatAmount" | "netAmount";
  kind: SalesQuotationEntryColumnKind;
  options?: readonly string[];
  width: number;
  widthClassName: string;
};

type SalesQuotationEntryUpdater = (rowId: string, updates: Partial<SalesQuotationItem>) => void;

export function createSalesQuotationLineColumns(
  isReadonly: boolean,
  onUpdateEntry: SalesQuotationEntryUpdater,
  itemOptions: ItemRecord[] = [],
  discountOptions: Discount[] = [],
  isCwtRateFromParty = false,
  currency = "PHP",
  showCurrencySymbols = true,
  showQuotationBreakdown = false,
): ModuleDataEntryColumn<SalesQuotationItem>[] {
  const configs = showQuotationBreakdown
    ? SalesQuotationEntryColumnConfigs
    : SalesQuotationEntryColumnConfigs.filter((column) => column.id !== "grossWithVatAmount" && column.id !== "discountValue");
  return configs.map((column) => ({
    header: column.header,
    id: column.id,
    width: column.width,
    widthClassName: column.widthClassName,
    renderCell: (row, _index, context) => (
      <SalesQuotationEntryCell
        column={column}
        fieldId={context.fieldId}
        fieldName={context.fieldName}
        isReadonly={isReadonly}
        isCwtRateFromParty={isCwtRateFromParty}
        discountOptions={discountOptions}
        currency={currency}
        showCurrencySymbols={showCurrencySymbols}
        itemOptions={itemOptions}
        row={row}
        onUpdateEntry={onUpdateEntry}
      />
    ),
  }));
}

function SalesQuotationEntryCell({
  column,
  fieldId,
  fieldName,
  isReadonly,
  isCwtRateFromParty,
  discountOptions,
  currency,
  showCurrencySymbols,
  itemOptions,
  onUpdateEntry,
  row,
}: {
  column: SalesQuotationEntryColumnConfig;
  fieldId: string;
  fieldName: string;
  isReadonly: boolean;
  isCwtRateFromParty: boolean;
  discountOptions: Discount[];
  currency: string;
  showCurrencySymbols: boolean;
  itemOptions: ItemRecord[];
  onUpdateEntry: SalesQuotationEntryUpdater;
  row: SalesQuotationItem;
}) {
  const formatCellAmount = (amount: number) => showCurrencySymbols
    ? formatSalesQuotationMoney(amount, currency)
    : formatSalesQuotationCurrency(amount);
  if (column.id === "grossAmount") {
    return <ModuleDataEntryReadonlyCell align="right" value={formatCellAmount(getSalesQuotationItemGrossOfVat(row))} />;
  }

  if (column.id === "grossWithVatAmount") {
    return <ModuleDataEntryReadonlyCell align="right" value={formatCellAmount(getSalesQuotationItemGrossAmount(row))} />;
  }

  if (column.id === "discountValue") {
    const selectedDiscount = discountOptions.find((discount) => discount.id === row.discountMaintenanceId);
    const discountType = selectedDiscount?.discountType ?? row.discountValueType;
    const discountValue = selectedDiscount?.amount ?? (discountType === "Fixed" ? row.discountAmount : row.discountPercent ?? 0);
    const displayValue = discountValue > 0
      ? discountType === "Fixed" ? formatCellAmount(discountValue) : `${discountValue}%`
      : "";
    return <ModuleDataEntryReadonlyCell align="right" value={displayValue} />;
  }

  if (column.id === "netOfVatAmount") {
    return <ModuleDataEntryReadonlyCell align="right" value={formatCellAmount(getSalesQuotationItemNetOfVatAmount(row))} />;
  }

  if (column.id === "netAmount") {
    return <ModuleDataEntryReadonlyCell align="right" value={formatCellAmount(getSalesQuotationItemNetAmount(row))} />;
  }

  if (column.id === "vatAmount") {
    return <ModuleDataEntryReadonlyCell align="right" value={formatCellAmount(getSalesQuotationItemVatAmount(row))} />;
  }

  if (column.id === "ewtAmount") {
    return <ModuleDataEntryReadonlyCell align="right" value={formatCellAmount(getSalesQuotationItemEwtAmount(row))} />;
  }

  if (column.id === "discountAmount") {
    return <ModuleDataEntryReadonlyCell align="right" value={formatCellAmount(getSalesQuotationItemDiscountAmount(row))} />;
  }

  if (column.id === "discountMaintenanceId") {
    const options: AppAdvancedDropdownOption[] = discountOptions.map((discount) => ({
      label: `${discount.name} · ${discount.discountType === "Percentage" ? `${discount.amount}%` : formatCellAmount(discount.amount)}`,
      name: discount.name,
      selectedDetails: discount.discountType === "Percentage" ? `${discount.amount}%` : formatCellAmount(discount.amount),
      value: discount.id,
    }));
    const selectedId = row.discountMaintenanceId ?? "";

    if (selectedId && !options.some((option) => option.value === selectedId)) {
      options.unshift({ label: `Discount ${selectedId}`, name: `Discount ${selectedId}`, value: selectedId });
    }

    return (
      <AppAdvancedDropdown
        id={fieldId}
        name={fieldName}
        value={selectedId}
        readOnly={isReadonly}
        options={options}
        placeholder="Select discount"
        searchPlaceholder="Search sales discounts"
        className={entryDropdownClassName()}
        onChange={(nextValue) => {
          const discount = discountOptions.find((option) => option.id === String(nextValue));
          onUpdateEntry(
            row.id,
            discount
              ? {
                  discountMaintenanceId: discount.id,
                  discountValueType: discount.discountType,
                  discountPercent: discount.discountType === "Percentage" ? discount.amount : 0,
                  discountAmount: discount.discountType === "Fixed" ? discount.amount : 0,
                }
              : { discountMaintenanceId: "", discountValueType: "Percentage", discountPercent: 0, discountAmount: 0 },
          );
        }}
      />
    );
  }

  const value = String(row[column.id] ?? "");

  if (column.id === "itemName") {
    const selectedItem = itemOptions.find(
      (item) =>
        item.id === row.itemId || item.code === row.itemCode || item.name.trim().toLowerCase() === row.itemName.trim().toLowerCase(),
    );
    const options: AppAdvancedDropdownOption[] = itemOptions.map((item) => ({
      label: `${item.code} · ${item.name}`,
      name: item.name,
      value: item.id,
    }));
    const selectedValue = selectedItem?.id ?? value;

    if (value && !options.some((option) => option.value === selectedValue)) {
      options.unshift({ label: value, name: value, value: selectedValue });
    }

    return (
      <AppAdvancedDropdown
        id={fieldId}
        name={fieldName}
        value={selectedValue}
        readOnly={isReadonly}
        options={options}
        placeholder="Select item"
        searchPlaceholder="Search item code or name"
        className={entryDropdownClassName()}
        onChange={(nextValue) => {
          const item = itemOptions.find((option) => option.id === String(nextValue));
          onUpdateEntry(row.id, item ? getSalesQuotationItemUpdates(item) : clearSalesQuotationItemSelection());
        }}
      />
    );
  }

  if (["itemCode", "barcode", "itemCategory"].includes(column.id)) {
    return <ModuleDataEntryReadonlyCell value={value} />;
  }

  if (column.kind === SelectColumnKind) {
    return (
      <select
        id={fieldId}
        name={fieldName}
        value={value}
        disabled={isReadonly}
        onChange={(event) => onUpdateEntry(row.id, { [column.id]: event.target.value })}
        className={entryCellControlClassName()}
      >
        {(column.options ?? []).map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    );
  }

  if (column.kind === AmountColumnKind) {
    if (column.id === "ewtRate") {
      return (
        <div className="relative">
          <MoneyNumberField
            id={fieldId}
            name={fieldName}
            value={value}
            readOnly={isReadonly || isCwtRateFromParty}
            onValueChange={(nextValue) => onUpdateEntry(row.id, { ewtRate: Number(nextValue) || 0 })}
            className={entryCellControlClassName("sales-quotation-cwt-rate-input text-right tabular-nums")}
            aria-label="CWT rate"
          />
          <span className="pointer-events-none absolute inset-y-0 right-1 flex items-center text-xs text-darknavy/60">%</span>
        </div>
      );
    }
    if (column.id === "itemPrice") {
      const priceInput = (
        <MoneyNumberField
          id={fieldId}
          name={fieldName}
          value={value}
          readOnly={isReadonly}
          onValueChange={(nextValue) => onUpdateEntry(row.id, { itemPrice: Number(nextValue) || 0 })}
          className={entryCellControlClassName(showCurrencySymbols ? "pl-8 text-right tabular-nums" : "text-right tabular-nums")}
          aria-label="Unit price"
        />
      );
      if (!showCurrencySymbols) return priceInput;
      return (
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-2 flex items-center text-sm text-darknavy/60">
            {getSalesQuotationCurrencySymbol(currency)}
          </span>
          {priceInput}
        </div>
      );
    }
    return (
      <MoneyNumberField
        id={fieldId}
        name={fieldName}
        value={value}
        readOnly={isReadonly}
        onValueChange={(nextValue) => onUpdateEntry(row.id, { [column.id]: Number(nextValue) })}
        className={entryCellControlClassName("text-right tabular-nums")}
      />
    );
  }

  return (
    <input
      id={fieldId}
      name={fieldName}
      type={column.kind === DateColumnKind ? "date" : "text"}
      value={value}
      readOnly={isReadonly}
      onChange={(event) => onUpdateEntry(row.id, { [column.id]: event.target.value })}
      className={entryCellControlClassName()}
    />
  );
}

function entryCellControlClassName(extraClassName?: string) {
  return joinClasses(
    "h-10 w-full rounded-none border-0 bg-transparent px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:bg-skyblue/10 focus:ring-2 focus:ring-inset focus:ring-skyblue/35 disabled:cursor-not-allowed disabled:bg-offwhite/45 disabled:text-darknavy/35",
    extraClassName,
  );
}

function entryDropdownClassName() {
  return "[&_.app-advanced-dropdown-control]:h-10 [&_.app-advanced-dropdown-control]:rounded-none [&_.app-advanced-dropdown-control]:border-0 [&_.app-advanced-dropdown-control]:bg-transparent [&_.app-advanced-dropdown-control]:px-3 [&_.app-advanced-dropdown-control]:shadow-none [&_.app-advanced-dropdown-control]:focus:ring-2 [&_.app-advanced-dropdown-control]:focus:ring-inset [&_.app-advanced-dropdown-control]:focus:ring-skyblue/35";
}

function getSalesQuotationItemUpdates(item: ItemRecord): Partial<SalesQuotationItem> {
  return {
    itemId: item.id,
    itemCode: item.code,
    barcode: item.barcode,
    itemName: item.name,
    itemCategory: item.category,
    uom: item.uom || "PC",
    itemPrice: item.sellingPrice,
    vatable: isSalesQuotationItemVatable(item.taxTreatment) ? "True" : "False",
    vatInclusive: isSalesQuotationItemVatInclusive(item.taxTreatment) ? "True" : "False",
    responsibilityCenter: item.responsibilityCenter,
  };
}

function isSalesQuotationItemVatable(taxTreatment: string) {
  const normalized = taxTreatment.trim().toLowerCase();
  if (!normalized) return false;
  return !normalized.includes("non-vat") && !normalized.includes("exempt") && !normalized.includes("zero rated") && !normalized.includes("zero-rated");
}

function isSalesQuotationItemVatInclusive(taxTreatment: string) {
  return taxTreatment.trim().toLowerCase().includes("inclusive");
}

function clearSalesQuotationItemSelection(): Partial<SalesQuotationItem> {
  return {
    itemId: "",
    itemCode: "",
    barcode: "",
    itemName: "",
    itemCategory: "",
    uom: "PC",
    itemPrice: 0,
    responsibilityCenter: "",
  };
}

const SalesQuotationEntryColumnConfigs = [
  column("Item Code", "itemCode", TextColumnKind, 120, "w-[7.5rem]"),
  column("Barcode", "barcode", TextColumnKind, 130, "w-[8rem]"),
  column("Item Name", "itemName", TextColumnKind, 160, "w-[10rem]"),
  column("Item Category", "itemCategory", TextColumnKind, 180, "w-[11.25rem]"),
  column("UOM", "uom", SelectColumnKind, 130, "w-[8rem]", SalesQuotationUomOptions),
  column("Qty", "quantity", AmountColumnKind, 90, "w-[5.75rem]"),
  column("Unit Price", "itemPrice", AmountColumnKind, 110, "w-[7rem]"),
  column("Total Amount", "grossAmount", AmountColumnKind, 150, "w-[9.5rem]"),
  column("VAT", "vatAmount", AmountColumnKind, 110, "w-[7rem]"),
  column("Gross Amount", "grossWithVatAmount", AmountColumnKind, 135, "w-[8.5rem]"),
  column("Discount", "discountMaintenanceId", TextColumnKind, 190, "w-[12rem]"),
  column("Discount % / Amount", "discountValue", AmountColumnKind, 140, "w-[8.75rem]"),
  column("Discount Amount", "discountAmount", AmountColumnKind, 115, "w-[7.25rem]"),
  column("CWT Rate (%)", "ewtRate", AmountColumnKind, 130, "w-[8.125rem]"),
  column("CWT Amount", "ewtAmount", AmountColumnKind, 130, "w-[8.125rem]"),
  column("Net of VAT", "netOfVatAmount", AmountColumnKind, 110, "w-[7rem]"),
  column("Net Amount", "netAmount", AmountColumnKind, 110, "w-[7rem]"),
  column("VATable", "vatable", SelectColumnKind, 100, "w-[6.25rem]", SalesQuotationBooleanOptions),
  column("VAT Inc.", "vatInclusive", SelectColumnKind, 120, "w-[7.5rem]", SalesQuotationBooleanOptions),
  column("VAT Type", "vatType", TextColumnKind, 170, "w-[10.5rem]"),
  column("Res. Center", "responsibilityCenter", TextColumnKind, 190, "w-[12rem]"),
];

function column(
  header: string,
  id: keyof SalesQuotationItem | "grossAmount" | "grossWithVatAmount" | "discountValue" | "netOfVatAmount" | "netAmount",
  kind: SalesQuotationEntryColumnKind,
  width: number,
  widthClassName: string,
  options?: readonly string[],
): SalesQuotationEntryColumnConfig {
  return { header, id, kind, options, width, widthClassName };
}
