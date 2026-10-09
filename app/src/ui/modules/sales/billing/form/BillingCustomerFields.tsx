import { BillingCurrencyOptions } from "@/app/src/data/modules/sales/billing/BillingData";
import type { BillingFormValues } from "@/app/src/types/modules/sales/billing/BillingTypes";
import { AppAdvancedDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@/app/src/ui/shared/app/AppLimitedTextarea";
import { AppLookupDropdown } from "@/app/src/ui/shared/advanced-dropdown/AppLookupDropdown";
import { MoneyNumberField } from "@/app/src/ui/shared/money/MoneyNumberField";
import { FieldClassName, FieldShell, type BillingFieldUpdater } from "@/app/src/ui/modules/sales/billing/form/BillingFieldControls";
import type { BillingDetailsSection } from "@/app/src/ui/modules/sales/billing/form/BillingContent";
import type { AppAdvancedDropdownOption } from "@/app/src/ui/shared/advanced-dropdown/AppAdvancedDropdown";

type BillingCustomerFieldsProps = {
  customerPartyOptions: AppAdvancedDropdownOption[];
  isReadonly: boolean;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  section: BillingDetailsSection;
  termOptions: AppAdvancedDropdownOption[];
  onUpdateField: BillingFieldUpdater<BillingFormValues>;
  values: BillingFormValues;
};

export function BillingCustomerFields({
  customerPartyOptions,
  isReadonly,
  onUpdateField,
  responsibilityCenterOptions,
  section,
  termOptions,
  values,
}: BillingCustomerFieldsProps) {
  if (section === "customer") {
    return (
      <div className="grid min-w-0 gap-x-5 gap-y-3 lg:grid-cols-2">
        <div className="grid min-w-0 content-start gap-3">
          <FieldShell controlId="billing-name" label="Party Name" isRequired>
            <AppLookupDropdown
              id="billing-name"
              value={values.name}
              readOnly={isReadonly}
              options={customerPartyOptions}
              placeholder="Select Party Name"
              searchPlaceholder="Search customer"
              showSelectedDetails
              onChange={(name) => {
                const selectedParty = customerPartyOptions.find((option) => option.value === name);
                onUpdateField("name", selectedParty?.name ?? name);
                onUpdateField("code", String(selectedParty?.selectedDetails ?? selectedParty?.label ?? ""));
              }}
            />
          </FieldShell>
          <TextField
            id="billing-address"
            label="Address"
            value={values.address}
            readOnly={isReadonly}
            onChange={(value) => onUpdateField("address", value)}
          />
          <TextField
            id="billing-contact-person"
            label="Contact Person"
            value={values.contactPerson}
            readOnly={isReadonly}
            onChange={(value) => onUpdateField("contactPerson", value)}
          />
        </div>
        <div className="grid min-w-0 content-start gap-3">
          <TextField
            id="billing-contact-no"
            label="Contact No."
            value={values.contactNo}
            readOnly={isReadonly}
            onChange={(value) => onUpdateField("contactNo", value)}
          />
          <TextField
            id="billing-project-name"
            label="Project Name"
            value={values.projectName}
            readOnly={isReadonly}
            onChange={(value) => onUpdateField("projectName", value)}
          />
        </div>
        <div className="lg:col-span-2">
          <FieldShell controlId="billing-remarks" label="Remarks">
            <AppLimitedTextarea
              id="billing-remarks"
              value={values.remarks}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("remarks", event.target.value)}
              className={`${FieldClassName} min-h-20 py-3`}
              counterMode="remaining"
              maxLength={250}
            />
          </FieldShell>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-w-0 gap-x-5 gap-y-3 lg:grid-cols-2">
      <div className="grid min-w-0 content-start gap-3">
        <FieldShell controlId="billing-terms" label="Terms of Payment">
          <AppAdvancedDropdown
            id="billing-terms"
            value={values.terms}
            readOnly={isReadonly}
            options={termOptions}
            placeholder="--Select Terms--"
            searchPlaceholder="Search terms"
            onChange={(value) => onUpdateField("terms", String(value))}
          />
        </FieldShell>
        <TextField
          id="billing-due-date"
          label="Due Date"
          type="date"
          value={values.dueDate}
          readOnly={isReadonly}
          onChange={(value) => onUpdateField("dueDate", value)}
        />
        <FieldShell controlId="billing-currency" label="Currency">
          <AppAdvancedDropdown
            id="billing-currency"
            className="w-full min-w-0"
            value={values.currency}
            readOnly={isReadonly}
            isClearable={false}
            options={BillingCurrencyOptions}
            placeholder="Currency"
            searchPlaceholder="Search currency"
            onChange={(value) => onUpdateField("currency", String(value))}
          />
        </FieldShell>
        <FieldShell controlId="billing-exchange-rate" label="Exchange Rate">
          <MoneyNumberField
            id="billing-exchange-rate"
            value={values.exchangeRate}
            readOnly={isReadonly}
            onValueChange={(value) => onUpdateField("exchangeRate", value)}
            className={`${FieldClassName} text-right tabular-nums`}
          />
        </FieldShell>
        <FieldShell controlId="billing-res-center" label="Responsibility Center">
          <AppAdvancedDropdown
            id="billing-res-center"
            value={values.residentCustomerCode}
            readOnly={isReadonly}
            options={responsibilityCenterOptions}
            placeholder="--Select Responsibility Center--"
            searchPlaceholder="Search responsibility center"
            onChange={(value) => onUpdateField("residentCustomerCode", String(value))}
          />
        </FieldShell>
      </div>
      <div className="grid min-w-0 content-start gap-3">
        <FieldShell controlId="billing-invoice-no" label="Billing No.">
          <input id="billing-invoice-no" value={values.invoiceNo} readOnly className={FieldClassName} />
        </FieldShell>
        <TextField
          id="billing-document-date"
          label="Billing Date"
          type="date"
          isRequired
          value={values.documentDate}
          readOnly={isReadonly}
          onChange={(value) => onUpdateField("documentDate", value)}
        />
        <TextField
          id="billing-so-no"
          label="SQ No."
          value={values.soNo}
          readOnly={isReadonly}
          onChange={(value) => onUpdateField("soNo", value)}
        />
        <TextField
          id="billing-customer-po-no"
          label="Customer PO Number"
          value={values.poNo}
          readOnly={isReadonly}
          onChange={(value) => onUpdateField("poNo", value)}
        />
        <TextField
          id="billing-sales-personnel"
          label="Sales Personnel"
          value={values.teamAssigned}
          readOnly={isReadonly}
          onChange={(value) => onUpdateField("teamAssigned", value)}
        />
      </div>
    </div>
  );
}

function TextField({
  id,
  isRequired = false,
  label,
  onChange,
  readOnly,
  type = "text",
  value,
}: {
  id: string;
  isRequired?: boolean;
  label: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  type?: "date" | "text";
  value: string;
}) {
  return (
    <FieldShell controlId={id} label={label} isRequired={isRequired}>
      <input
        id={id}
        type={type}
        value={value}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
        className={FieldClassName}
      />
    </FieldShell>
  );
}
