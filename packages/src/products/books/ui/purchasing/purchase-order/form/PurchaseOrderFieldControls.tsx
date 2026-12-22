import { useRef, type ReactNode } from "react";
import { CalendarDays } from "lucide-react";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import { AppAdvancedDropdown } from "@gr8books/frontend/shared/ui/form-controls/advanced-dropdown/AppAdvancedDropdown";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import { formatPurchaseOrderDisplayDate } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";

export const PurchaseOrderFieldClassName =
  "app-data-entry-field h-11 min-w-0 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 read-only:bg-white read-only:text-darknavy disabled:bg-white disabled:text-darknavy";

export function FieldShell({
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

export function TextField({
  className,
  id,
  isRequired = false,
  label,
  onChange,
  readOnly,
  value,
}: {
  className?: string;
  id: string;
  isRequired?: boolean;
  label: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  value: string;
}) {
  return (
    <FieldShell controlId={id} label={label} isRequired={isRequired}>
      <input
        id={id}
        value={value ?? ""}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
        className={`${PurchaseOrderFieldClassName} ${className ?? ""}`}
      />
    </FieldShell>
  );
}

export function DateField({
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
  const dateInputRef = useRef<HTMLInputElement>(null);

  return (
    <FieldShell controlId={id} label={label} isRequired={isRequired}>
      <div className="relative min-w-0">
        <input
          id={id}
          type="text"
          value={formatPurchaseOrderDisplayDate(value)}
          readOnly
          aria-label={label}
          className={`${PurchaseOrderFieldClassName} ${readOnly ? "" : "pr-10"}`}
        />
        {!readOnly && (
          <>
            <input
              ref={dateInputRef}
              type="date"
              value={value ?? ""}
              onChange={(event) => onChange(event.target.value)}
              aria-label={`Choose ${label.toLowerCase()}`}
              className="pointer-events-none absolute right-3 top-1/2 h-px w-px -translate-y-1/2 opacity-0"
              tabIndex={-1}
            />
            <button
              type="button"
              aria-label={`Choose ${label.toLowerCase()}`}
              onClick={() => {
                const input = dateInputRef.current;
                if (!input) return;
                if (typeof input.showPicker === "function") input.showPicker();
                else {
                  input.focus();
                  input.click();
                }
              }}
              className="absolute inset-y-0 right-2 inline-flex items-center text-darknavy/55 hover:text-darknavy"
            >
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </FieldShell>
  );
}

export function SelectField({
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
  options: readonly string[] | AppAdvancedDropdownOption[];
  readOnly: boolean;
  value: string;
}) {
  const normalizedOptions: AppAdvancedDropdownOption[] =
    options.length > 0 && typeof options[0] === "string"
      ? (options as readonly string[]).map((option) => ({ name: option, value: option }))
      : (options as AppAdvancedDropdownOption[]);

  return (
    <FieldShell controlId={id} label={label} isRequired={isRequired}>
      <AppAdvancedDropdown
        id={id}
        value={value ?? ""}
        readOnly={readOnly}
        options={normalizedOptions}
        placeholder="--Select Option--"
        onChange={(nextValue) => onChange(String(nextValue))}
      />
    </FieldShell>
  );
}

export function AmountField({
  id,
  label,
  onChange,
  readOnly,
  value,
}: {
  id: string;
  label: string;
  onChange?: (value: number) => void;
  readOnly: boolean;
  value: number | string;
}) {
  return (
    <FieldShell controlId={id} label={label}>
      <input
        id={id}
        type="number"
        value={value ?? ""}
        readOnly={readOnly || !onChange}
        onChange={(event) => onChange?.(Number(event.target.value))}
        className={`${PurchaseOrderFieldClassName} text-right tabular-nums`}
      />
    </FieldShell>
  );
}

export function CheckboxField({
  id,
  label,
  onChange,
  readOnly,
  checked,
}: {
  id: string;
  label: string;
  onChange: (value: boolean) => void;
  readOnly: boolean;
  checked: boolean;
}) {
  return (
    <FieldShell controlId={id} label={label}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={readOnly}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-3 h-4 w-4 rounded border-darknavy/20 text-skyblue focus:ring-skyblue/25"
      />
    </FieldShell>
  );
}

export function AttachedTextField({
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
    <FieldShell controlId={id} label={label} isRequired={isRequired}>
      <div className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-0">
        <input
          id={id}
          value={value ?? ""}
          readOnly={readOnly}
          onChange={(event) => onChange(event.target.value)}
          className={`${PurchaseOrderFieldClassName} sm:rounded-r-none`}
        />
        <button
          type="button"
          disabled={readOnly}
          onClick={onAdd}
          className="inline-flex h-10 w-20 shrink-0 items-center justify-center rounded-lg border border-darknavy/10 border-l-darknavy/20 bg-skyblue/8 px-3 text-sm font-semibold text-skyblue transition hover:border-skyblue/25 hover:bg-skyblue/12 disabled:cursor-not-allowed disabled:opacity-45 sm:rounded-l-none"
        >
          Add
        </button>
      </div>
    </FieldShell>
  );
}
