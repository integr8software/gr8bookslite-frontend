import {
  ServiceInvoiceCurrencyOptions,
} from "@gr8books/frontend/products/books/data/sales/service-invoice/ServiceInvoiceData";
import type { ServiceInvoiceFormValues } from "@gr8books/frontend/products/books/types/sales/service-invoice/ServiceInvoiceTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { useModuleFieldManagement } from "@gr8books/frontend/shared/hooks/field-management/useModuleFieldManagement";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import {
  FieldClassName,
  FieldShell,
  type ServiceInvoiceFieldUpdater,
} from "@gr8books/frontend/products/books/ui/sales/service-invoice/form/ServiceInvoiceFieldControls";

type ServiceInvoiceCustomerFieldsProps = {
  isReadonly: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  customerEmptyMessage: string;
  projectOptions: AppAdvancedDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  termOptions: AppAdvancedDropdownOption[];
  canAddParty: boolean;
  onOpenPartyDrawer: () => void;
  onUpdateField: ServiceInvoiceFieldUpdater<ServiceInvoiceFormValues>;
  values: ServiceInvoiceFormValues;
};

export function ServiceInvoiceCustomerFields({ isReadonly, partyOptions, customerEmptyMessage, projectOptions, responsibilityCenterOptions, termOptions, canAddParty, onOpenPartyDrawer, onUpdateField, values }: ServiceInvoiceCustomerFieldsProps) {
  const { isFieldRequired } = useModuleFieldManagement("SVI");

  return (
    <div className="grid min-w-0 items-stretch gap-4 xl:grid-cols-2">
      <TransactionSection number={1} title="Customer Information" collapsible>
        <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 content-start gap-2.5">
          <FieldShell controlId="service-invoice-name" isRequired={isFieldRequired("Party Name", true)} label="Party Name">
            <AppAdvancedDropdown
              id="service-invoice-name"
              value={values.name}
              readOnly={isReadonly}
              options={partyOptions}
              emptyMessage={customerEmptyMessage}
              placeholder="Select Party Name"
              searchPlaceholder="Search customer"
              addAction={canAddParty && !isReadonly ? { label: "Add Party Name", onClick: onOpenPartyDrawer } : undefined}
              onChange={(value) => {
                const partyName = String(value);
                const selectedParty = partyOptions.find((option) => option.value === partyName);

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
            <AppAdvancedDropdown
              id="service-invoice-project-name"
              value={values.projectName}
              readOnly={isReadonly}
              options={projectOptions}
              placeholder="Select Project Name"
              searchPlaceholder="Search project"
              onChange={(value) => onUpdateField("projectName", String(value))}
            />
          </FieldShell>
          <FieldShell controlId="service-invoice-remarks" isRequired={isFieldRequired("Remarks")} label="Remarks">
            <AppLimitedTextarea
              placeholder={isFieldRequired("Remarks") ? "Enter remarks..." : "Enter remarks (optional)..."}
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
      </TransactionSection>
      <TransactionSection number={2} title="Invoice Information" collapsible>
        <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2.5 2xl:grid-cols-2">
          <div className="grid min-w-0 content-start gap-2.5">
            <FieldShell controlId="service-invoice-terms" isRequired={isFieldRequired("Terms of Payment")} label="Terms of Payment">
              <AppAdvancedDropdown
                id="service-invoice-terms"
                value={values.terms}
                readOnly={isReadonly}
                options={termOptions}
                placeholder="Select Terms of Payment"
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
            <FieldShell controlId="service-invoice-res-center" isRequired={isFieldRequired("Res Center")} label="Res Center">
              <AppAdvancedDropdown
                id="service-invoice-res-center"
                value={values.residentCustomerCode}
                readOnly={isReadonly}
                options={responsibilityCenterOptions}
                placeholder="Select Responsibility Center"
                searchPlaceholder="Search responsibility center"
                onChange={(value) => onUpdateField("residentCustomerCode", String(value))}
              />
            </FieldShell>
          </div>
          <div className="grid min-w-0 content-start gap-2.5">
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
          <div className="grid min-w-0 gap-2.5 sm:grid-cols-2 2xl:col-span-2">
            <FieldShell controlId="service-invoice-currency" isRequired={isFieldRequired("Currency")} label="Currency">
              <AppAdvancedDropdown
                id="service-invoice-currency"
                className="w-full min-w-0"
                value={values.currency}
                readOnly={isReadonly}
                isClearable={false}
                options={ServiceInvoiceCurrencyOptions}
                placeholder="Select Currency"
                searchPlaceholder="Search currency"
                onChange={(value) => onUpdateField("currency", String(value))}
              />
            </FieldShell>
            <FieldShell controlId="service-invoice-exchange-rate" isRequired={isFieldRequired("Exchange Rate")} label="Exchange Rate">
              <MoneyNumberField
                id="service-invoice-exchange-rate"
                value={values.exchangeRate}
                readOnly={isReadonly}
                onValueChange={(value) => onUpdateField("exchangeRate", value)}
                className={`${FieldClassName} text-right tabular-nums`}
              />
            </FieldShell>
          </div>
        </div>
      </TransactionSection>
    </div>
  );
}
