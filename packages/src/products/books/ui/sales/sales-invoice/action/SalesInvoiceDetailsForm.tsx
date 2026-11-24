import { type ReactNode } from "react";
import Link from "next/link";
import {
  SalesInvoiceCurrencyOptions,
  SalesInvoiceStatusOptions,
} from "@gr8books/frontend/products/books/data/sales/sales-invoice/SalesInvoiceOptions";
import type { SalesInvoiceFormValues } from "@gr8books/frontend/products/books/types/sales/sales-invoice/SalesInvoiceTypes";
import { AppAdvancedDropdown, type AppAdvancedDropdownOption } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { AppLookupDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppLookupDropdown";
import { AppLimitedTextarea } from "@gr8books/frontend/shared/ui/form-controls/AppLimitedTextarea";
import { useModuleFieldManagement } from "@gr8books/frontend/shared/hooks/field-management/useModuleFieldManagement";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";

type SalesInvoiceDetailsFormProps = {
  section: "customer" | "invoice";
  isReadonly: boolean;
  isTransactionNumberReadonly?: boolean;
  canEditTerms?: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  projectOptions: AppAdvancedDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  termOptions: AppAdvancedDropdownOption[];
  canAddParty: boolean;
  onOpenPartyDrawer: () => void;
  values: SalesInvoiceFormValues;
  deliveryReceiptHref?: string;
  onUpdateField: <Key extends keyof SalesInvoiceFormValues>(key: Key, value: SalesInvoiceFormValues[Key]) => void;
};

export function SalesInvoiceDetailsForm({
  section,
  isReadonly,
  isTransactionNumberReadonly = false,
  canEditTerms = false,
  onUpdateField,
  partyOptions,
  projectOptions,
  responsibilityCenterOptions,
  termOptions,
  canAddParty,
  onOpenPartyDrawer,
  values,
  deliveryReceiptHref,
}: SalesInvoiceDetailsFormProps) {
  const { isFieldRequired } = useModuleFieldManagement("SI");

  return (
    <div className="transaction-compact-fields transaction-square-compact-fields sales-invoice-form-fields min-w-0">
      {section === "customer" ? (
        <div className="sales-invoice-customer-fields grid min-w-0 gap-2.5">
          <div className="grid min-w-0 content-start gap-2.5">
            <LookupField
              id="sales-invoice-party-name"
              isRequired={isFieldRequired("Party Name", true)}
              label="Party Name"
              readOnly={isReadonly}
              value={values.vceCode}
              options={partyOptions}
              onAdd={canAddParty && !isReadonly ? onOpenPartyDrawer : undefined}
              onChange={(code, name) => {
                onUpdateField("vceCode", code);
                onUpdateField("vceName", name);
              }}
            />
            <TextField
              id="sales-invoice-bill-to-name"
              isRequired={isFieldRequired("Bill To Name")}
              label="Bill To Name"
              readOnly={isReadonly}
              value={values.billToName}
              onChange={(value) => onUpdateField("billToName", value)}
            />
            <TextField
              id="sales-invoice-address"
              isRequired={isFieldRequired("Address")}
              label="Address"
              readOnly={isReadonly}
              value={values.address}
              onChange={(value) => onUpdateField("address", value)}
            />
            <FieldShell
              controlId="sales-invoice-contact-person"
              isRequired={isFieldRequired("Contact Person")}
              label="Contact Person"
            >
              <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_6rem_minmax(0,1fr)] sm:items-start">
                <input
                  id="sales-invoice-contact-person"
                  className={FieldClassName}
                  readOnly={isReadonly}
                  value={values.contactPerson}
                  onChange={(event) => onUpdateField("contactPerson", event.target.value)}
                />
                <label htmlFor="sales-invoice-contact-no" className="pt-2 text-sm font-semibold text-darknavy">
                  Contact No.
                  <ModuleFieldRequiredMark fallbackRequired={isFieldRequired("Contact No")} label="Contact No" />
                </label>
                <input
                  id="sales-invoice-contact-no"
                  className={FieldClassName}
                  readOnly={isReadonly}
                  value={values.contactNo}
                  onChange={(event) => onUpdateField("contactNo", event.target.value)}
                />
              </div>
            </FieldShell>
          </div>

          <div className="grid min-w-0 content-start gap-2.5">
            <LookupField
              id="sales-invoice-project-name"
              isRequired={isFieldRequired("Project Name")}
              label="Project Name"
              readOnly={isReadonly}
              value={values.projectRef}
              options={projectOptions}
              onChange={(code, name) => {
                onUpdateField("projectRef", code);
                onUpdateField("projectName", name);
              }}
            />
            <SelectField
              id="sales-invoice-res-center"
              isRequired={isFieldRequired("Res Center")}
              label="Res Center"
              options={responsibilityCenterOptions}
              placeholder="Select Responsibility Center"
              readOnly={isReadonly}
              value={values.resCenter}
              onChange={(value) => onUpdateField("resCenter", value)}
            />
          </div>
          <div>
            <FieldShell controlId="sales-invoice-remarks" isRequired={isFieldRequired("Remarks")} label="Remarks">
              <AppLimitedTextarea
                placeholder={isFieldRequired("Remarks") ? "Enter remarks..." : "Enter remarks (optional)..."}
                id="sales-invoice-remarks"
                className={`${FieldClassName} min-h-20 py-3`}
                counterMode="remaining"
                maxLength={250}
                readOnly={isReadonly}
                value={values.remarks}
                onChange={(event) => onUpdateField("remarks", event.target.value)}
              />
            </FieldShell>
          </div>
        </div>
      ) : (
        <div className="grid min-w-0 gap-x-5 gap-y-2 lg:grid-cols-2">
          <div className="grid min-w-0 content-start gap-2">
            <TextField
              id="sales-invoice-trans-no"
              isRequired={isFieldRequired("SI No", true)}
              label="SI No"
              readOnly={isReadonly || isTransactionNumberReadonly}
              value={values.transNo}
              onChange={(value) => onUpdateField("transNo", value)}
            />
            <TextField
              id="sales-invoice-document-date"
              isRequired={isFieldRequired("SI Date")}
              label="SI Date"
              readOnly={isReadonly}
              type="date"
              value={values.documentDate}
              onChange={(value) => onUpdateField("documentDate", value)}
            />
            <SelectField
              id="sales-invoice-terms"
              isRequired={isFieldRequired("Terms of Payment")}
              label="Terms of Payment"
              options={termOptions}
              placeholder="Select Terms of Payment"
              readOnly={isReadonly || !canEditTerms}
              helperText={
                isReadonly
                  ? undefined
                  : `${values.drNo.trim() ? "From linked Delivery Receipt" : "From customer"}${canEditTerms ? "" : " · Changes need the override in Module Settings"}`
              }
              value={values.terms}
              onChange={(value) => onUpdateField("terms", value)}
            />
            <TextField
              id="sales-invoice-due-date"
              isRequired={isFieldRequired("Due Date")}
              label="Due Date"
              readOnly={isReadonly || Boolean(values.terms.trim())}
              helperText={!isReadonly && values.terms.trim() ? "SI Date + terms" : undefined}
              type="date"
              value={values.dueDate}
              onChange={(value) => onUpdateField("dueDate", value)}
            />
          </div>
          <div className="grid min-w-0 content-start gap-2">
            <TextField
              id="sales-invoice-dr-no"
              isRequired={isFieldRequired("DR No.")}
              label="DR No."
              readOnly={isReadonly}
              value={values.drNo}
              href={deliveryReceiptHref}
              onChange={(value) => onUpdateField("drNo", value)}
            />
            <TextField
              id="sales-invoice-sales-personnel"
              isRequired={isFieldRequired("Sales Personnel")}
              label="Sales Personnel"
              readOnly={isReadonly}
              value={values.salesPersonnel}
              onChange={(value) => onUpdateField("salesPersonnel", value)}
            />
            <SelectField
              id="sales-invoice-status"
              isRequired={isFieldRequired("Status")}
              label="Status"
              options={SalesInvoiceStatusOptions}
              placeholder="Select status"
              readOnly
              value={values.status}
              onChange={(value) => onUpdateField("status", value)}
            />
          </div>
          <div className="grid min-w-0 gap-2 sm:grid-cols-2 lg:col-span-2">
            <FieldShell controlId="sales-invoice-currency" isRequired={isFieldRequired("Currency")} label="Currency">
              <AppAdvancedDropdown
                id="sales-invoice-currency"
                className="w-full min-w-0"
                options={SalesInvoiceCurrencyOptions}
                placeholder="Select Currency"
                readOnly={isReadonly}
                value={values.currency}
                onChange={(value) => onUpdateField("currency", String(value))}
              />
            </FieldShell>
            <FieldShell controlId="sales-invoice-exchange-rate" label="Exchange Rate">
              <MoneyNumberField
                id="sales-invoice-exchange-rate"
                className={`${FieldClassName} text-right tabular-nums`}
                readOnly={isReadonly}
                value={values.exchangeRate}
                onValueChange={(value) => onUpdateField("exchangeRate", value)}
              />
            </FieldShell>
          </div>
        </div>
      )}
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
  href,
  helperText,
}: {
  id: string;
  isRequired?: boolean;
  label: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  type?: "date" | "text";
  value: string;
  href?: string;
  helperText?: string;
}) {
  return (
    <FieldShell controlId={id} isRequired={isRequired} label={label}>
      <div className="relative min-w-0">
        <input
          id={id}
          className={`${FieldClassName} ${href ? "pr-16" : ""}`}
          readOnly={readOnly}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        {href && value ? (
          <Link
            href={href}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-skyblue hover:text-darknavy hover:underline"
          >
            View
          </Link>
        ) : null}
      </div>
      {helperText ? <p className="mt-1 text-xs text-darknavy/60">{helperText}</p> : null}
    </FieldShell>
  );
}

