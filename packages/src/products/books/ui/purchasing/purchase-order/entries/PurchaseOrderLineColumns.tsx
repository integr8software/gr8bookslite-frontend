import { parsePurchaseTypesToSelection } from "@gr8books/frontend/products/books/data/party-management/PartyPurchaseTypeData";
import {
  PurchaseOrderBooleanOptions,
  PurchaseOrderUomOptions,
} from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { formatPurchaseOrderDetailAmount, getPurchaseOrderItemAmounts } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import type { PurchaseOrderItem } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { ItemRecord } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { ServiceMaintenanceOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import type { ModuleDataEntryColumn } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntry";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import { getEwtPercentFromCode } from "@gr8books/frontend/shared/data/tax/TaxData";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

type PurchaseOrderLineColumnKind = "amount" | "date" | "select" | "text";
const AmountColumnKind = "amount";
const SelectColumnKind = "select";
const TextColumnKind = "text";

type PurchaseOrderLineColumnConfig = {
  header: string;
  id: keyof PurchaseOrderItem | "grossAmount" | "grossAfterDiscount" | "netAmount" | "netOfVatAmount" | "remainingPrQty";
  kind: PurchaseOrderLineColumnKind;
  options?: readonly string[];
  width: number;
  widthClassName: string;
};

type PurchaseOrderLineUpdater = (rowId: string, updates: Partial<PurchaseOrderItem>) => void;

export function createPurchaseOrderLineColumns(
  isReadonly: boolean,
  onUpdateEntry: PurchaseOrderLineUpdater,
  purchaseType: string,
  serviceDescriptionOptions: ServiceMaintenanceOptionResponseDto[] = [],
  itemDescriptionOptions: ItemRecord[] = [],
  atcOptions: AppAdvancedDropdownOption[] = [],
  taxCodes: AlphanumericTaxCode[] = [],
  remainingPrQuantityByEntryId: ReadonlyMap<string, number> = new Map(),
): ModuleDataEntryColumn<PurchaseOrderItem>[] {
  const types = parsePurchaseTypesToSelection(purchaseType);
  const isServices = types.length === 1 && types.includes("Services");
  const usesItemMaintenance = types.includes("Goods") || types.includes("Assets");
  const isMixed = usesItemMaintenance && types.includes("Services");

  return PurchaseOrderLineColumnConfigs.map((column) => ({
    header: column.header,
    id: column.id,
    width: column.width,
    widthClassName: column.widthClassName,
    stickyLeft: column.id === "itemCode" || column.id === "barcode" || column.id === "itemName",
    renderCell: (row, _index, context) => (
      <PurchaseOrderLineCell
        atcOptions={atcOptions}
        column={column}
        fieldId={context.fieldId}
        fieldName={context.fieldName}
        isMixed={isMixed}
        isServices={isServices}
        isReadonly={isReadonly}
        itemDescriptionOptions={itemDescriptionOptions}
        row={row}
        remainingPrQuantityByEntryId={remainingPrQuantityByEntryId}
        serviceDescriptionOptions={serviceDescriptionOptions}
        taxCodes={taxCodes}
        usesItemMaintenance={usesItemMaintenance}
        onUpdateEntry={onUpdateEntry}
      />
    ),
  }));
}

function PurchaseOrderLineCell({
  atcOptions,
  column,
  fieldId,
  fieldName,
  isServices,
  isMixed,
  isReadonly,
  itemDescriptionOptions,
  onUpdateEntry,
  remainingPrQuantityByEntryId,
  row,
  serviceDescriptionOptions,
  taxCodes,
  usesItemMaintenance,
}: {
  atcOptions: AppAdvancedDropdownOption[];
  column: PurchaseOrderLineColumnConfig;
  fieldId: string;
  fieldName: string;
  isServices: boolean;
  isMixed: boolean;
  isReadonly: boolean;
  itemDescriptionOptions: ItemRecord[];
  onUpdateEntry: PurchaseOrderLineUpdater;
  remainingPrQuantityByEntryId: ReadonlyMap<string, number>;
  row: PurchaseOrderItem;
  serviceDescriptionOptions: ServiceMaintenanceOptionResponseDto[];
  taxCodes: AlphanumericTaxCode[];
  usesItemMaintenance: boolean;
}) {
  const amounts = getPurchaseOrderItemAmounts(row);

  if (column.id === "remainingPrQty") {
    const remaining = row.purchaseRequestEntryId ? remainingPrQuantityByEntryId.get(row.purchaseRequestEntryId) : undefined;
    return <div className={entryCellDisplayClassName("justify-end tabular-nums")}>{remaining === undefined ? "" : formatPurchaseOrderDetailAmount(remaining)}</div>;
  }

  if (column.id === "grossAmount") {
    return <div className={entryCellDisplayClassName("justify-end tabular-nums")}>{formatPurchaseOrderDetailAmount(amounts.grossAmount)}</div>;
  }

  if (column.id === "discountAmount") {
    return <div className={entryCellDisplayClassName("justify-end tabular-nums")}>{formatPurchaseOrderDetailAmount(amounts.discountAmount)}</div>;
  }

  if (column.id === "grossAfterDiscount") {
    return (
      <div className={entryCellDisplayClassName("justify-end tabular-nums")}>{formatPurchaseOrderDetailAmount(amounts.grossAfterDiscount)}</div>
    );
  }

  if (column.id === "vatAmount") {
    return <div className={entryCellDisplayClassName("justify-end tabular-nums")}>{formatPurchaseOrderDetailAmount(amounts.vatAmount)}</div>;
  }

  if (column.id === "netOfVatAmount") {
    return <div className={entryCellDisplayClassName("justify-end tabular-nums")}>{formatPurchaseOrderDetailAmount(amounts.netOfVatAmount)}</div>;
  }

  if (column.id === "netAmount") {
    return <div className={entryCellDisplayClassName("justify-end tabular-nums")}>{formatPurchaseOrderDetailAmount(amounts.netAmount)}</div>;
  }

  const value = String(row[column.id as keyof PurchaseOrderItem] ?? "");

  if (isMixed && column.id === "itemName") {
    const selectedValue = row.serviceMaintenanceId ? `service:${row.serviceMaintenanceId}` : row.itemId ? `item:${row.itemId}` : value;
    const options = [
      ...itemDescriptionOptions.map((item) => ({ name: item.name, description: "Item", value: `item:${item.id}` })),
      ...serviceDescriptionOptions.map((service) => ({ name: service.serviceName || service.name, description: "Service", value: `service:${service.id}` })),
    ];
    if (selectedValue && !options.some((option) => option.value === selectedValue)) options.unshift({ name: value, description: "Current selection", value: selectedValue });
    return <AppAdvancedDropdown id={fieldId} name={fieldName} value={selectedValue} readOnly={isReadonly} options={options} placeholder="" className={EntryDropdownClassName}
      onChange={(nextValue) => {
        const key = String(nextValue);
        const service = serviceDescriptionOptions.find((item) => `service:${item.id}` === key);
        const item = itemDescriptionOptions.find((item) => `item:${item.id}` === key);
        onUpdateEntry(row.id, service ? getPurchaseOrderServiceUpdates([service], service.serviceName || service.name) : item ? getPurchaseOrderItemAutoFillUpdates([item], item.name) : { itemName: "", itemId: "", serviceMaintenanceId: "", itemCode: "", barcode: "", uom: "" });
      }} />;
  }

  if (usesItemMaintenance && column.id === "itemName") {
    return (
      <AppAdvancedDropdown
        id={fieldId}
        name={fieldName}
        value={value}
        readOnly={isReadonly}
        options={createItemDescriptionDropdownOptions(itemDescriptionOptions, value)}
        placeholder=""
        className={EntryDropdownClassName}
        onChange={(nextValue) => onUpdateEntry(row.id, getPurchaseOrderItemAutoFillUpdates(itemDescriptionOptions, String(nextValue)))}
      />
    );
  }

  if (isServices && column.id === "itemName") {
    return (
      <AppAdvancedDropdown
        id={fieldId}
        name={fieldName}
        value={value}
        readOnly={isReadonly}
        options={createServiceDescriptionDropdownOptions(serviceDescriptionOptions, value)}
        placeholder=""
        className={EntryDropdownClassName}
        onChange={(nextValue) => onUpdateEntry(row.id, getPurchaseOrderServiceUpdates(serviceDescriptionOptions, String(nextValue)))}
      />
    );
  }

  if (usesItemMaintenance && ["itemCode", "barcode", "uom"].includes(column.id)) {
    return (
      <input id={fieldId} name={fieldName} type="text" value={value} readOnly className={entryCellControlClassName("bg-offwhite/35")} />
    );
  }

  if (column.id === "atcCode") {
    const formattedOptions =
      value && !atcOptions.some((opt) => opt.value === value) ? [{ name: value, value }, ...atcOptions] : atcOptions;

    return (
      <AppAdvancedDropdown
        id={fieldId}
        name={fieldName}
        value={value}
        readOnly={isReadonly}
        options={formattedOptions}
        placeholder=""
        isClearable
        isSearchable
        className={EntryDropdownClassName}
        onChange={(nextValue) => {
          const selectedAtc = String(nextValue ?? "");
          const ratePercent = selectedAtc ? getEwtPercentFromCode(selectedAtc, taxCodes) : 0;
          const ewtString = selectedAtc && ratePercent ? `${ratePercent}%` : "";
          onUpdateEntry(row.id, {
            atcCode: selectedAtc,
            ewt: ewtString,

          });
        }}
      />
    );
  }

  if (column.id === "ewt") {
    return (
      <div className={entryCellDisplayClassName("justify-end tabular-nums")} title={`EWT rate: ${value || "0%"}`}>
        {formatPurchaseOrderDetailAmount(amounts.ewtAmount)}
      </div>
    );
  }

  if (column.kind === "select") {
    const displayValue = column.id === "vatInclusive" ? (value === "True" ? "Yes" : "No") : value;
    const options = column.id === "vatInclusive" ? ["No", "Yes"] : column.options ?? [];

    return (
      <AppAdvancedDropdown
        id={fieldId}
        name={fieldName}
        value={displayValue}
        readOnly={isReadonly}
        options={options.map((option) => ({
          name: option,
          value: option,
        }))}
        placeholder=""
        isClearable={false}
        isSearchable={false}
        className={EntryDropdownClassName}
        onChange={(nextValue) => {
          const selectedOption = String(nextValue);
          const selectedValue = column.id === "vatInclusive" ? (selectedOption === "Yes" ? "True" : "False") : selectedOption;

          onUpdateEntry(row.id, { [column.id]: selectedValue });
        }}
      />
    );
  }
  if (column.kind === "amount") {
    return (
      <MoneyNumberField
        id={fieldId}
        name={fieldName}
        value={value}
        readOnly={isReadonly || column.id === "prQuantity"}
        onValueChange={(nextValue) => onUpdateEntry(row.id, { [column.id]: parseMoneyNumberInput(nextValue) })}
        className={entryCellControlClassName("text-right tabular-nums")}
      />
    );
  }

  return (
    <input
      id={fieldId}
      name={fieldName}
      type={column.kind === "date" ? "date" : "text"}
      value={value}
      readOnly={isReadonly}
      onChange={(event) => onUpdateEntry(row.id, { [column.id]: event.target.value })}
      className={entryCellControlClassName()}
    />
  );
}
const EntryDropdownClassName =
  "[&_.app-advanced-dropdown-control]:h-10 [&_.app-advanced-dropdown-control]:rounded-none [&_.app-advanced-dropdown-control]:border-0 [&_.app-advanced-dropdown-control]:bg-transparent [&_.app-advanced-dropdown-control]:px-3 [&_.app-advanced-dropdown-control]:shadow-none [&_.app-advanced-dropdown-control]:focus:ring-2 [&_.app-advanced-dropdown-control]:focus:ring-inset [&_.app-advanced-dropdown-control]:focus:ring-skyblue/35";

function createItemDescriptionDropdownOptions(itemOptions: ItemRecord[], value: string) {
  const dropdownOptions = itemOptions.map((item) => ({ name: item.name, value: item.name }));

  if (value && !dropdownOptions.some((option) => option.value.trim().toLowerCase() === value.trim().toLowerCase())) {
    return [{ name: value, value }, ...dropdownOptions];
  }

  return dropdownOptions;
}

function getPurchaseOrderItemAutoFillUpdates(itemOptions: ItemRecord[], description: string): Partial<PurchaseOrderItem> {
  const selectedItem = itemOptions.find((item) => item.name.trim().toLowerCase() === description.trim().toLowerCase());

  if (!selectedItem) return { itemName: description };

  const price = Number(selectedItem.sellingPrice) || Number(selectedItem.costPrice) || Number(selectedItem.suggestedPrice) || 0;

  return {
    barcode: selectedItem.barcode,
    brand: selectedItem.brand ?? "",
    cost: price,
    itemCategory: selectedItem.category ?? "",
    itemCode: selectedItem.code,
    itemId: selectedItem.id,
    itemName: selectedItem.name,
    model: selectedItem.model ?? "",
    responsibilityCenter: selectedItem.responsibilityCenter ?? "",
    responsibilityCenterId: selectedItem.responsibilityCenterId ?? "",
    serviceMaintenanceId: "",
    uom: selectedItem.uom,
  };
}

function createServiceDescriptionDropdownOptions(serviceOptions: ServiceMaintenanceOptionResponseDto[], value: string) {
  const dropdownOptions = serviceOptions.map((service) => {
    const serviceName = service.serviceName || service.name;
    return { name: serviceName, value: serviceName };
  });

  if (value && !dropdownOptions.some((option) => option.value.trim().toLowerCase() === value.trim().toLowerCase())) {
    return [{ name: value, value }, ...dropdownOptions];
  }

  return dropdownOptions;
}

function getPurchaseOrderServiceUpdates(
  serviceOptions: ServiceMaintenanceOptionResponseDto[],
  description: string,
): Partial<PurchaseOrderItem> {
  const selectedService = serviceOptions.find(
    (service) => (service.serviceName || service.name).trim().toLowerCase() === description.trim().toLowerCase(),
  );

  return {
    barcode: "",
    itemId: "",
    itemCode: "",
    itemName: description,
    serviceMaintenanceId: selectedService?.id ?? "",
    uom: "",
  };
}

function entryCellControlClassName(extraClassName?: string) {
  return joinClasses(
    "h-10 w-full rounded-none border-0 bg-transparent px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:bg-skyblue/10 focus:ring-2 focus:ring-inset focus:ring-skyblue/35 disabled:cursor-not-allowed disabled:bg-offwhite/45 disabled:text-darknavy/35",
    extraClassName,
  );
}

function entryCellDisplayClassName(extraClassName?: string) {
  return joinClasses("flex h-10 w-full items-center px-3 text-sm font-semibold text-darknavy", extraClassName);
}

const PurchaseOrderLineColumnConfigs = [
  column("Item Code", "itemCode", TextColumnKind, 120, "w-[7.5rem]"),
  column("Barcode", "barcode", TextColumnKind, 115, "w-[7.25rem]"),
  column("Description", "itemName", TextColumnKind, 220, "w-[13.75rem]"),
  column("Color", "color", TextColumnKind, 90, "w-[5.75rem]"),
  column("Brand", "brand", TextColumnKind, 100, "w-[6.25rem]"),
  column("Size", "size", TextColumnKind, 90, "w-[5.75rem]"),
  column("Model", "model", TextColumnKind, 110, "w-[7rem]"),
  column("UOM", "uom", SelectColumnKind, 105, "w-[6.5rem]", PurchaseOrderUomOptions),
  column("Lot No.", "lotNo", TextColumnKind, 120, "w-[7.5rem]"),
  column("PR Qty", "prQuantity", AmountColumnKind, 100, "w-[6.25rem]"),
  column("Remaining PR Qty", "remainingPrQty", AmountColumnKind, 145, "w-[9.0625rem]"),
  column("PO Qty", "quantity", AmountColumnKind, 100, "w-[6.25rem]"),
  column("Price", "cost", AmountColumnKind, 110, "w-[7rem]"),
  column("Gross Amount", "grossAmount", AmountColumnKind, 180, "w-[11.25rem]"),
  column("Discount Rate", "discountRate", AmountColumnKind, 130, "w-[8.125rem]"),
  column("Discount Amount", "discountAmount", AmountColumnKind, 140, "w-[8.75rem]"),
  column("Gross After Discount", "grossAfterDiscount", AmountColumnKind, 165, "w-[10.25rem]"),
  column("VAT Amount", "vatAmount", AmountColumnKind, 125, "w-[7.75rem]"),
  column("VATable", "vatable", SelectColumnKind, 110, "w-[6.875rem]", PurchaseOrderBooleanOptions),
  column("VAT Inclusive", "vatInclusive", SelectColumnKind, 125, "w-[7.8125rem]", ["No", "Yes"]),
  column("ATC Code", "atcCode", SelectColumnKind, 140, "w-[8.75rem]"),
  column("EWT Amount", "ewt", AmountColumnKind, 100, "w-[6.25rem]"),
  column("Net of VAT Amount", "netOfVatAmount", AmountColumnKind, 155, "w-[9.75rem]"),
  column("Net Amount", "netAmount", AmountColumnKind, 140, "w-[8.75rem]"),
  column("PR No", "linePrNo", TextColumnKind, 130, "w-[8.25rem]"),
  column("Canvass No.", "canvassNo", TextColumnKind, 140, "w-[8.75rem]"),
];

const GoodsHiddenColumnIds = new Set<PurchaseOrderLineColumnConfig["id"]>(["color", "brand", "size", "model"]);
const ServicesHiddenColumnIds = new Set<PurchaseOrderLineColumnConfig["id"]>([
  "itemCode",
  "barcode",
  "color",
  "brand",
  "size",
  "model",
  "uom",
  "lotNo",
]);
const DefaultVisibleColumnIds = new Set<PurchaseOrderLineColumnConfig["id"]>([
  "itemCode",
  "itemName",
  "uom",
  "prQuantity",
  "quantity",
  "cost",
  "grossAmount",
  "discountAmount",
  "vatAmount",
  "ewt",
  "netAmount",
]);

export function getPurchaseOrderDefaultVisibleColumnIds(purchaseType: string) {
  const normalizedPurchaseType = purchaseType.toLowerCase();
  const hiddenColumns =
    normalizedPurchaseType === "services"
      ? ServicesHiddenColumnIds
      : normalizedPurchaseType === "goods" || normalizedPurchaseType === "assets"
        ? GoodsHiddenColumnIds
        : new Set<PurchaseOrderLineColumnConfig["id"]>();

  return PurchaseOrderLineColumnConfigs.map((column) => column.id).filter(
    (columnId) => DefaultVisibleColumnIds.has(columnId) && !hiddenColumns.has(columnId),
  );
}

function column(
  header: string,
  id: keyof PurchaseOrderItem | "grossAmount" | "grossAfterDiscount" | "netAmount" | "netOfVatAmount" | "remainingPrQty",
  kind: PurchaseOrderLineColumnKind,
  width: number,
  widthClassName: string,
  options?: readonly string[],
): PurchaseOrderLineColumnConfig {
  return { header, id, kind, options, width, widthClassName };
}
