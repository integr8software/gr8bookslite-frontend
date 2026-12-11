import { BillingInvoiceCurrencyOptions } from "@gr8books/frontend/products/books/data/sales/billing-invoice/BillingInvoiceData";
import type { BillingInvoiceFieldUpdater, BillingInvoiceFormValues } from "@gr8books/frontend/products/books/types/sales/billing-invoice/BillingInvoiceTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { TransactionDateInput } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";
import {
  FieldClassName,
  FieldShell,
  SelectField,
  TextField,
} from "@gr8books/frontend/products/books/ui/sales/billing-invoice/form/BillingInvoiceFieldControls";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";

type BillingInvoiceDetailsFormProps = {
  customerPartyOptions: AppAdvancedDropdownOption[];
  projectOptions: AppAdvancedDropdownOption[];
  canAddParty: boolean;
  onOpenPartyDrawer: () => void;
  /** Called with the selected party code (empty when cleared) so the form can fill address and contact fields. */
  onPartySelect?: (partyCode: string) => void;
  isReadonly: boolean;
  /** The BI number is typed only when the BI transaction number setup is manual. */
  isTransactionNoEditable?: boolean;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  termOptions: AppAdvancedDropdownOption[];
  values: BillingInvoiceFormValues;
  onUpdateField: BillingInvoiceFieldUpdater<BillingInvoiceFormValues>;
};

export function BillingInvoiceDetailsForm({
  customerPartyOptions,
  projectOptions,
  canAddParty,
  onOpenPartyDrawer,
  onPartySelect,
  isReadonly,
  isTransactionNoEditable = false,
  onUpdateField,
  responsibilityCenterOptions,
  termOptions,
  values,
}: BillingInvoiceDetailsFormProps) {
  return (
    <div className="grid min-w-0 items-stretch gap-4 xl:grid-cols-2">
      <TransactionSection number={1} title="Customer Information" collapsible>
        <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 content-start gap-2.5">
          <FieldShell controlId="billing-invoice-party-name" label="Party Name" isRequired>
            <AppAdvancedDropdown
              id="billing-invoice-party-name"
              className="w-full min-w-0"
              value={values.name}
              readOnly={isReadonly}
              options={customerPartyOptions}
              placeholder="Select Party Name"
              searchPlaceholder="Search party"
              addAction={canAddParty && !isReadonly ? { label: "Add Party Name", onClick: onOpenPartyDrawer } : undefined}
              onChange={(value) => {
                const partyName = String(value);
                const selectedParty = customerPartyOptions.find((option) => option.value === partyName);

                onUpdateField("name", partyName);
                onUpdateField("code", selectedParty?.label ?? "");
                onPartySelect?.(String(selectedParty?.label ?? ""));
              }}
            />
          </FieldShell>
          <TextField
            id="billing-invoice-address"
            label="Address"
            value={values.address}
            readOnly={isReadonly}
            onChange={(value) => onUpdateField("address", value)}
          />
          <TextField
            id="billing-invoice-contact-person"
            label="Contact Person"
            value={values.contactPerson}
            readOnly={isReadonly}
            onChange={(value) => onUpdateField("contactPerson", value)}
          />
          <TextField
            id="billing-invoice-contact-no"
            label="Contact No."
            value={values.contactNo}
            readOnly={isReadonly}
            onChange={(value) => onUpdateField("contactNo", value)}
          />
          <FieldShell controlId="billing-invoice-project-name" label="Project Name">
            <AppAdvancedDropdown
              id="billing-invoice-project-name"
              value={values.projectName}
              readOnly={isReadonly}
              options={projectOptions}
              placeholder="Select Project Name"
              searchPlaceholder="Search project"
              onChange={(value) => onUpdateField("projectName", String(value))}
            />
          </FieldShell>
          <FieldShell controlId="billing-invoice-remarks" label="Remarks">
            <AppLimitedTextarea
              placeholder="Enter remarks (optional)..."
              id="billing-invoice-remarks"
              value={values.remarks}
              readOnly={isReadonly}
              onChange={(event) => onUpdateField("remarks", event.target.value)}
              className={`${FieldClassName} min-h-20 py-3`}
              counterMode="remaining"
              maxLength={250}
            />
          </FieldShell>
        </div>
      </TransactionSection>
      <TransactionSection number={2} title="Invoice Information" collapsible>
        <div className="transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2.5 2xl:grid-cols-2">
          <div className="grid min-w-0 content-start gap-2.5">
            <FieldShell controlId="billing-invoice-terms" label="Terms of Payment">
              <SelectField
                id="billing-invoice-terms"
                value={values.terms}
                readOnly={isReadonly}
                options={termOptions}
                placeholder="Select Terms of Payment"
                onChange={(value) => onUpdateField("terms", value)}
              />
            </FieldShell>
            <DateField
              id="billing-invoice-due-date"
              label="Due Date"
              value={values.dueDate}
              readOnly={isReadonly}
              onChange={(value) => onUpdateField("dueDate", value)}
            />
            <FieldShell controlId="billing-invoice-res-center" label="Responsibility Center">
              <SelectField
                id="billing-invoice-res-center"
                value={values.resCenter}
                readOnly={isReadonly}
                options={responsibilityCenterOptions}
                placeholder="Select Responsibility Center"
                onChange={(value) => onUpdateField("resCenter", value)}
              />
            </FieldShell>
          </div>

          <div className="grid min-w-0 content-start gap-2.5">
            <TextField
              id="billing-invoice-transaction-no"
              label="BI No"
              value={values.transactionNo}
              readOnly={isReadonly || !isTransactionNoEditable}
              onChange={(value) => onUpdateField("transactionNo", value)}
            />
            <DateField
              id="billing-invoice-document-date"
              label="BI Date"
              value={values.documentDate}
              readOnly={isReadonly}
              onChange={(value) => onUpdateField("documentDate", value)}
            />
            <TextField
              id="billing-invoice-so-no"
              label="SO No."
              value={values.soNo}
              readOnly={isReadonly}
              onChange={(value) => onUpdateField("soNo", value)}
            />
            <TextField
              id="billing-invoice-po-no"
              label="PO No."
              value={values.poNo}
              readOnly={isReadonly}
              onChange={(value) => onUpdateField("poNo", value)}
            />
            <TextField
              id="billing-invoice-sales-personnel"
              label="Sales Personnel"
              value={values.teamAssigned}
              readOnly={isReadonly}
              onChange={(value) => onUpdateField("teamAssigned", value)}
            />
          </div>
          <div className="grid min-w-0 gap-2.5 sm:grid-cols-2 2xl:col-span-2">
            <FieldShell controlId="billing-invoice-currency" label="Currency">
              <AppAdvancedDropdown
                id="billing-invoice-currency"
                className="w-full min-w-0"
                value={values.currency}
                readOnly={isReadonly}
                options={BillingInvoiceCurrencyOptions}
                placeholder="Select Currency"
                onChange={(value) => onUpdateField("currency", String(value))}
              />
            </FieldShell>
            <FieldShell controlId="billing-invoice-exchange-rate" label="Exchange Rate">
              <MoneyNumberField
                id="billing-invoice-exchange-rate"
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

function DateField({
  id,
  label,
  onChange,
  readOnly,
  value,
}: {
  id: string;
  label: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  value: string;
}) {
  return (
    <FieldShell controlId={id} label={label}>
      <TransactionDateInput id={id} label={label} value={value} readOnly={readOnly} onChange={onChange} className={FieldClassName} />
    </FieldShell>
  );
}