function LookupField({
  id,
  isRequired = false,
  label,
  onChange,
  options,
  onAdd,
  readOnly,
  value,
}: {
  id: string;
  isRequired?: boolean;
  label: string;
  onChange: (code: string, name: string) => void;
  options: AppAdvancedDropdownOption[];
  onAdd?: () => void;
  readOnly: boolean;
  value: string;
}) {
  return (
    <FieldShell controlId={id} isRequired={isRequired} label={label}>
      <AppLookupDropdown
        id={id}
        value={value}
        readOnly={readOnly}
        options={options}
        placeholder={`Select ${label}`}
        searchPlaceholder={`Search ${label}`}
        showSelectedDetails
        addAction={onAdd ? { label: `Add ${label}`, onClick: onAdd } : undefined}
        onChange={onChange}
      />
    </FieldShell>
  );
}

function SelectField({
  helperText,
  id,
  isRequired = false,
  label,
  onChange,
  options,
  placeholder,
  readOnly,
  value,
}: {
  helperText?: string;
  id: string;
  isRequired?: boolean;
  label: string;
  onChange: (value: string) => void;
  options: AppAdvancedDropdownOption[];
  placeholder?: string;
  readOnly: boolean;
  value: string;
}) {
  return (
    <FieldShell controlId={id} isRequired={isRequired} label={label}>
      <AppAdvancedDropdown
        id={id}
        options={options}
        placeholder={placeholder}
        readOnly={readOnly}
        searchPlaceholder="Search..."
        value={value}
        onChange={(nextValue) => onChange(String(nextValue))}
      />
      {helperText ? <p className="mt-1 text-xs text-darknavy/60">{helperText}</p> : null}
    </FieldShell>
  );
}

function FieldShell({
  children,
  controlId,
  isRequired = false,
  label,
}: {
  children: ReactNode;
  controlId: string;
  isRequired?: boolean;
  label: string;
}) {
  return (
    <div className="sales-invoice-field-shell grid min-w-0 gap-1.5 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:items-start">
      <label htmlFor={controlId} className="pt-2 text-sm font-semibold text-darknavy">
        {label}
        <ModuleFieldRequiredMark fallbackRequired={isRequired} label={label} />
      </label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

const FieldClassName =
  "app-data-entry-field h-10 min-w-0 w-full rounded-lg border border-darknavy/15 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 read-only:bg-white read-only:text-darknavy disabled:bg-white disabled:text-darknavy";
