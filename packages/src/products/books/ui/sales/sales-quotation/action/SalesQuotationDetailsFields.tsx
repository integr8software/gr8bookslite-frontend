import { SalesQuotationCurrencyOptions } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import type {
  SalesQuotationFieldUpdater,
  SalesQuotationFormValues,
} from "@gr8books/frontend/products/books/types/sales/sales-quotation/SalesQuotationTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  SalesQuotationDateField,
  SalesQuotationFieldClassName,
  SalesQuotationFieldShell,
  SalesQuotationTextField,
} from "@gr8books/frontend/products/books/ui/sales/sales-quotation/action/SalesQuotationFieldControls";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";

const SalesQuotationShortInputClassName = `${SalesQuotationFieldClassName} w-full sm:w-40 sm:max-w-full`;
const SalesQuotationPairedFieldClassName =
  "grid min-w-0 grid-cols-1 items-start gap-1.5 sm:grid-cols-[10rem_minmax(0,1fr)_max-content_10rem] sm:items-center sm:gap-2";

type SalesQuotationDetailsFieldsProps = {
  isReadonly: boolean;
  isTransactionNumberReadonly?: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  section: "customer" | "quotation";
  values: SalesQuotationFormValues;
  onAddParty?: () => void;
  onSelectParty: (partyCode: string, partyName: string) => void;
  onUpdateField: SalesQuotationFieldUpdater<SalesQuotationFormValues>;
};

export function SalesQuotationDetailsFields({
  isReadonly,
  isTransactionNumberReadonly = false,
  onSelectParty,
  onAddParty,
  onUpdateField,
  partyOptions,
  section,
  values,
}: SalesQuotationDetailsFieldsProps) {
  if (section === "customer") {
    return (
      <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 content-start gap-y-1.5 gap-x-2.5">
        <SalesQuotationFieldShell controlId="sales-quotation-vce-name" label="Party Name" isRequired>
          <AppLookupDropdown
            id="sales-quotation-vce-name"
            value={values.partyCode}
            readOnly={isReadonly}
            options={partyOptions}
            placeholder="Select Party Name"
            searchPlaceholder="Search Party Name"
            showSelectedDetails
            addAction={onAddParty ? { label: "Add Party Name", onClick: onAddParty } : undefined}
            onChange={onSelectParty}
          />
        </SalesQuotationFieldShell>
        <SalesQuotationTextField
          id="sales-quotation-party-address"
          label="Party Address"
          readOnly={isReadonly}
          value={values.partyAddress}
          onChange={(value) => onUpdateField("partyAddress", value)}
        />
        <div className={SalesQuotationPairedFieldClassName}>
          <label htmlFor="sales-quotation-currency" className="text-sm font-semibold text-darknavy">
            Currency
          </label>
          <select
            id="sales-quotation-currency"
            disabled={isReadonly}
            value={values.currency}
            onChange={(event) => onUpdateField("currency", event.target.value)}
            className={`${SalesQuotationFieldClassName} w-full`}
          >
            {SalesQuotationCurrencyOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <label htmlFor="sales-quotation-exchange-rate" className="whitespace-nowrap text-sm font-semibold text-darknavy">
            Exchange Rate
          </label>
          <input
            id="sales-quotation-exchange-rate"
            type="number"
            min="0"
            step="any"
            readOnly={isReadonly}
            value={values.exchangeRate}
            onChange={(event) => onUpdateField("exchangeRate", Number(event.target.value))}
            className={`${SalesQuotationShortInputClassName} text-right`}
          />
        </div>
        <SalesQuotationFieldShell controlId="sales-quotation-remarks" label="Remarks">
          <AppLimitedTextarea
            placeholder="Enter remarks (optional)..."
            id="sales-quotation-remarks"
            readOnly={isReadonly}
            value={values.remarks}
            onChange={(event) => onUpdateField("remarks", event.target.value)}
            className={`${SalesQuotationFieldClassName} min-h-20 py-3`}
            counterMode="remaining"
            maxLength={250}
          />
        </SalesQuotationFieldShell>
      </div>
    );
  }

  return (
    <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 content-start gap-y-1.5 gap-x-2.5 xl:grid-cols-2">
      <SalesQuotationTextField
        id="sales-quotation-trans-no"
        label="Sales Quotation No."
        isRequired
        readOnly={isReadonly || isTransactionNumberReadonly}
        value={values.transNo}
        onChange={(value) => onUpdateField("transNo", value)}
      />
      <SalesQuotationDateField
        id="sales-quotation-document-date"
        label="Sales Quotation Date"
        readOnly={isReadonly}
        value={values.prDate}
        onChange={(value) => onUpdateField("prDate", value)}
      />
      <SalesQuotationTextField id="sales-quotation-status" label="Status" readOnly value={values.status} onChange={() => undefined} />
    </div>
  );
}
