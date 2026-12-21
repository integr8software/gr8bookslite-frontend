import type { ChangeEventHandler } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import { ItemTypeOptions, ItemsHref } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import type { ItemFormErrors, ItemFormValues } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { ItemCategoryEffectiveAccountEntries } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { AppSwitch } from "@gr8books/frontend/shared/ui/form-controls/AppSwitch";
import { AppTagInput } from "@gr8books/frontend/shared/ui/form-controls/AppTagInput";
import { ItemTabField, ItemTabPanel, activeStatusOption, inactiveStatusOption, itemFieldClassName } from "./ItemTabPrimitives";

export type BasicInformationProps = {
  categoryOptions: AppAdvancedDropdownOption[];
  defaultAccountEntries?: ItemCategoryEffectiveAccountEntries;
  errors: ItemFormErrors;
  isReadonly: boolean;
  isItemCodeReadonly: boolean;
  hidePanelTitle?: boolean;
  /** Item Master: hides the fields that only Inventory Item Master maintains. */
  isSimplified?: boolean;
  lockItemType?: boolean;
  showQuickEntryLink?: boolean;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  uomOptions: AppAdvancedDropdownOption[];
  values: ItemFormValues;
  onAddTag: (tag: string) => void;
  onFieldChange: <TKey extends keyof ItemFormValues>(field: TKey, value: ItemFormValues[TKey]) => void;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  onRemoveTag: (tag: string) => void;
};

