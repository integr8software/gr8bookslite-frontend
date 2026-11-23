import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { calculateItemSuggestedPrice } from "@gr8books/frontend/products/books/data/item-management/items/ItemQuickEntryData";
import type {
  ItemFormErrors,
  ItemFormValues,
  ItemPriceListRecord,
} from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { ItemPriceListsTable } from "@gr8books/frontend/products/books/ui/item-management/items/tabs/ItemPriceListsTable";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ItemTabField, ItemTabPanel, ItemDecimalInput } from "./ItemTabPrimitives";

type PricingProps = {
  errors: ItemFormErrors;
  isReadonly: boolean;
  hidePanelTitle?: boolean;
  taxTreatmentOptions: Array<{ label: string; value: string; percentage: number }>;
  values: ItemFormValues;
  priceLists: ItemPriceListRecord[];
  onFieldChange: <TKey extends keyof ItemFormValues>(field: TKey, value: ItemFormValues[TKey]) => void;
  onUpdatePrice: (priceListId: string, price: number) => void;
  onUpdateDiscount: (priceListId: string, discount: number) => void;
};

export function Pricing({
  errors,
  isReadonly,
  hidePanelTitle,
  taxTreatmentOptions,
  values,
  priceLists,
  onFieldChange,
  onUpdatePrice,
  onUpdateDiscount,
}: PricingProps) {
  const selectedTax = taxTreatmentOptions.find((option) => option.value === values.taxTreatment);
  const suggestedSellingPrice = calculateItemSuggestedPrice(values.costPrice, selectedTax?.percentage ?? 0);
  return (
    <div className="grid gap-5">
      <ItemTabPanel title="Pricing and Tax" hideTitle={hidePanelTitle} contentClassName={`item-pricing-grid grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2${hidePanelTitle ? "" : " mt-4"}`}>
        <ItemTabField label="Standard Cost" error={errors.costPrice} required>
          <div className="w-full">
            <ItemDecimalInput
              name="costPrice"
              value={values.costPrice}
              readOnly={isReadonly}
              onValueChange={(value) => onFieldChange("costPrice", value)}
            />
          </div>
        </ItemTabField>
        <ItemTabField label="Wholesale Price" error={errors.wholesalePrice} required>
          <ItemDecimalInput
            name="wholesalePrice"
            value={values.wholesalePrice}
            readOnly={isReadonly}
            onValueChange={(value) => onFieldChange("wholesalePrice", value)}
          />
        </ItemTabField>
        <ItemTabField label="Wholesale QTY" error={errors.wholesaleQuantity} required>
          <ItemDecimalInput
            name="wholesaleQuantity"
            value={values.wholesaleQuantity}
            readOnly={isReadonly}
            onValueChange={(value) => onFieldChange("wholesaleQuantity", value)}
          />
        </ItemTabField>
        <ItemTabField label="Promo Price" error={errors.promoPrice} required>
          <ItemDecimalInput
            name="promoPrice"
            value={values.promoPrice}
            readOnly={isReadonly}
            onValueChange={(value) => onFieldChange("promoPrice", value)}
          />
        </ItemTabField>
        <ItemTabField label="Discount (%)" error={errors.discount} required>
          <ItemDecimalInput
            name="discount"
            value={values.discount}
            readOnly={isReadonly}
            onValueChange={(value) => onFieldChange("discount", value)}
          />
        </ItemTabField>
        <ItemTabField label="Suggested Retail Price">
          <div className="flex min-h-11 w-full items-center rounded-md border border-darknavy/10 bg-offwhite/55 px-3 text-sm font-semibold text-darknavy">
            {formatCurrency(suggestedSellingPrice)}
          </div>
        </ItemTabField>
        <ItemTabField label="VAT Type" error={errors.taxTreatment} required>
          <AppAdvancedDropdown
            options={taxTreatmentOptions.map((option) => ({ name: option.label, value: option.value }))}
            placeholder={taxTreatmentOptions.length > 0 ? "Select VAT type" : "No active VAT types"}
            readOnly={isReadonly}
            value={values.taxTreatment}
            onChange={(value) => onFieldChange("taxTreatment", String(value))}
          />
        </ItemTabField>
      </ItemTabPanel>
      <ItemPriceListsTable isReadonly={isReadonly} priceLists={priceLists} values={values} onUpdatePrice={onUpdatePrice} onUpdateDiscount={onUpdateDiscount} />
    </div>
  );
}
