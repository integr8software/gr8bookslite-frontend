import { SalesQuotationCurrencyOptions } from "@gr8books/frontend/products/books/constants/sales/sales-quotation/SalesQuotationConstants";
import type { SalesOrderFormValues } from "@gr8books/frontend/products/books/types/sales/sales-order/SalesOrderTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  SalesQuotationDateField,
  SalesQuotationFieldClassName,
  SalesQuotationFieldShell,
  SalesQuotationTextField,
} from "@gr8books/frontend/products/books/ui/sales/sales-quotation/action/SalesQuotationFieldControls";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { CurrencyExchangeRateRow } from "@gr8books/frontend/shared/ui/form-controls/money/CurrencyExchangeRateRow";

export function SalesOrderDetailsFields({
  isReadonly,
  isPartyLocked = false,
  onAddParty,
  onSelectParty,
  onUpdateField,
  partyOptions,
  section,
  values,
}: {
  isReadonly: boolean;
  isPartyLocked?: boolean;
  onAddParty?: () => void;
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
            readOnly={isReadonly || isPartyLocked}
            options={partyOptions}
            placeholder="Select Party Name"
            searchPlaceholder="Search Party Name"
            showSelectedDetails
            addAction={onAddParty ? { label: "Add Party Name", onClick: onAddParty } : undefined}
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
        <SalesQuotationFieldShell controlId="sales-order-contact-person" label="Contact Person">
          <CurrencyExchangeRateRow
            currencyControl={
              <input
                id="sales-order-contact-person"
                readOnly={isReadonly}
                value={values.contactPerson}
                onChange={(event) => onUpdateField("contactPerson", event.target.value)}
                className={SalesQuotationFieldClassName}
              />
            }
            exchangeRateControlId="sales-order-contact-no"
            exchangeRateLabel="Contact No."
            fixedExchangeRateLabelColumn
            exchangeRateControl={
              <input
                id="sales-order-contact-no"
                readOnly={isReadonly}
                value={values.contactNo}
                onChange={(event) => onUpdateField("contactNo", event.target.value)}
                className={SalesQuotationFieldClassName}
              />
            }
          />
        </SalesQuotationFieldShell>
        <SalesQuotationFieldShell controlId="sales-order-exchange-rate" label="Exchange Rate">
          <CurrencyExchangeRateRow
            currencyControl={
              <input
                id="sales-order-exchange-rate"
                type="number"
                min="0"
                step="any"
                readOnly={isReadonly}
                value={values.exchangeRate}
                onChange={(event) => onUpdateField("exchangeRate", Number(event.target.value))}
                className={`${SalesQuotationFieldClassName} text-right`}
              />
            }
            exchangeRateControlId="sales-order-currency"
            exchangeRateLabel="Currency"
            fixedExchangeRateLabelColumn
            exchangeRateControl={
              <select
                id="sales-order-currency"
                disabled={isReadonly}
                value={values.currency}
                onChange={(event) => onUpdateField("currency", event.target.value)}
                className={SalesQuotationFieldClassName}
              >
                {SalesQuotationCurrencyOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            }
          />
        </SalesQuotationFieldShell>
        <SalesQuotationFieldShell controlId="sales-order-remarks" label="Remarks">
          <AppLimitedTextarea
            placeholder="Enter remarks (optional)..."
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
