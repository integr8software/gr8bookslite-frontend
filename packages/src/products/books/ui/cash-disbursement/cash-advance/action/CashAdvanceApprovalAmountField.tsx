import { useId } from "react";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { moduleDataEntryMoneyClassName } from "@gr8books/frontend/products/books/ui/editable-entry-tables/ModuleDataEntryMoneyCell";

export function CashAdvanceApprovalAmountField({
  value,
  employeeName,
  error,
  disabled,
  readOnly,
  variant = "form",
  onChange,
}: {
  value: string;
  employeeName: string;
  error?: string;
  disabled?: boolean;
  readOnly?: boolean;
  variant?: "form" | "cell";
  onChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="text-left">
      <label htmlFor={id} className="sr-only">Approved Amount for {employeeName}</label>
      <MoneyNumberField
        id={id}
        value={value}
        onValueChange={(amount) => onChange(amount.replaceAll(",", ""))}
        disabled={disabled}
        readOnly={readOnly}
        title={error}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-help` : undefined}
        className={variant === "cell"
          ? `${moduleDataEntryMoneyClassName} ${error ? "bg-coralpink/10 text-coralpink ring-2 ring-inset ring-coralpink/50" : ""}`
          : `w-full min-w-28 rounded-md border bg-white px-2 py-1 text-right text-sm outline-none ${error ? "border-coralpink text-coralpink ring-2 ring-inset ring-coralpink/50" : "border-darknavy/15 text-darknavy focus:border-skyblue focus:ring-2 focus:ring-skyblue/15"}`}
      />
      {error ? <span id={`${id}-help`} className="sr-only">{error}</span> : null}
    </div>
  );
}