export function BasicInformation({
  categoryOptions,
  defaultAccountEntries,
  errors,
  isReadonly,
  isItemCodeReadonly,
  hidePanelTitle,
  isSimplified = false,
  lockItemType,
  showQuickEntryLink,
  responsibilityCenterOptions,
  uomOptions,
  values,
  onAddTag,
  onFieldChange,
  onInputChange,
  onRemoveTag,
}: BasicInformationProps) {
  return (
    <ItemTabPanel
      contentClassName={`item-basic-information-grid grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2${hidePanelTitle ? "" : " mt-4"}`}
      hideTitle={hidePanelTitle}
      title="Basic Information"
      titleAction={showQuickEntryLink ? (
        <Link href={`${ItemsHref}/quick-entry`} className="inline-flex items-center gap-1.5 text-sm font-medium text-skyblue hover:underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-skyblue">
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="leading-4">Need multiple entries? Quick Entry</span>
        </Link>
      ) : undefined}
    >
      <ItemTabField label="Item Code" error={errors.code} required>
        <input
          name="code"
          value={values.code}
          onChange={onInputChange}
          readOnly={isItemCodeReadonly}
          className={itemFieldClassName}
          placeholder="Generated automatically"
        />
        <span className="mt-1 block text-xs text-darknavy/50">{isItemCodeReadonly ? "Generated from Item transaction number setup." : "Enter the item code."}</span>
      </ItemTabField>
      {isSimplified ? null : (
        <ItemTabField label="SKU Code" error={errors.skuCode}>
          <input
            name="skuCode"
            value={values.skuCode}
            onChange={onInputChange}
            readOnly={isReadonly}
            className={itemFieldClassName}
            placeholder="SKU-000123"
          />
        </ItemTabField>
      )}
      <ItemTabField label="Item Name" error={errors.name} required>
        <input
          name="name"
          value={values.name}
          onChange={onInputChange}
          readOnly={isReadonly}
          className={itemFieldClassName}
          placeholder="Item name"
        />
      </ItemTabField>
      <ItemTabField label="Item Type" error={errors.itemType} required>
        <AppAdvancedDropdown
          options={ItemTypeOptions.map((option) => ({ name: option, value: option }))}
          placeholder="--Select Item Type--"
          readOnly={isReadonly || lockItemType}
          value={values.itemType}
          onChange={(value) => onFieldChange("itemType", String(value) as ItemFormValues["itemType"])}
        />
      </ItemTabField>
      {isSimplified ? null : (
        <ItemTabField label="Barcode" error={errors.barcode}>
          <input
            name="barcode"
            value={values.barcode}
            onChange={onInputChange}
            readOnly={isReadonly}
            className={itemFieldClassName}
            placeholder="Barcode"
          />
        </ItemTabField>
      )}
      <ItemTabField label="Category" error={errors.primaryCategory} required>
        <AppAdvancedDropdown
          options={categoryOptions}
          placeholder="--Select Category--"
          readOnly={isReadonly}
          value={values.primaryCategory}
          onChange={(value) => onFieldChange("primaryCategory", String(value))}
        />
      </ItemTabField>
      {defaultAccountEntries ? (
        <ItemTabField label="Default Account Entry" wide>
          <dl className="grid gap-3 rounded-md border border-darknavy/10 bg-offwhite/40 p-3 sm:grid-cols-2">
            {([
              ["Inventory Account", defaultAccountEntries.inventoryAccount],
              ["Sales Account", defaultAccountEntries.salesAccount],
              ["Cost of Sales Account", defaultAccountEntries.costOfSalesAccount],
              ["Expense Account", defaultAccountEntries.expenseAccount],
            ] as const).map(([label, account]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs font-medium text-darknavy/60">{label}</dt>
                <dd className="truncate text-sm font-semibold text-darknavy">
                  {account ? `${account.accountCode} · ${account.accountTitle}` : "Not configured"}
                </dd>
              </div>
            ))}
          </dl>
          <span className="mt-1 block text-xs text-darknavy/50">Inherited from the selected item category.</span>
        </ItemTabField>
      ) : null}
      <ItemTabField label="Unit of Measure" error={errors.uom} required>
        <AppAdvancedDropdown
          options={uomOptions}
          readOnly={isReadonly}
          value={values.uom}
          onChange={(value) => onFieldChange("uom", String(value))}
        />
      </ItemTabField>
      {isSimplified ? null : (
        <ItemTabField label="Brand" error={errors.brand}>
          <input
            name="brand"
            value={values.brand}
            onChange={onInputChange}
            readOnly={isReadonly}
            className={itemFieldClassName}
            placeholder="Brand"
          />
        </ItemTabField>
      )}
      <ItemTabField label="Model" error={errors.model}>
        <input
          name="model"
          value={values.model}
          onChange={onInputChange}
          readOnly={isReadonly}
          className={itemFieldClassName}
          placeholder="Model, series, or variant"
        />
      </ItemTabField>
      {isSimplified ? null : (
        <ItemTabField label="External Reference Code" error={errors.externalReferenceCode}>
          <input
            name="externalReferenceCode"
            value={values.externalReferenceCode}
            onChange={onInputChange}
            readOnly={isReadonly}
            className={itemFieldClassName}
            placeholder="Marketplace, legacy, or external system code"
          />
        </ItemTabField>
      )}
      <ItemTabField label="Responsibility Center" error={errors.responsibilityCenter}>
        <AppAdvancedDropdown
          isClearable
          options={responsibilityCenterOptions}
          placeholder="--Select Cost Center--"
          readOnly={isReadonly}
          value={values.responsibilityCenter}
          onChange={(value) => onFieldChange("responsibilityCenter", String(value))}
        />
      </ItemTabField>
      {isSimplified ? null : (
        <>
          <ItemTabField label="Description" error={errors.description} wide>
            <AppLimitedTextarea
              name="description"
              value={values.description}
              onChange={onInputChange}
              readOnly={isReadonly}
              className={`${itemFieldClassName} min-h-24 max-h-40 resize-y py-3`}
              placeholder="Item notes"
            />
          </ItemTabField>
          <ItemTabField label="Tags" error={errors.tags} wide>
            <AppTagInput isReadonly={isReadonly} tags={values.tags} onAddTag={onAddTag} onRemoveTag={onRemoveTag} />
          </ItemTabField>
          <ItemTabField label="Status" error={errors.status} required wide>
            <AppSwitch
              falseOption={inactiveStatusOption}
              readOnly={isReadonly}
              trueOption={activeStatusOption}
              value={values.status}
              onChange={(value) => onFieldChange("status", value)}
            />
          </ItemTabField>
        </>
      )}
    </ItemTabPanel>
  );
}
