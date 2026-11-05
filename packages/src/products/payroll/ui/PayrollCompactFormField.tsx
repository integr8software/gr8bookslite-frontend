import { cloneElement, isValidElement, useId, type MouseEventHandler, type ReactElement, type ReactNode } from "react";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

export const PayrollFieldClassName =
  "app-data-entry-field h-11 min-w-0 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm font-medium text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/45 focus:bg-white focus:ring-4 focus:ring-skyblue/15 disabled:cursor-not-allowed disabled:bg-darknavy/[0.03] disabled:text-darknavy/70";

export const PayrollReadOnlyFieldClassName = `${PayrollFieldClassName} !bg-darknavy/5 text-darknavy/60`;

export type PayrollCompactFormFieldProps = {
  children: ReactNode;
  className?: string;
  error?: string | null;
  helper?: string | null;
  htmlFor?: string;
  id?: string;
  label?: ReactNode;
  labelClassName?: string;
  labelWidthClassName?: string;
  layout?: "horizontal" | "vertical";
  onMouseDown?: MouseEventHandler<HTMLDivElement>;
  required?: boolean;
  warning?: string | null;
};

export function PayrollCompactFormField({
  children,
  className = "",
  error,
  helper,
  htmlFor,
  id,
  label,
  labelClassName = "",
  labelWidthClassName = "sm:grid-cols-[10rem_minmax(0,1fr)]",
  layout = "horizontal",
  onMouseDown,
  required = false,
  warning,
}: PayrollCompactFormFieldProps) {
  const generatedId = useId();
  const fieldId = htmlFor ?? id ?? (isValidElement<{ id?: string }>(children) ? (children.props.id ?? generatedId) : generatedId);

  let content = children;
  if (isValidElement<{ className?: string; id?: string }>(children)) {
    if (typeof children.type === "string" && ["input", "select", "textarea"].includes(children.type)) {
      content = cloneElement(children as ReactElement<{ className?: string; id?: string }>, {
        className: joinClasses(PayrollFieldClassName, children.props.className),
        id: children.props.id ?? fieldId,
      });
    }
  }

  const labelContent = (
    <>
      {label}
      {typeof label === "string" ? (
        <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired={required} label={label} leadingSpace />
      ) : required ? (
        <span className="ml-1 text-coralpink">*</span>
      ) : null}
    </>
  );

  if (layout === "vertical") {
    return (
      <div className={joinClasses("min-w-0", className)} onMouseDown={onMouseDown}>
        {label ? (
          <label htmlFor={fieldId} className={joinClasses("mb-1.5 block text-sm font-semibold text-darknavy", labelClassName)}>
            {labelContent}
          </label>
        ) : null}
        {content}
        {error ? <span className="mt-1 block text-xs font-semibold text-coralpink">{error}</span> : null}
        {warning ? <span className="mt-1 block text-xs font-semibold text-amber-600">{warning}</span> : null}
        {helper ? <span className="mt-1 block text-xs text-darknavy/55">{helper}</span> : null}
      </div>
    );
  }

  const isMultiline = isValidElement(children) && typeof children.type === "string" && children.type === "textarea";

  return (
    <div
      className={joinClasses("grid min-w-0 gap-2", labelWidthClassName, isMultiline ? "sm:items-start" : "sm:items-center", className)}
      onMouseDown={onMouseDown}
    >
      {label ? (
        <label
          htmlFor={fieldId}
          className={joinClasses("text-sm font-semibold text-darknavy", isMultiline ? "sm:pt-2" : "", labelClassName)}
        >
          {labelContent}
        </label>
      ) : (
        <span />
      )}
      <div className="min-w-0">
        {content}
        {error ? <span className="mt-1 block text-xs font-semibold text-coralpink">{error}</span> : null}
        {warning ? <span className="mt-1 block text-xs font-semibold text-amber-600">{warning}</span> : null}
        {helper ? <span className="mt-1 block text-xs text-darknavy/55">{helper}</span> : null}
      </div>
    </div>
  );
}
