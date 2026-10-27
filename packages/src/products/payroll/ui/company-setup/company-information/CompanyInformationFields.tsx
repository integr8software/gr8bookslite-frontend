import Image from "next/image";
import { ImageIcon } from "lucide-react";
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
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { PayrollCompactFormField } from "@gr8books/frontend/products/payroll/ui/PayrollCompactFormField";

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
          <div className="grid gap-2.5 sm:grid-cols-2">
            {CompanyIdentityFields.map((field) => (
              <CompanyField key={field.key} field={field} value={values[field.key]} error={errors[field.key]} onChange={onFieldChange} />
            ))}
          </div>
        </FieldSection>
      </div>
    );
  }

  if (tab === "government") {
    return (
      <FieldSection
        title="Government IDs"
        description="Registration numbers are maintained here once and reused by future payroll reports."
      >
        <div className="grid gap-2.5 sm:grid-cols-2">
          {CompanyGovernmentFields.map((field) => (
            <CompanyField key={field.key} field={field} value={values[field.key]} error={errors[field.key]} onChange={onFieldChange} />
          ))}
        </div>
      </FieldSection>
    );
  }

  return (
    <div className="grid gap-5">
      <FieldSection title="Registered business address" description="The complete address preview updates as you type.">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {CompanyAddressFields.map((field) => (
            <CompanyField key={field.key} field={field} value={values[field.key]} error={errors[field.key]} onChange={onFieldChange} />
          ))}
        </div>
        <p className="mt-4 rounded-md bg-offwhite px-3 py-2 text-sm text-darknavy/65">
          {getRegisteredAddressPreview(values) || "Complete address will appear here."}
        </p>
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
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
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
        <div className="grid gap-2.5 sm:grid-cols-2">
          {CompanyContactFields.map((field) => (
            <CompanyField key={field.key} field={field} value={values[field.key]} error={errors[field.key]} onChange={onFieldChange} />
          ))}
        </div>
      </FieldSection>
      <FieldSection title="Foreign address" description="Optional address details if the company also uses an overseas address.">
        <div className="grid gap-2.5 sm:grid-cols-2">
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
    <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-base font-semibold text-darknavy">{title}</h2>
      <p className="mb-5 mt-1 text-sm text-darknavy/60">{description}</p>
      {children}
    </section>
  );
}

function CompanyField({
  field,
  value,
  error,
  onChange,
}: {
  field: CompanyFieldDefinition;
  value: string;
  error?: string;
  onChange: (field: CompanyTextField, value: string) => void;
}) {
  const id = `payroll-company-${field.key}`;
  return (
    <PayrollCompactFormField label={field.label} htmlFor={id} required={field.required} error={error} helper={field.helper}>
      {field.options ? (
        <select id={id} value={value} onChange={(event) => onChange(field.key, event.target.value)}>
          <option value="">Select {field.label}</option>
          {field.options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
      ) : (
        <input id={id} type={field.type ?? "text"} value={value} onChange={(event) => onChange(field.key, event.target.value)} />
      )}
    </PayrollCompactFormField>
  );
}
