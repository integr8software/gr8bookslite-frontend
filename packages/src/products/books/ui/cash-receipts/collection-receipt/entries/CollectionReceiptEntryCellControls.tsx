import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { formatCollectionReceiptAmount } from "@gr8books/frontend/products/books/data/cash-receipts/collection-receipt/CollectionReceiptData";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { joinClasses } from "@gr8books/frontend/shared/ui/modules/record-list-tables/utils";

export function CollectionReceiptEntryDropdown({
  addAction,
  onChange,
  optionViewToggle,
  options,
  placeholder,
  readOnly,
  value,
}: {
  addAction?: { label: string; onClick: () => void };
  onChange: (value: string) => void;
  optionViewToggle?: boolean;
  options: AppAdvancedDropdownOption[];
  placeholder: string;
  readOnly: boolean;
  value: string;
}) {
  return (
    <AppAdvancedDropdown
      addAction={addAction}
      className={CollectionReceiptEntryDropdownClassName}
      optionViewToggle={optionViewToggle}
      value={value}
      options={options}
      placeholder={placeholder}
      readOnly={readOnly}
      onChange={(nextValue) => onChange(String(nextValue))}
    />
  );
}

export function CollectionReceiptEntryInput({
  onChange,
  readOnly,
  value,
}: {
  onChange: (value: string) => void;
  readOnly: boolean;
  value: string;
}) {
  return (
    <input
      type="text"
      value={value}
      readOnly={readOnly}
      onChange={(event) => onChange(event.target.value)}
      className={collectionReceiptEntryCellControlClassName()}
    />
  );
}

export function CollectionReceiptEntryAmountInput({
  onValueChange,
  readOnly,
  value,
}: {
  onValueChange: (value: string) => void;
  readOnly: boolean;
  value: string;
}) {
  return (
    <MoneyNumberField
      value={value}
      readOnly={readOnly}
      onValueChange={onValueChange}
      className={collectionReceiptEntryCellControlClassName("text-right tabular-nums")}
    />
  );
}

export function CollectionReceiptEntryReadOnlyAmount({ value, hideZero = false }: { value: number; hideZero?: boolean }) {
  return (
    <div className="flex h-10 w-full items-center justify-end bg-offwhite/45 px-3 text-sm font-medium tabular-nums text-darknavy/70">
      {hideZero && value === 0 ? "" : formatCollectionReceiptAmount(value)}
    </div>
  );
}

function collectionReceiptEntryCellControlClassName(extraClassName?: string) {
  return joinClasses(
    "h-10 w-full min-w-0 rounded-none border-0 bg-transparent px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:bg-skyblue/10 focus:ring-2 focus:ring-inset focus:ring-skyblue/35 disabled:cursor-not-allowed disabled:bg-offwhite/45 disabled:text-darknavy/35",
    extraClassName,
  );
}

const CollectionReceiptEntryDropdownClassName =
  "[&_.app-advanced-dropdown-control]:h-10 [&_.app-advanced-dropdown-control]:rounded-none [&_.app-advanced-dropdown-control]:border-0 [&_.app-advanced-dropdown-control]:bg-transparent [&_.app-advanced-dropdown-control]:px-3 [&_.app-advanced-dropdown-control]:shadow-none [&_.app-advanced-dropdown-control]:focus:ring-2 [&_.app-advanced-dropdown-control]:focus:ring-inset [&_.app-advanced-dropdown-control]:focus:ring-skyblue/35";
