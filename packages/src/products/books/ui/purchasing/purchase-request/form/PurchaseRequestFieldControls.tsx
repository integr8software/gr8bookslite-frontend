import type { ReactNode } from "react";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import { TransactionDateInput } from "@gr8books/frontend/products/books/ui/transactions/forms/TransactionFormFields";

export const PurchaseRequestFieldClassName =
  "h-8 w-full min-w-0 rounded-none border border-darknavy/10 bg-white px-3 text-sm text-darknavy outline-none transition focus:border-skyblue/45 focus:ring-4 focus:ring-skyblue/15 disabled:bg-offwhite/65 disabled:text-darknavy/65";

export const PurchaseRequestDropdownClassName =
  "w-full min-w-0 [&_.app-advanced-dropdown-control]:h-8 [&_.app-advanced-dropdown-control]:rounded-none";

export const PurchaseRequestTextareaClassName =
  "min-h-20 w-full min-w-0 rounded-none border border-darknavy/10 bg-white px-3 py-2.5 text-sm text-darknavy outline-none transition focus:border-skyblue/45 focus:ring-4 focus:ring-skyblue/15 disabled:bg-offwhite/65 disabled:text-darknavy/65";

export function PurchaseRequestFormField({
  children,
  className,
  error,
  label,
  required,
}: {
  children: ReactNode;
  className?: string;
  error?: string;
  label: string;
  required?: boolean;
}) {
  return (
    <label className={className}>
      <span className="mb-2 block text-sm font-medium text-darknavy">
        {label}
        <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired={required} label={label} leadingSpace />
      </span>
      {children}
      {error ? <span className="mt-2 block text-xs font-semibold text-coralpink">{error}</span> : null}
    </label>
  );
}

export function PurchaseRequestFieldShell({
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
    <div className="grid min-w-0 gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start">
      <label htmlFor={controlId} className="pt-2 text-sm font-semibold text-darknavy">
        {label}
        <ModuleFieldRequiredMark fallbackRequired={isRequired} label={label} />
      </label>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function PurchaseRequestTextField({
  id,
  isRequired = false,
  label,
  maxLength,
  onChange,
  readOnly,
  value,
}: {
  id: string;
  isRequired?: boolean;
  label: string;
  maxLength?: number;
  onChange: (value: string) => void;
  readOnly: boolean;
  value: string;
}) {
  return (
    <PurchaseRequestFieldShell controlId={id} label={label} isRequired={isRequired}>
      <input
        id={id}
        value={value ?? ""}
        maxLength={maxLength}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
        className={PurchaseRequestFieldClassName}
      />
    </PurchaseRequestFieldShell>
  );
}

export function PurchaseRequestDateField({
  id,
  isRequired = false,
  label,
  onChange,
  readOnly,
  value,
}: {
  id: string;
  isRequired?: boolean;
  label: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  value: string;
}) {
  return (
    <PurchaseRequestFieldShell controlId={id} label={label} isRequired={isRequired}>
      <TransactionDateInput
        id={id}
        label={label}
        value={value}
        readOnly={readOnly}
        onChange={onChange}
        className={PurchaseRequestFieldClassName}
      />
    </PurchaseRequestFieldShell>
  );
}

export function PurchaseRequestSelectField({
  id,
  isRequired = false,
  label,
  onChange,
  options,
  readOnly,
  value,
}: {
  id: string;
  isRequired?: boolean;
  label: string;
  onChange: (value: string) => void;
  options: readonly string[];
  readOnly: boolean;
  value: string;
}) {
  return (
    <PurchaseRequestFieldShell controlId={id} label={label} isRequired={isRequired}>
      <AppAdvancedDropdown
        id={id}
        className={PurchaseRequestDropdownClassName}
        value={value ?? ""}
        readOnly={readOnly}
        options={options.map((option) => ({ name: option, value: option }))}
        placeholder="--Select Option--"
        onChange={(nextValue) => onChange(String(nextValue))}
      />
    </PurchaseRequestFieldShell>
  );
}

export function PurchaseRequestAttachedTextField({
  id,
  isRequired = false,
  label,
  onAdd,
  onChange,
  readOnly,
  value,
}: {
  id: string;
  isRequired?: boolean;
  label: string;
  onAdd: () => void;
  onChange: (value: string) => void;
  readOnly: boolean;
  value: string;
}) {
  return (
    <PurchaseRequestFieldShell controlId={id} label={label} isRequired={isRequired}>
      <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-0">
        <input
          id={id}
          value={value ?? ""}
          readOnly={readOnly}
          onChange={(event) => onChange(event.target.value)}
          className={`${PurchaseRequestFieldClassName} sm:rounded-r-none`}
        />
        <button
          type="button"
          disabled={readOnly}
          onClick={onAdd}
          className="inline-flex h-8 w-20 shrink-0 items-center justify-center rounded-none border border-darknavy/10 border-l-darknavy/20 bg-skyblue/8 px-3 text-sm font-semibold text-skyblue transition hover:border-skyblue/25 hover:bg-skyblue/12 disabled:cursor-not-allowed disabled:opacity-45 sm:rounded-l-none"
        >
          Add
        </button>
      </div>
    </PurchaseRequestFieldShell>
  );
}
