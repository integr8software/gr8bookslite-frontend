import {
  ServiceInvoiceCurrencyOptions,
  ServiceInvoicePartyOptions,
  ServiceInvoiceResponsibilityCenterOptions,
  ServiceInvoiceTermOptions,
} from "@/app/src/products/accounting/data/sales/service-invoice/ServiceInvoiceData";
import type { ServiceInvoiceFormValues } from "@/app/src/products/accounting/types/sales/service-invoice/ServiceInvoiceTypes";
import { AppAdvancedDropdown } from "@/app/src/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@/app/src/shared/ui/form-controls/AppLimitedTextarea";
import { CurrencyExchangeRateRow } from "@/app/src/shared/ui/form-controls/money/CurrencyExchangeRateRow";
import { useModuleFieldManagement } from "@/app/src/shared/hooks/field-management/useModuleFieldManagement";
import { MoneyNumberField } from "@/app/src/shared/ui/form-controls/money/MoneyNumberField";
import {
  FieldClassName,
  FieldShell,
  type ServiceInvoiceFieldUpdater,
} from "@/app/src/products/accounting/ui/sales/service-invoice/form/ServiceInvoiceFieldControls";

type ServiceInvoiceCustomerFieldsProps = {
  isReadonly: boolean;
  onUpdateField: ServiceInvoiceFieldUpdater<ServiceInvoiceFormValues>;
  values: ServiceInvoiceFormValues;
};

export function ServiceInvoiceCustomerFields({ isReadonly, onUpdateField, values }: ServiceInvoiceCustomerFieldsProps) {
  const { isFieldRequired } = useModuleFieldManagement("SVI");

  return (
    <div className="grid min-w-0 content-start gap-x-8 gap-y-3 xl:grid-cols-2 2xl:grid-cols-3">
      <div className="grid min-w-0 content-start gap-3">
        <FieldShell controlId="service-invoice-name" isRequired={isFieldRequired("Party Name", true)} label="Party Name">
          <AppAdvancedDropdown
            id="service-invoice-name"
            value={values.name}
            readOnly={isReadonly}
            options={ServiceInvoicePartyOptions}
            placeholder=""
            searchPlaceholder="Search customer"
            onChange={(value) => {
              const partyName = String(value);
              const selectedParty = ServiceInvoicePartyOptions.find((option) => option.value === partyName);

              onUpdateField("name", partyName);
              onUpdateField("code", selectedParty?.label ?? "");
            }}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-address" isRequired={isFieldRequired("Address")} label="Address">
          <input
            id="service-invoice-address"
            value={values.address}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("address", event.target.value)}
            className={FieldClassName}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-contact-person" isRequired={isFieldRequired("Contact Person")} label="Contact Person">
          <input
            id="service-invoice-contact-person"
            value={values.contactPerson}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("contactPerson", event.target.value)}
            className={FieldClassName}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-contact-no" isRequired={isFieldRequired("Contact No.")} label="Contact No.">
          <input
            id="service-invoice-contact-no"
            value={values.contactNo}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("contactNo", event.target.value)}
            className={FieldClassName}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-project-name" isRequired={isFieldRequired("Project Name")} label="Project Name">
          <input
            id="service-invoice-project-name"
            value={values.projectName}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("projectName", event.target.value)}
            className={FieldClassName}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-remarks" isRequired={isFieldRequired("Remarks")} label="Remarks">
          <AppLimitedTextarea
            id="service-invoice-remarks"
            value={values.remarks}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("remarks", event.target.value)}
            className={`${FieldClassName} min-h-24 py-3`}
            counterMode="remaining"
            maxLength={250}
          />
        </FieldShell>
      </div>
      <div className="grid min-w-0 content-start gap-3">
        <FieldShell controlId="service-invoice-code" isRequired={isFieldRequired("Party Code")} label="Party Code">
          <input
            id="service-invoice-code"
            value={values.code}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("code", event.target.value)}
            className={FieldClassName}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-terms" isRequired={isFieldRequired("Terms of Payment")} label="Terms of Payment">
          <AppAdvancedDropdown
            id="service-invoice-terms"
            value={values.terms}
            readOnly={isReadonly}
            options={ServiceInvoiceTermOptions}
            placeholder="--Select Terms--"
            searchPlaceholder="Search terms"
            onChange={(value) => onUpdateField("terms", String(value))}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-due-date" isRequired={isFieldRequired("Due Date")} label="Due Date">
          <input
            id="service-invoice-due-date"
            type="date"
            value={values.dueDate}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("dueDate", event.target.value)}
            className={FieldClassName}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-currency" isRequired={isFieldRequired("Currency")} label="Currency">
          <CurrencyExchangeRateRow
            exchangeRateControlId="service-invoice-exchange-rate"
            currencyControl={
              <AppAdvancedDropdown
                id="service-invoice-currency"
                className="w-full min-w-0"
                value={values.currency}
                readOnly={isReadonly}
                isClearable={false}
                options={ServiceInvoiceCurrencyOptions}
                placeholder="Currency"
                searchPlaceholder="Search currency"
                onChange={(value) => onUpdateField("currency", String(value))}
              />
            }
            exchangeRateControl={
              <MoneyNumberField
                id="service-invoice-exchange-rate"
                value={values.exchangeRate}
                readOnly={isReadonly}
                onValueChange={(value) => onUpdateField("exchangeRate", value)}
                className={`${FieldClassName} text-right tabular-nums`}
              />
            }
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-res-center" isRequired={isFieldRequired("Res Center")} label="Res Center">
          <AppAdvancedDropdown
            id="service-invoice-res-center"
            value={values.residentCustomerCode}
            readOnly={isReadonly}
            options={ServiceInvoiceResponsibilityCenterOptions}
            placeholder="--Select Responsibility Center--"
            searchPlaceholder="Search responsibility center"
            onChange={(value) => onUpdateField("residentCustomerCode", String(value))}
          />
        </FieldShell>
      </div>
      <div className="grid min-w-0 content-start gap-3">
        <FieldShell controlId="service-invoice-invoice-no" isRequired={isFieldRequired("SI No.")} label="SI No.">
          <input
            id="service-invoice-invoice-no"
            value={values.invoiceNo}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("invoiceNo", event.target.value)}
            className={FieldClassName}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-document-date" isRequired={isFieldRequired("SI Date", true)} label="SI Date">
          <input
            id="service-invoice-document-date"
            type="date"
            value={values.documentDate}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("documentDate", event.target.value)}
            className={FieldClassName}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-so-no" isRequired={isFieldRequired("SO No.")} label="SO No.">
          <input
            id="service-invoice-so-no"
            value={values.soNo}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("soNo", event.target.value)}
            className={FieldClassName}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-customer-po-no" isRequired={isFieldRequired("PO No.")} label="PO No.">
          <input
            id="service-invoice-customer-po-no"
            value={values.poNo}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("poNo", event.target.value)}
            className={FieldClassName}
          />
        </FieldShell>
        <FieldShell controlId="service-invoice-sales-personnel" isRequired={isFieldRequired("Sales Personnel")} label="Sales Personnel">
          <input
            id="service-invoice-sales-personnel"
            value={values.teamAssigned}
            readOnly={isReadonly}
            onChange={(event) => onUpdateField("teamAssigned", event.target.value)}
            className={FieldClassName}
          />
        </FieldShell>
      </div>
    </div>
  );
}
