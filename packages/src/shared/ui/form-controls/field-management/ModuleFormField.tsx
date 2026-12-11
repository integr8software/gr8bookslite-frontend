"use client";

import {
  cloneElement,
  isValidElement,
  useId,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
} from "react";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import { CircleHelp } from "lucide-react";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { joinClasses } from "@gr8books/frontend/shared/utils/string.util";

const ModuleFieldBaseClassName =
  "h-11 w-full rounded-lg border border-darknavy/10 bg-white px-3 text-sm text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/60 focus:ring-4 focus:ring-skyblue/10 disabled:cursor-not-allowed disabled:bg-darknavy/[0.03] disabled:text-darknavy/70 disabled:placeholder:text-darknavy/32 read-only:cursor-default";

export const ModuleInputDefaultClassName = `app-data-entry-field ${ModuleFieldBaseClassName}`;

export const ModuleSelectDefaultClassName = `app-select-control ${ModuleFieldBaseClassName}`;

export type ModuleFormFieldProps = {
  children: ReactNode;
  className?: string;
  error?: string | null;
  helper?: string | null;
  htmlFor?: string;
  id?: string;
  label?: ReactNode;
  labelHelp?: ReactNode;
  labelClassName?: string;
  onMouseDown?: MouseEventHandler<HTMLDivElement>;
  required?: boolean;
  warning?: string | null;
};

export type ModuleReadonlyFieldProps = {
  children: ReactNode;
  className?: string;
  label: ReactNode;
  labelClassName?: string;
};

export function ModuleFormField({
  children,
  className,
  error,
  helper,
  htmlFor,
  id,
  label,
  labelHelp,
  labelClassName,
  onMouseDown,
  required,
  warning,
}: ModuleFormFieldProps) {
  const generatedId = useId();
  const fieldId = htmlFor ?? id ?? (isValidElement<{ id?: string }>(children) ? (children.props.id ?? generatedId) : generatedId);

  let content = children;
  if (isValidElement<{ className?: string; id?: string }>(children)) {
    if (children.type === "input") {
      content = cloneElement(children as ReactElement<{ className?: string; id?: string }>, {
        className: joinClasses(ModuleInputDefaultClassName, children.props.className),
        id: children.props.id ?? fieldId,
      });
    } else if (children.type === "select") {
      content = cloneElement(children as ReactElement<{ className?: string; id?: string }>, {
        className: joinClasses(ModuleSelectDefaultClassName, children.props.className),
        id: children.props.id ?? fieldId,
      });
    }
  }

  const fieldLabel = label ? (
    <label
      htmlFor={fieldId}
      className={joinClasses(labelHelp ? "block text-sm font-semibold text-darknavy" : "mb-2 block text-sm font-semibold text-darknavy", labelClassName)}
    >
      {label}
      {typeof label === "string" ? (
        <ModuleFieldRequiredMark className="text-coralpink" fallbackRequired={required} label={label} leadingSpace />
      ) : required ? (
        <span className="ml-1 text-coralpink">*</span>
      ) : null}
    </label>
  ) : null;

  return (
    <div className={className} onMouseDown={onMouseDown}>
      {label && labelHelp ? (
        <div className="mb-2 flex items-center gap-1">
          {fieldLabel}
          <ModuleTooltip title={label} description={labelHelp} align="start">
            <button
              type="button"
              aria-label={typeof label === "string" ? `About ${label}` : "About this field"}
              className="inline-flex items-center text-darknavy/45 hover:text-darknavy focus-visible:text-darknavy focus-visible:outline-none"
            >
              <CircleHelp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </ModuleTooltip>
        </div>
      ) : fieldLabel}
      {content}
      {error ? (
        <span className="mt-1 block text-xs font-medium text-coralpink">{error}</span>
      ) : warning ? (
        <span className="mt-1 block text-xs font-medium text-amber-600">{warning}</span>
      ) : helper ? (
        <span className="mt-1 block text-xs font-medium text-darknavy/55">{helper}</span>
      ) : null}
    </div>
  );
}

export const FormField = ModuleFormField;
export type FormFieldProps = ModuleFormFieldProps;
export const ReadonlyField = ModuleReadonlyField;
export type ReadonlyFieldProps = ModuleReadonlyFieldProps;

export function ModuleReadonlyField({ children, className, label, labelClassName }: ModuleReadonlyFieldProps) {
  return (
    <ModuleFormField className={className} label={label} labelClassName={labelClassName}>
      <div className="min-h-11 rounded-md border border-darknavy/10 bg-darknavy/[0.03] px-3 py-2.5 text-sm font-medium text-darknavy">
        {children}
      </div>
    </ModuleFormField>
  );
}

