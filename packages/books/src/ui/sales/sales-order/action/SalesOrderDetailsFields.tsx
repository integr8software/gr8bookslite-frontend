import { SalesQuotationCurrencyOptions } from "@gr8books/books/constants/sales/sales-quotation/SalesQuotationConstants";
import type { SalesOrderFormValues } from "@gr8books/books/types/sales/sales-order/SalesOrderTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  SalesQuotationDateField,
  SalesQuotationFieldClassName,
  SalesQuotationFieldShell,
  SalesQuotationTextField,
} from "@gr8books/books/ui/sales/sales-quotation/action/SalesQuotationFieldControls";
import { AppLookupDropdown } from "@gr8books/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@gr8books/shared/ui/form-controls/AppLimitedTextarea";

const SalesOrderShortInputClassName = `${SalesQuotationFieldClassName} w-full sm:w-40 sm:max-w-full`;
const SalesOrderPairedFieldClassName =
  "grid min-w-0 grid-cols-1 items-start gap-1.5 sm:grid-cols-[10rem_minmax(0,1fr)_max-content_10rem] sm:items-center sm:gap-2";

export function SalesOrderDetailsFields({
  isReadonly,
  onSelectParty,
  onUpdateField,
  partyOptions,
  section,
  values,
}: {
  isReadonly: boolean;
  onSelectParty: (partyCode: string, partyName: string) => void;
  onUpdateField: <Key extends keyof SalesOrderFormValues>(key: Key, value: SalesOrderFormValues[Key]) => void;
  partyOptions: AppAdvancedDropdownOption[];
  section: "customer" | "order";
  values: SalesOrderFormValues;
}) {
  if (section === "customer") {
    return (
      <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 content-start gap-y-1.5 gap-x-2.5">
        <SalesQuotationFieldShell controlId="sales-order-party-name" label="Party Name" isRequired>
          <AppLookupDropdown
            id="sales-order-party-name"
            value={values.partyCode}
            readOnly={isReadonly}
            options={partyOptions}
            placeholder="Select Party Name"
            searchPlaceholder="Search Party Name"
            showSelectedDetails
            onChange={onSelectParty}
          />
        </SalesQuotationFieldShell>
        <SalesQuotationTextField
          id="sales-order-party-address"
          label="Party Address"
          readOnly={isReadonly}
          value={values.partyAddress}
          onChange={(value) => onUpdateField("partyAddress", value)}
        />
        <div className={SalesOrderPairedFieldClassName}>
          <label htmlFor="sales-order-contact-person" className="text-sm font-semibold text-darknavy">
            Contact Person
          </label>
          <input
            id="sales-order-contact-person"
            readOnly={isReadonly}
            value={values.contactPerson}
            onChange={(event) => onUpdateField("contactPerson", event.target.value)}
            className={`${SalesQuotationFieldClassName} w-full`}
          />
          <label htmlFor="sales-order-contact-no" className="whitespace-nowrap text-sm font-semibold text-darknavy">
            Contact No.
          </label>
          <input
            id="sales-order-contact-no"
            readOnly={isReadonly}
            value={values.contactNo}
            onChange={(event) => onUpdateField("contactNo", event.target.value)}
            className={SalesOrderShortInputClassName}
          />
        </div>
        <div className={SalesOrderPairedFieldClassName}>
          <label htmlFor="sales-order-currency" className="text-sm font-semibold text-darknavy">
            Currency
          </label>
          <select
            id="sales-order-currency"
            disabled={isReadonly}
            value={values.currency}
            onChange={(event) => onUpdateField("currency", event.target.value)}
            className={`${SalesQuotationFieldClassName} w-full min-w-0`}
          >
            {SalesQuotationCurrencyOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <label htmlFor="sales-order-exchange-rate" className="whitespace-nowrap text-sm font-semibold text-darknavy">
            Exchange Rate
          </label>
          <input
            id="sales-order-exchange-rate"
            type="number"
            min="0"
            step="any"
            readOnly={isReadonly}
            value={values.exchangeRate}
            onChange={(event) => onUpdateField("exchangeRate", Number(event.target.value))}
            className={`${SalesOrderShortInputClassName} text-right`}
          />
        </div>
        <SalesQuotationFieldShell controlId="sales-order-remarks" label="Remarks">
          <AppLimitedTextarea
            id="sales-order-remarks"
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
        id="sales-order-trans-no"
        label="Sales Order No."
        isRequired
        readOnly
        value={values.transNo}
        onChange={() => undefined}
      />
      <SalesQuotationDateField
        id="sales-order-document-date"
        label="SO Date"
        readOnly={isReadonly}
        value={values.prDate}
        onChange={(value) => onUpdateField("prDate", value)}
      />
      <SalesQuotationTextField id="sales-order-status" label="Status" readOnly value={values.status} onChange={() => undefined} />
    </div>
  );
}
