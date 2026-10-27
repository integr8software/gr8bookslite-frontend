import type { ChangeEventHandler } from "react";
import type { ItemFormErrors, ItemFormValues } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ItemTabField, ItemTabPanel, ItemDecimalInput, itemFieldClassName } from "./ItemTabPrimitives";

type InventoryProps = {
  errors: ItemFormErrors;
  isReadonly: boolean;
  values: ItemFormValues;
  warehouseOptions: AppAdvancedDropdownOption[];
  onFieldChange: <TKey extends keyof ItemFormValues>(field: TKey, value: ItemFormValues[TKey]) => void;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
};

export function Inventory({ errors, isReadonly, values, warehouseOptions, onFieldChange, onInputChange }: InventoryProps) {
  const textFields: Array<[keyof ItemFormValues, string, string]> = [
    ["defaultLocation", "Default Location", "WH-A-Z1-R01-S02-B03"],
    ["defaultZone", "Zone", "Zone A"],
    ["defaultRack", "Rack", "R01"],
    ["defaultShelf", "Shelf", "S02"],
    ["defaultBin", "Bin", "B03"],
    ["defaultLotNo", "Lot No.", "LOT-2026-001"],
    ["leadTime", "Lead Time", "3 days"],
  ];
  return (
    <ItemTabPanel title="Inventory">
      <ItemTabField label="Default Warehouse" error={errors.defaultWarehouse}>
        <AppAdvancedDropdown
          isClearable
          options={warehouseOptions}
          placeholder="--Select Default Warehouse--"
          readOnly={isReadonly}
          value={values.defaultWarehouse}
          onChange={(value) => onFieldChange("defaultWarehouse", String(value))}
        />
      </ItemTabField>
      {textFields.map(([name, label, placeholder]) => (
        <ItemTabField key={name} label={label} error={errors[name]}>
          <input
            name={name}
            value={String(values[name])}
            onChange={onInputChange}
            readOnly={isReadonly}
            className={itemFieldClassName}
            placeholder={placeholder}
          />
        </ItemTabField>
      ))}
      {(["reorderLevel", "minimumStock", "maximumStock"] as const).map((name) => (
        <ItemTabField
          key={name}
          label={name === "reorderLevel" ? "Reorder Level" : name === "minimumStock" ? "Minimum Stock" : "Maximum Stock"}
          error={errors[name]}
        >
          <ItemDecimalInput name={name} value={values[name]} readOnly={isReadonly} onValueChange={(value) => onFieldChange(name, value)} />
        </ItemTabField>
      ))}
    </ItemTabPanel>
  );
}
