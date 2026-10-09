import { cloneElement, isValidElement, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { MoneyNumberField } from "@/app/src/ui/shared/money/MoneyNumberField";
import { ModuleFieldRequiredMark } from "@/app/src/ui/shared/field-management/ModuleFieldRequiredMark";

export const TransactionFieldClassName = [
  "app-data-entry-field h-11 min-w-0 w-full rounded-lg border border-darknavy/10 bg-white px-3",
  "text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35",
  "focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15",
  "read-only:cursor-default read-only:!bg-white read-only:text-darknavy read-only:focus:border-darknavy/10 read-only:focus:outline-none read-only:focus:ring-0 disabled:bg-white disabled:text-darknavy",
].join(" ");

export const TransactionReadOnlyFieldClassName =
	"app-data-entry-field transaction-readonly-placeholder h-11 min-w-0 w-full cursor-default rounded-lg border border-darknavy/10 !bg-white px-3 text-sm font-medium text-darknavy outline-none placeholder:text-darknavy/35 focus:border-darknavy/10 focus:ring-0";

export type TransactionFieldProps = {
  children: ReactNode;
  compact?: boolean;
  controlId?: string;
  error?: string;
  isRequired?: boolean;
  label: string;
};

export function TransactionField({
  children,
  compact = false,
  controlId: providedControlId,
  error,
  isRequired = false,
  label,
}: TransactionFieldProps) {
  const generatedId = useId();
  const isLabelableChild =
    isValidElement(children) &&
    (typeof children.type !== "string" || ["button", "input", "select", "textarea"].includes(children.type));
  const controlId = providedControlId ?? (isLabelableChild ? generatedId : undefined);
  const fieldControl = controlId && isValidElement<{ id?: string }>(children)
    ? cloneElement(children, { id: children.props.id ?? controlId })
    : children;
  const labelContent = (
    <>
      {label}
      <ModuleFieldRequiredMark fallbackRequired={isRequired} label={label} />
    </>
  );

  if (compact) {
    return (
      <div className="grid min-w-0 gap-2 lg:grid-cols-[10rem_minmax(0,1fr)] lg:items-start">
        {controlId ? (
          <label htmlFor={controlId} className="text-sm font-semibold text-darknavy lg:pt-2">
            {labelContent}
          </label>
        ) : (
          <span className="text-sm font-semibold text-darknavy lg:pt-2">{labelContent}</span>
        )}
        <div className="min-w-0">
          {fieldControl}
          {error ? <span className="text-xs font-medium text-coralpink">{error}</span> : null}
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-w-0 gap-2 lg:grid-cols-[10rem_minmax(0,1fr)] lg:items-start">
      {controlId ? (
        <label htmlFor={controlId} className="text-sm font-semibold text-darknavy lg:pt-2">
          {labelContent}
        </label>
      ) : (
        <span className="text-sm font-semibold text-darknavy lg:pt-2">{labelContent}</span>
      )}
      <div className="min-w-0">
        {fieldControl}
        {error ? <span className="mt-1.5 block text-xs font-semibold text-coralpink">{error}</span> : null}
      </div>
    </div>
  );
}

export type TransactionTextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "onChange" | "readOnly" | "value"> & {
  compact?: boolean;
  error?: string;
  isMoney?: boolean;
  isReadonly?: boolean;
  isRequired?: boolean;
  label: string;
  onValueChange: (value: string) => void;
  value: string;
};

export function TransactionTextField({
  compact = false,
  error,
  isMoney = false,
  isReadonly = false,
  isRequired = false,
  label,
  onValueChange,
  placeholder,
  type = "text",
  value,
  ...inputProps
}: TransactionTextFieldProps) {
  const generatedId = useId();
  const controlId = inputProps.id ?? generatedId;
  const className = [
    TransactionFieldClassName,
    isMoney ? "text-right tabular-nums" : "",
    isReadonly ? "transaction-readonly-placeholder" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <TransactionField compact={compact} controlId={controlId} label={label} error={error} isRequired={isRequired}>
      {isMoney ? (
        <MoneyNumberField
          {...inputProps}
          id={controlId}
          value={value}
          readOnly={isReadonly}
          onValueChange={onValueChange}
          className={className}
          placeholder={placeholder}
        />
      ) : (
        <input
          {...inputProps}
          id={controlId}
          type={type}
          value={value}
          readOnly={isReadonly}
          onChange={(event) => onValueChange(event.target.value)}
          className={className}
          placeholder={placeholder}
        />
      )}
    </TransactionField>
  );
}
