import { ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { useEffect, useState, type KeyboardEvent } from "react";
import { formatCurrency } from "@gr8books/frontend/shared/utils/currency.util";
import { ItemActiveStatus } from "@gr8books/frontend/products/books/constants/item-management/items/ItemManagementConstants";
import type {
  ItemFormValues,
  ItemPriceListRecord,
} from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";

type ItemPriceListsTableProps = {
  isReadonly: boolean;
  priceLists: ItemPriceListRecord[];
  values: ItemFormValues;
  onUpdatePrice: (priceListId: string, price: number) => void;
  onUpdateDiscount: (priceListId: string, discount: number) => void;
};

export function ItemPriceListsTable({
  isReadonly,
  onUpdatePrice,
  onUpdateDiscount,
  priceLists,
  values,
}: ItemPriceListsTableProps) {
  const activePriceLists = priceLists.filter((priceList) => priceList.status === ItemActiveStatus);

  return (
    <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
      <div>
        <h2 className="text-base font-semibold text-darknavy">Item Price Lists</h2>
        <p className="mt-1 text-sm text-darknavy/55">
          Maintain multi-pricing for retail, wholesale, dealer, VIP, and other customer groups.
        </p>
      </div>
      <div className="item-price-lists-table mt-4 overflow-auto">
        <table className="w-full min-w-[64rem] text-left text-sm">
          <thead className="bg-darknavy/[0.03] text-xs font-semibold uppercase tracking-wide text-darknavy/50">
            <tr>
              <th className="px-3 py-3">Price List</th>
              <th className="px-3 py-3">Customer Type</th>
              <th className="px-3 py-3">Pricing Mode</th>
              <th className="px-3 py-3 text-right">Item Price</th>
              <th className="px-3 py-3 text-right">Discount (%)</th>
              <th className="px-3 py-3 text-right">Net Item Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-darknavy/8">
            {activePriceLists.map((priceList) => {
              const price =
                values.priceListPrices.find(
                  (priceListPrice) => priceListPrice.priceListId === priceList.id,
                )?.price ?? (values.promoPrice > 0 ? values.promoPrice : values.wholesalePrice);
              const discount = values.priceListPrices.find((assignment) => assignment.priceListId === priceList.id)?.discount ?? 0;
              const netPrice = price * (1 - discount / 100);

              return (
                <tr key={priceList.id}>
                  <td className="px-3 py-3">
                    <div className="font-semibold text-darknavy">{priceList.name}</div>
                    <div className="mt-0.5 text-xs text-darknavy/45">
                      {priceList.code} | {priceList.currency}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-darknavy/70">{priceList.customerType}</td>
                  <td className="px-3 py-3 text-darknavy/70">{priceList.pricingMode}</td>
                  <td className="px-3 py-3">
                    <DecimalNumberInput
                      value={price}
                      readOnly={isReadonly}
                      onValueChange={(value) => onUpdatePrice(priceList.id, value)}
                    />
                  </td>
                  <td className="px-3 py-3">
                    <PercentNumberInput
                      value={discount}
                      readOnly={isReadonly}
                      onValueChange={(value) => onUpdateDiscount(priceList.id, value)}
                    />
                  </td>
                  <td className="px-3 py-3 text-right font-semibold">
                    {formatCurrency(netPrice)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="item-price-lists-cards mt-4 grid gap-3">
        {activePriceLists.map((priceList) => {
          const price =
            values.priceListPrices.find((priceListPrice) => priceListPrice.priceListId === priceList.id)?.price ??
            (values.promoPrice > 0 ? values.promoPrice : values.wholesalePrice);
          const discount = values.priceListPrices.find((assignment) => assignment.priceListId === priceList.id)?.discount ?? 0;
          const netPrice = price * (1 - discount / 100);

          return (
            <article key={priceList.id} className="min-w-0 rounded-md border border-darknavy/10 p-3">
              <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-darknavy">{priceList.name}</h3>
                  <p className="mt-0.5 text-xs text-darknavy/50">{priceList.code} · {priceList.currency}</p>
                </div>
                <span className="shrink-0 rounded-full bg-darknavy/[0.04] px-2 py-1 text-xs text-darknavy/60">{priceList.customerType}</span>
              </div>
              <p className="mt-2 text-xs text-darknavy/60">Pricing mode: {priceList.pricingMode}</p>
              <div className="mt-3 grid min-w-0 grid-cols-1 gap-3">
                <label className="min-w-0 text-xs font-medium text-darknavy/65">
                  Item Price
                  <div className="mt-1"><DecimalNumberInput value={price} readOnly={isReadonly} onValueChange={(value) => onUpdatePrice(priceList.id, value)} /></div>
                </label>
                <label className="min-w-0 text-xs font-medium text-darknavy/65">
                  Discount (%)
                  <div className="mt-1"><PercentNumberInput value={discount} readOnly={isReadonly} onValueChange={(value) => onUpdateDiscount(priceList.id, value)} /></div>
                </label>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-darknavy/8 pt-2 text-sm">
                <span className="text-darknavy/60">Net Item Price</span>
                <span className="font-semibold text-darknavy">{formatCurrency(netPrice)}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function PercentNumberInput({ readOnly, value, onValueChange }: { readOnly: boolean; value: number; onValueChange: (value: number) => void }) {
  return (
    <div className="relative">
      <input
        type="number"
        min={0}
        max={100}
        step="any"
        inputMode="decimal"
        value={value}
        readOnly={readOnly}
        onChange={(event) => {
          const next = Number(event.target.value);
          if (Number.isFinite(next) && next >= 0 && next <= 100) onValueChange(next);
        }}
        onKeyDown={(event) => {
          if (["e", "E", "+", "-"].includes(event.key)) event.preventDefault();
        }}
        className={`${fieldClassName} pr-8 text-right`}
      />
      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-darknavy/45">%</span>
    </div>
  );
}

function DecimalNumberInput({
  readOnly,
  value,
  onValueChange,
}: {
  readOnly: boolean;
  value: number;
  onValueChange: (value: number) => void;
}) {
  const [draftValue, setDraftValue] = useState(String(value));

  useEffect(() => {
     
    setDraftValue(String(value));
  }, [value]);

  function handleChange(nextValue: string) {
    if (/[eE+-]/.test(nextValue)) {
      return;
    }

    setDraftValue(nextValue);

    if (!nextValue.trim()) {
      return;
    }

    const parsedValue = Number(nextValue);

    if (Number.isFinite(parsedValue) && parsedValue >= 0) {
      onValueChange(parsedValue);
    }
  }

  function handleBlur() {
    if (!draftValue.trim()) {
      onValueChange(0);
      setDraftValue("0");
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (["e", "E", "+", "-"].includes(event.key)) {
      event.preventDefault();
    }
  }

  return (
    <input
      type="number"
      min={0}
      step="any"
      inputMode="decimal"
      value={draftValue}
      readOnly={readOnly}
      onBlur={handleBlur}
      onChange={(event) => handleChange(event.target.value)}
      onKeyDown={handleKeyDown}
      className={`${fieldClassName} text-right`}
    />
  );
}

const fieldClassName = ModuleInputDefaultClassName;
