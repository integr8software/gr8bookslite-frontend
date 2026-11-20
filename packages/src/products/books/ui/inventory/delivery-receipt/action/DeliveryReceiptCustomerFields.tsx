import { DeliveryReceiptCurrencyOptions } from "@gr8books/frontend/products/books/data/inventory/delivery-receipt/DeliveryReceiptData";
import type { DeliveryReceiptFormValues } from "@gr8books/frontend/products/books/types/inventory/delivery-receipt/DeliveryReceiptTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import {
  FieldShell,
  FieldClassName,
  type DeliveryReceiptFieldUpdater,
} from "@gr8books/frontend/products/books/ui/inventory/delivery-receipt/action/DeliveryReceiptFieldControls";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { CurrencyExchangeRateRow } from "@gr8books/frontend/shared/ui/form-controls/money/CurrencyExchangeRateRow";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";

type DeliveryReceiptCustomerFieldsProps = {
  isReadonly: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  projectOptions: AppAdvancedDropdownOption[];
  values: DeliveryReceiptFormValues;
  onSelectParty: (partyCode: string) => void;
  onSelectProject: (projectName: string) => void;
  onUpdateField: DeliveryReceiptFieldUpdater<DeliveryReceiptFormValues>;
};

export function DeliveryReceiptCustomerFields({
  isReadonly,
  onSelectParty,
  onSelectProject,
  onUpdateField,
  partyOptions,
  projectOptions,
  values,
}: DeliveryReceiptCustomerFieldsProps) {
  return (
    <div className="transaction-compact-fields transaction-square-compact-fields delivery-receipt-form-fields grid min-w-0 content-start gap-2.5">
      <FieldShell controlId="delivery-receipt-vce-name" label="Party Name" isRequired>
        <AppAdvancedDropdown
          id="delivery-receipt-vce-name"
          value={values.vceCode}
          readOnly={isReadonly}
          options={partyOptions}
          placeholder="Select Party Name"
          searchPlaceholder="Search Party Name"
          showSelectedDetails
          onChange={(value) => onSelectParty(String(value))}
        />
      </FieldShell>
      <FieldShell controlId="delivery-receipt-billing-address" label="Billing Address">
        <AppLimitedTextarea
          id="delivery-receipt-billing-address"
          value={values.billingAddress}
          maxLength={500}
          readOnly={isReadonly}
          placeholder="Enter billing address..."
          className={`${FieldClassName} min-h-16 py-2`}
          showCounter={false}
          onChange={(event) => onUpdateField("billingAddress", event.target.value)}
        />
      </FieldShell>
      <FieldShell controlId="delivery-receipt-project-name" label="Project Name">
        <AppAdvancedDropdown
          id="delivery-receipt-project-name"
          value={values.projectName}
          readOnly={isReadonly}
          options={projectOptions}
          placeholder="Select Project Name"
          searchPlaceholder="Search Project Name"
          showSelectedDetails
          onChange={(value) => onSelectProject(String(value))}
        />
      </FieldShell>
      <FieldShell controlId="delivery-receipt-contact-person" label="Contact Person">
        <div className="delivery-receipt-equal-pair">
          <CurrencyExchangeRateRow
            currencyControl={
              <input
                id="delivery-receipt-contact-person"
                value={values.contactPerson}
                readOnly={isReadonly}
                onChange={(event) => onUpdateField("contactPerson", event.target.value)}
                className={FieldClassName}
              />
            }
            exchangeRateControlId="delivery-receipt-contact-no"
            exchangeRateLabel="Contact No."
            fixedExchangeRateLabelColumn
            exchangeRateControl={
              <input
                id="delivery-receipt-contact-no"
                value={values.contactNo}
                readOnly={isReadonly}
                onChange={(event) => onUpdateField("contactNo", event.target.value)}
                className={FieldClassName}
              />
            }
          />
        </div>
      </FieldShell>
      <FieldShell controlId="delivery-receipt-exchange-rate" label="Exchange Rate">
        <div className="delivery-receipt-equal-pair">
          <CurrencyExchangeRateRow
            currencyControl={
              <MoneyNumberField
                id="delivery-receipt-exchange-rate"
                value={values.exchangeRate}
                readOnly={isReadonly}
                onValueChange={(value) => onUpdateField("exchangeRate", value)}
                className={`${FieldClassName} text-right tabular-nums`}
              />
            }
            exchangeRateControlId="delivery-receipt-currency-select"
            exchangeRateLabel="Currency"
            fixedExchangeRateLabelColumn
            exchangeRateControl={
              <AppAdvancedDropdown
                id="delivery-receipt-currency-select"
                value={values.currency}
                readOnly={isReadonly}
                options={DeliveryReceiptCurrencyOptions}
                placeholder="PHP"
                onChange={(value) => onUpdateField("currency", String(value))}
              />
            }
          />
        </div>
      </FieldShell>
      <FieldShell controlId="delivery-receipt-remarks" label="Remarks">
        <AppLimitedTextarea
          placeholder="Enter remarks (optional)..."
          id="delivery-receipt-remarks"
          value={values.remarks}
          maxLength={250}
          readOnly={isReadonly}
          className={`${FieldClassName} min-h-16 py-2`}
          showCounter={false}
          onChange={(event) => onUpdateField("remarks", event.target.value)}
        />
      </FieldShell>
    </div>
  );
}
