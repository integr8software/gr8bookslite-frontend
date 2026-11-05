import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  CompanyAddressFields,
  CompanyContactFields,
  CompanyForeignAddressFields,
  CompanyGovernmentFields,
  CompanyIdentityFields,
  type CompanyFieldDefinition,
} from "@gr8books/frontend/products/payroll/constants/company-setup/company-information/CompanyInformationConstants";
import { getRegisteredAddressPreview } from "@gr8books/frontend/products/payroll/data/company-setup/company-information/CompanyInformationData";
import type {
  CompanyInformationErrors,
  CompanyInformationTab,
  CompanyInformationValues,
  CompanyTextField,
} from "@gr8books/frontend/products/payroll/types/company-setup/company-information/CompanyInformationTypes";
import { FormField, ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { PayrollCompactFormField } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";
import { TransactionSection } from "@gr8books/frontend/products/books/ui/transaction-screen/TransactionSection";
import { CompanyAddressPicker } from "./CompanyAddressPicker";

type Props = {
  tab: CompanyInformationTab;
  values: CompanyInformationValues;
  errors: CompanyInformationErrors;
  onFieldChange: (field: CompanyTextField, value: string) => void;
  onSameMailingAddressChange: (checked: boolean) => void;
  onLogoChange: (file: File | undefined) => void;
};

export function CompanyInformationFields(props: Props) {
  const { tab, values, errors, onFieldChange, onSameMailingAddressChange, onLogoChange } = props;

  if (tab === "general") {
    return (
      <div className="grid gap-5">
        <FieldSection title="Company logo" description="Used to identify this company in the mock payroll workspace.">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg border border-darknavy/10 bg-offwhite text-lg font-semibold text-darknavy/55">
              {values.logoDataUrl ? (
                <Image
                  src={values.logoDataUrl}
                  alt="Company logo preview"
                  width={80}
                  height={80}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              ) : (
                "G8"
              )}
            </div>
            <FormField
              label="Company Logo"
              htmlFor="payroll-company-logo"
              helper="PNG, JPG, or WebP · Recommended square logo · Maximum 1 MB"
              className="min-w-0 flex-1"
            >
              <div>
                <input
                  id="payroll-company-logo"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="peer sr-only"
                  onChange={(event) => onLogoChange(event.target.files?.[0])}
                />
                <label
                  htmlFor="payroll-company-logo"
                  className="flex h-11 w-full cursor-pointer items-center overflow-hidden rounded-lg border border-darknavy/12 bg-white text-sm text-darknavy shadow-sm transition hover:border-skyblue/45 peer-focus-visible:border-skyblue/60 peer-focus-visible:ring-4 peer-focus-visible:ring-skyblue/10"
                >
                  <span className="flex h-full w-11 shrink-0 items-center justify-center border-r border-darknavy/10 bg-offwhite text-darknavy/45">
                    <ImageIcon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 truncate px-3 text-darknavy/75">
                    {values.logoDataUrl ? "Change logo" : "Choose logo image"}
                  </span>
                </label>
              </div>
            </FormField>
          </div>
        </FieldSection>
        <FieldSection title="Company identity" description="Legal and payroll-facing company details.">
          <div className="grid gap-4 sm:grid-cols-2">
            {CompanyIdentityFields.map((field) => (
              <CompanyField
                key={field.key}
                field={field}
                value={values[field.key]}
                customValue={field.customKey ? values[field.customKey] : undefined}
                error={errors[field.key]}
                customError={field.customKey ? errors[field.customKey] : undefined}
                onChange={onFieldChange}
              />
            ))}
          </div>
        </FieldSection>
        <AddressAndContactFields
          values={values}
          errors={errors}
          onFieldChange={onFieldChange}
          onSameMailingAddressChange={onSameMailingAddressChange}
        />
      </div>
    );
  }

  if (tab === "government") {
    return (
      <FieldSection
        title="Government IDs"
        description="Registration numbers are maintained here once and reused by future payroll reports."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          {CompanyGovernmentFields.map((field) => (
            <CompanyField key={field.key} field={field} value={values[field.key]} error={errors[field.key]} onChange={onFieldChange} />
          ))}
        </div>
      </FieldSection>
    );
  }

  return null;
}

function AddressAndContactFields({ values, errors, onFieldChange, onSameMailingAddressChange }: Omit<Props, "tab" | "onLogoChange">) {
  const [isManualEntryOpen, setIsManualEntryOpen] = useState(false);
  const [isCountryOpen, setIsCountryOpen] = useState(false);
  const hasAddressDetails = [
    values.region,
    values.province,
    values.city,
    values.barangay,
    values.zip,
    values.street,
    values.houseLotBlock,
    values.houseUnit,
    values.subdivision,
  ].some((value) => value.trim().length > 0);
  const hasAddressErrors = ["country", "province", "city", "street", "zip", "mailingAddress"].some((field) =>
    Boolean(errors[field as keyof typeof errors]),
  );
  const showAddressDetails = hasAddressDetails || hasAddressErrors || isManualEntryOpen;

  function updateAddressField(field: CompanyTextField, value: string) {
    onFieldChange(field, value);
    const dependents: Partial<Record<CompanyTextField, CompanyTextField[]>> = {
      country: ["region", "province", "city", "barangay", "zip"],
      region: ["province", "city", "barangay", "zip"],
      province: ["city", "barangay", "zip"],
      city: ["barangay", "zip"],
    };
    dependents[field]?.forEach((dependent) => onFieldChange(dependent, ""));
  }

  function renderLocationField(field: CompanyFieldDefinition) {
    return <CompanyField key={field.key} field={field} value={values[field.key]} error={errors[field.key]} onChange={updateAddressField} />;
  }

  function applyAddressSuggestion(address: {
    country: string;
    region: string;
    province: string;
    city: string;
    barangay: string;
    zip: string;
    street: string;
    houseLotBlock: string;
    houseUnit: string;
    subdivision: string;
  }) {
    (Object.entries(address) as [CompanyTextField, string][]).forEach(([field, value]) => onFieldChange(field, value));
  }

  return (
    <div className="grid gap-5">
      <FieldSection
        title="Registered business address"
        description="Search for a location, confirm the province and barangay, then review the address details below."
      >
        <div className="grid gap-5">
          <div>
            <p className="mb-2 text-sm font-semibold text-darknavy">Search address</p>
            <CompanyAddressPicker currentAddress={values} onApply={applyAddressSuggestion} />
            <p className="mt-1 text-xs text-darknavy/55">Mock nearby locations only. You can also enter the address manually.</p>
          </div>
          {!showAddressDetails ? (
            <>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsManualEntryOpen(true);
                    if (!values.country.trim()) onFieldChange("country", "Philippines");
                  }}
                  className="text-sm font-semibold text-darknavy underline decoration-darknavy/25 underline-offset-4 transition hover:text-skyblue"
                >
                  Enter address manually
                </button>
                <button
                  type="button"
                  onClick={() => setIsCountryOpen((open) => !open)}
                  className="text-sm font-medium text-darknavy/60 transition hover:text-darknavy"
                >
                  {isCountryOpen ? "Hide country" : `Country: ${values.country || "Philippines"} · Change`}
                </button>
              </div>
              {isCountryOpen ? (
                <div className="max-w-md">{CompanyAddressFields.filter((field) => field.key === "country").map(renderLocationField)}</div>
              ) : null}
            </>
          ) : (
            <div className="grid gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-darknavy">Review address details</p>
                <button
                  type="button"
                  onClick={() => setIsCountryOpen((open) => !open)}
                  className="text-sm font-medium text-darknavy/60 transition hover:text-darknavy"
                >
                  {isCountryOpen ? "Hide country" : `Country: ${values.country || "Philippines"} · Change`}
                </button>
              </div>
              {isCountryOpen ? (
                <div className="max-w-md">{CompanyAddressFields.filter((field) => field.key === "country").map(renderLocationField)}</div>
              ) : null}
              <div className="grid gap-4 sm:grid-cols-2">
                {CompanyAddressFields.filter((field) => ["region", "province", "city", "barangay", "zip"].includes(field.key)).map(
                  renderLocationField,
                )}
              </div>
              <div>
                <h3 className="text-sm font-semibold text-darknavy">Street details</h3>
                <p className="mb-4 mt-1 text-xs text-darknavy/55">Add only the details needed to identify the business location.</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {CompanyAddressFields.filter((field) => ["houseLotBlock", "houseUnit", "street", "subdivision"].includes(field.key)).map(
                    (field) => (
                      <CompanyField
                        key={field.key}
                        field={field}
                        value={values[field.key]}
                        error={errors[field.key]}
                        onChange={onFieldChange}
                      />
                    ),
                  )}
                </div>
              </div>
              <div className="rounded-md bg-offwhite px-3 py-2.5">
                <p className="text-xs font-semibold text-darknavy/65">Address preview</p>
                <p className="mt-1 text-sm text-darknavy">
                  {getRegisteredAddressPreview(values) || "Your complete address will appear here."}
                </p>
              </div>
            </div>
          )}
        </div>
      </FieldSection>
      <FieldSection title="Mailing address" description="Use the registered address unless mail should go somewhere else.">
        <label className="flex min-h-11 items-center justify-between gap-3 rounded-lg border border-darknavy/10 bg-white px-3 py-2.5 transition hover:border-skyblue/40 hover:bg-skyblue/5">
          <span className="text-sm font-semibold text-darknavy">Same as Registered Address</span>
          <input
            type="checkbox"
            checked={values.sameMailingAddress}
            onChange={(event) => onSameMailingAddressChange(event.target.checked)}
            className="h-5 w-5 shrink-0 rounded border-darknavy/20 text-skyblue focus:ring-2 focus:ring-skyblue/20"
          />
        </label>
        {values.sameMailingAddress ? (
          <p className="mt-3 text-sm text-darknavy/55">
            Mailing address: {getRegisteredAddressPreview(values) || "Complete the registered address to preview it here."}
          </p>
        ) : null}
        {!values.sameMailingAddress ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <CompanyField
              field={{ key: "mailingAddress", label: "Mailing Address", required: true }}
              value={values.mailingAddress}
              error={errors.mailingAddress}
              onChange={onFieldChange}
            />
            <CompanyField
              field={{ key: "mailingZip", label: "Mailing ZIP Code" }}
              value={values.mailingZip}
              error={errors.mailingZip}
              onChange={onFieldChange}
            />
          </div>
        ) : null}
      </FieldSection>
      <FieldSection title="Contact information" description="Contact details for payroll and company correspondence.">
        <div className="grid gap-4 sm:grid-cols-2">
          {CompanyContactFields.map((field) => (
            <CompanyField key={field.key} field={field} value={values[field.key]} error={errors[field.key]} onChange={onFieldChange} />
          ))}
        </div>
      </FieldSection>
      <FieldSection title="Foreign address" description="Optional address details if the company also uses an overseas address.">
        <div className="grid gap-4 sm:grid-cols-2">
          {CompanyForeignAddressFields.map((field) => (
            <CompanyField key={field.key} field={field} value={values[field.key]} error={errors[field.key]} onChange={onFieldChange} />
          ))}
        </div>
      </FieldSection>
    </div>
  );
}

