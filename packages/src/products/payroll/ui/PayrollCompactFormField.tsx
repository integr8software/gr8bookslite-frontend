import { cloneElement, isValidElement, type ReactElement } from "react";
import { FormField, type FormFieldProps } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

const compactControlClassName =
  "!h-8 !min-h-8 !rounded-none !border-slate-500 !bg-white !px-3 !py-1 !text-[0.9375rem] focus:!border-skyblue/45 focus:!ring-4 focus:!ring-skyblue/15";

export function PayrollCompactFormField({ children, className, labelClassName, ...props }: FormFieldProps) {
  const control = isValidElement<{ className?: string }>(children) &&
    (children.type === "input" || children.type === "select")
    ? cloneElement(children as ReactElement<{ className?: string }>, {
        className: joinClasses(compactControlClassName, children.props.className),
      })
    : children;

  return (
    <FormField
      {...props}
      className={joinClasses(
        "grid min-w-0 gap-2 xl:grid-cols-[10rem_minmax(0,1fr)] xl:items-start [&>label]:mb-0 [&>label]:pt-1 [&>span]:xl:col-start-2",
        className,
      )}
      labelClassName={joinClasses("!text-[0.9375rem]", labelClassName)}
    >
      {control}
    </FormField>
  );
}
