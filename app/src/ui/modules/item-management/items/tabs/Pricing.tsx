import type { ChangeEventHandler } from "react";
import { formatCurrency } from "@/app/src/utils/currency.util";
import type {
  ItemFormErrors,
  ItemFormValues,
  ItemPriceListRecord,
} from "@/app/src/types/modules/item-management/items/ItemManagementTypes";
import { ItemPriceListsTable } from "@/app/src/ui/modules/item-management/items/tabs/ItemPriceListsTable";
import { ItemTabField, ItemTabPanel, ItemDecimalInput, itemFieldClassName } from "./ItemTabPrimitives";

type PricingProps = {
  errors: ItemFormErrors;
  isReadonly: boolean;
  taxTreatmentOptions: Array<{ label: string; value: string; percentage: number }>;
  values: ItemFormValues;
  priceLists: ItemPriceListRecord[];
  onFieldChange: <TKey extends keyof ItemFormValues>(field: TKey, value: ItemFormValues[TKey]) => void;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  onUpdatePrice: (priceListId: string, price: number) => void;
};

export function Pricing({
  errors,
  isReadonly,
  taxTreatmentOptions,
  values,
  priceLists,
  onFieldChange,
  onInputChange,
  onUpdatePrice,
}: PricingProps) {
  const selectedTax = taxTreatmentOptions.find((option) => option.value === values.taxTreatment);
  const suggestedSellingPrice =
    selectedTax && selectedTax.percentage > 0 ? values.costPrice * (1 + selectedTax.percentage / 100) : values.costPrice;
  return (
    <div className="grid gap-5">
      <ItemTabPanel title="Pricing and Tax">
        <ItemTabField label="Cost" error={errors.costPrice}>
          <ItemDecimalInput
            name="costPrice"
            value={values.costPrice}
            readOnly={isReadonly}
            onValueChange={(value) => onFieldChange("costPrice", value)}
          />
        </ItemTabField>
        <ItemTabField label="Suggested Price">
          <div className="flex min-h-11 items-center rounded-md border border-darknavy/10 bg-offwhite/55 px-3 text-sm font-semibold text-darknavy">
            {formatCurrency(suggestedSellingPrice)}
          </div>
        </ItemTabField>
        <ItemTabField label="Selling Price" error={errors.sellingPrice}>
          <ItemDecimalInput
            name="sellingPrice"
            value={values.sellingPrice}
            readOnly={isReadonly}
            onValueChange={(value) => onFieldChange("sellingPrice", value)}
          />
        </ItemTabField>
        <ItemTabField label="Tax Treatment" error={errors.taxTreatment}>
          <select
            name="taxTreatment"
            value={values.taxTreatment}
            onChange={onInputChange}
            disabled={isReadonly}
            className={itemFieldClassName}
          >
            <option value="" disabled>
              {taxTreatmentOptions.length > 0 ? "Select tax type" : "No active tax definitions"}
            </option>
            {taxTreatmentOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </ItemTabField>
      </ItemTabPanel>
      <ItemPriceListsTable isReadonly={isReadonly} priceLists={priceLists} values={values} onUpdatePrice={onUpdatePrice} />
    </div>
  );
}
