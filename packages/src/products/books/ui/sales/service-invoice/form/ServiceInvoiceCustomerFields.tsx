import Link from "next/link";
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
  isTransactionNoEditable: boolean;
  quotationHref?: string;
  partyOptions: AppAdvancedDropdownOption[];
  customerEmptyMessage: string;
  projectOptions: AppAdvancedDropdownOption[];
  termOptions: AppAdvancedDropdownOption[];
  canAddParty: boolean;
  onOpenPartyDrawer: () => void;
  onPartySelect: (partyCode: string) => void;
  onUpdateField: ServiceInvoiceFieldUpdater<ServiceInvoiceFormValues>;
  values: ServiceInvoiceFormValues;
};

export function ServiceInvoiceCustomerFields({ isReadonly, isTransactionNoEditable, quotationHref, partyOptions, customerEmptyMessage, projectOptions, termOptions, canAddParty, onOpenPartyDrawer, onPartySelect, onUpdateField, values }: ServiceInvoiceCustomerFieldsProps) {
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
                onPartySelect(String(selectedParty?.label ?? ""));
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
        <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 content-start gap-2.5 2xl:grid-cols-2">
          <FieldShell controlId="service-invoice-transaction-no" isRequired={isFieldRequired("SVI No.", true)} label="SVI No.">
            <input
              id="service-invoice-transaction-no"
              value={values.transactionNo}
              readOnly={isReadonly || !isTransactionNoEditable}
              onChange={(event) => onUpdateField("transactionNo", event.target.value)}
              className={FieldClassName}
            />
          </FieldShell>
          <FieldShell controlId="service-invoice-quotation-no" isRequired={isFieldRequired("SQ No.")} label="SQ No.">
            <div className="relative min-w-0">
              <input
                id="service-invoice-quotation-no"
                value={values.referenceNo}
                readOnly
                placeholder="Filled by Copy From"
                className={`${FieldClassName} ${quotationHref ? "pr-16" : ""}`}
              />
              {quotationHref && values.referenceNo ? (
                <Link
                  href={quotationHref}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-skyblue hover:text-darknavy hover:underline"
                >
                  View
                </Link>
              ) : null}
            </div>
          </FieldShell>
          <FieldShell controlId="service-invoice-document-date" isRequired={isFieldRequired("SVI Date", true)} label="SVI Date">
            <input
              id="service-invoice-document-date"
              type="date"
              value={values.documentDate}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("documentDate", event.target.value)}
              className={FieldClassName}
            />
          </FieldShell>
          <FieldShell controlId="service-invoice-customer-po-no" isRequired={isFieldRequired("Customer PO No.")} label="Customer PO No.">
            <input
              id="service-invoice-customer-po-no"
              value={values.customerPoNo}
              maxLength={120}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("customerPoNo", event.target.value)}
              className={FieldClassName}
            />
          </FieldShell>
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
              title={!isReadonly && values.terms.trim() ? "SVI Date + terms" : undefined}
              value={values.dueDate}
              readOnly={isReadonly || Boolean(values.terms.trim())}
              onChange={(event) => onUpdateField("dueDate", event.target.value)}
              className={FieldClassName}
            />
          </FieldShell>
          <FieldShell controlId="service-invoice-date-from" isRequired={isFieldRequired("Date From")} label="Date From">
            <input
              id="service-invoice-date-from"
              type="date"
              value={values.dateFrom}
              max={values.dateTo || undefined}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("dateFrom", event.target.value)}
              className={FieldClassName}
            />
          </FieldShell>
          <FieldShell controlId="service-invoice-date-to" isRequired={isFieldRequired("Date To")} label="Date To">
            <input
              id="service-invoice-date-to"
              type="date"
              value={values.dateTo}
              min={values.dateFrom || undefined}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("dateTo", event.target.value)}
              className={FieldClassName}
            />
          </FieldShell>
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
          <div className="min-w-0 2xl:col-span-2">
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
      </TransactionSection>
    </div>
  );
}