function FieldSection({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <TransactionSection title={title} collapsible defaultCollapsed={false}>
      <p className="mb-4 text-xs text-darknavy/60">{description}</p>
      {children}
    </TransactionSection>
  );
}

function CompanyField({
  field,
  value,
  customValue,
  error,
  customError,
  onChange,
}: {
  field: CompanyFieldDefinition;
  value: string;
  customValue?: string;
  error?: string;
  customError?: string;
  onChange: (field: CompanyTextField, value: string) => void;
}) {
  const id = `payroll-company-${field.key}`;
  return (
    <PayrollCompactFormField label={field.label} htmlFor={id} required={field.required} error={error} helper={field.helper}>
      {field.options ? (
        <>
          <select id={id} value={value} onChange={(event) => onChange(field.key, event.target.value)}>
            <option value="">Select {field.label}</option>
            {field.options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {field.allowCustom && value === "Other" ? (
            <div className="mt-2">
              <PayrollCompactFormField label={`Specify ${field.label}`} htmlFor={`${id}-other`} required error={customError}>
                <AutoGrowTextBox
                  id={`${id}-other`}
                  value={customValue ?? ""}
                  onChange={(nextValue) => onChange(field.customKey!, nextValue)}
                />
              </PayrollCompactFormField>
            </div>
          ) : null}
        </>
      ) : (
        <input id={id} type={field.type ?? "text"} value={value} onChange={(event) => onChange(field.key, event.target.value)} />
      )}
    </PayrollCompactFormField>
  );
}

function AutoGrowTextBox({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    ref.current.style.height = "auto";
    ref.current.style.height = `${ref.current.scrollHeight}px`;
  }, [value]);
  return (
    <textarea
      ref={ref}
      id={id}
      rows={1}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={`${ModuleInputDefaultClassName} min-h-11 resize-none overflow-hidden py-3`}
    />
  );
}
