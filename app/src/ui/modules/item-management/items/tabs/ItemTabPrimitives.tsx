import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import type { ItemFormValues } from "@/app/src/types/modules/item-management/items/ItemManagementTypes";
import { ModuleFieldRequiredMark } from "@/app/src/ui/shared/field-management/ModuleFieldRequiredMark";

export const itemFieldClassName =
  "min-h-11 w-full rounded-md border border-darknavy/15 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue focus:ring-2 focus:ring-skyblue/20 disabled:cursor-default disabled:bg-offwhite/65 disabled:text-darknavy read-only:bg-offwhite/65";
export const activeStatusOption = { label: "Active", value: "Active" } as const;
export const inactiveStatusOption = { label: "Inactive", value: "Inactive" } as const;

export function ItemTabPanel({ children, title }: { children: ReactNode; title: string }) {
  return (
    <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
      <h2 className="text-base font-semibold text-darknavy">{title}</h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">{children}</div>
    </section>
  );
}

export function ItemTabField({
  children,
  error,
  label,
  required,
  wide,
}: {
  children: ReactNode;
  error?: string;
  label: string;
  required?: boolean;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "lg:col-span-2" : undefined}>
      <span className="mb-2 block text-sm font-semibold text-darknavy">
        {label}
        <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired={required} label={label} leadingSpace />
      </span>
      {children}
      {error ? <span className="mt-1 block text-xs font-medium text-coralpink">{error}</span> : null}
    </div>
  );
}

export function ItemDecimalInput({
  name,
  readOnly,
  value,
  onValueChange,
}: {
  name: keyof ItemFormValues;
  readOnly: boolean;
  value: number;
  onValueChange: (value: number) => void;
}) {
  const [draftValue, setDraftValue] = useState(String(value));
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Keep the editable draft synchronized with the parent numeric value.
    setDraftValue(String(value));
  }, [value]);
  function handleChange(next: string) {
    if (/[eE+-]/.test(next)) return;
    setDraftValue(next);
    const numeric = Number(next);
    if (next.trim() && Number.isFinite(numeric) && numeric >= 0) onValueChange(numeric);
  }
  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (["e", "E", "+", "-"].includes(event.key)) event.preventDefault();
  }
  return (
    <input
      name={name}
      type="number"
      min={0}
      step="any"
      inputMode="decimal"
      value={draftValue}
      onBlur={() => {
        if (!draftValue.trim()) {
          setDraftValue("0");
          onValueChange(0);
        }
      }}
      onChange={(event) => handleChange(event.target.value)}
      onKeyDown={handleKeyDown}
      readOnly={readOnly}
      className={itemFieldClassName}
    />
  );
}
