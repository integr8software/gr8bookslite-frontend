"use client";
import { PartiesFieldControlSelector } from "@gr8books/frontend/products/books/constants/parties/PartiesConstants";
import type { PartyInformationFieldProps } from "@gr8books/frontend/products/books/types/parties/PartyInformationTabsTypes";
import { FormField } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";
import { type MouseEvent as ReactMouseEvent } from "react";

export function Field({
  children,
  error,
  label,
  required,
}: PartyInformationFieldProps) {
  function handleFieldMouseDown(event: ReactMouseEvent<HTMLDivElement>) {
    const target = event.target;

    if (
      !(target instanceof Element) ||
      target.closest(PartiesFieldControlSelector)
    ) {
      return;
    }

    const control = event.currentTarget.querySelector<HTMLElement>(
      PartiesFieldControlSelector,
    );

    if (
      !control ||
      control.matches(":disabled") ||
      control.getAttribute("aria-disabled") === "true"
    ) {
      return;
    }

    event.preventDefault();
    control.focus();

    if (control.getAttribute("role") === "combobox") {
      control.click();
    }
  }

  return (
    <FormField
      error={error}
      label={label}
      onMouseDown={handleFieldMouseDown}
      required={required}
    >
      {children}
    </FormField>
  );
}
