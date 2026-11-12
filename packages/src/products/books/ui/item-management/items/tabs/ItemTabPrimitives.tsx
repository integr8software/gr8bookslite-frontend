import { ModuleInputDefaultClassName } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { useEffect, useState, type KeyboardEvent, type ReactNode } from "react";
import type { ItemFormValues } from "@gr8books/frontend/products/books/types/item-management/items/ItemManagementTypes";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";

export const itemFieldClassName = ModuleInputDefaultClassName;
export const activeStatusOption = { label: "Active", value: "Active" } as const;
export const inactiveStatusOption = { label: "Inactive", value: "Inactive" } as const;

export function ItemTabPanel({ children, contentClassName, hideTitle = false, title, titleAction }: { children: ReactNode; contentClassName?: string; hideTitle?: boolean; title: string; titleAction?: ReactNode }) {
  return (
    <section className="rounded-lg border border-darknavy/10 bg-white p-4 shadow-sm sm:p-5">
      {hideTitle ? null : <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-darknavy">{title}</h2>
        {titleAction}
      </div>}
      <div className={contentClassName ?? (hideTitle ? "grid gap-4 lg:grid-cols-2" : "mt-4 grid gap-4 lg:grid-cols-2")}>{children}</div>
    </section>
  );
}

export function ItemTabField({
  children,
  error,
  label,
  required,
  wide,
  className,
}: {
  children: ReactNode;
  error?: string;
  label: string;
  required?: boolean;
  wide?: boolean;
  className?: string;
}) {
  return (
    <div className={[wide ? "item-tab-field-wide lg:col-span-2" : "", className ?? ""].filter(Boolean).join(" ") || undefined}>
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
      min={name === "wholesaleQuantity" ? 1 : 0}
      max={name === "discount" ? 100 : undefined}
      step={name === "wholesaleQuantity" ? 1 : "any"}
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
