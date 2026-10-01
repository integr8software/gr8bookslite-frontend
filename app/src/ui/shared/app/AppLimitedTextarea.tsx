"use client";

import type { TextareaHTMLAttributes } from "react";
import { joinClasses } from "@/app/src/ui/shared/main-layout/utils";

export const AppLimitedTextareaMaxLength = 500;
export const AppLimitedTextareaDefaultPlaceholder = "Enter a description or notes if needed...";
export const AppLimitedTextareaDefaultClassName =
  "block min-h-24 w-full rounded-lg border border-darknavy/10 bg-white px-3 py-3 text-sm text-darknavy outline-none transition placeholder:text-darknavy/35 focus:border-skyblue/60 focus:ring-4 focus:ring-skyblue/10 disabled:cursor-not-allowed disabled:bg-darknavy/[0.03] disabled:text-[var(--input-text)] disabled:placeholder:text-darknavy/32 read-only:bg-[var(--input-surface-focus)] read-only:text-[var(--input-text)]";

type AppLimitedTextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "maxLength" | "value"
> & {
  counterClassName?: string;
  counterMode?: "remaining" | "used" | "compact";
  counterPosition?: "inside" | "below";
  maxLength?: number;
  showCounter?: boolean;
  value?: string | number | null;
};

export function AppLimitedTextarea({
  counterClassName,
  counterMode = "compact",
  counterPosition = "inside",
  maxLength = AppLimitedTextareaMaxLength,
  placeholder,
  showCounter = true,
  value,
  ...textareaProps
}: AppLimitedTextareaProps) {
  const isReadOnly = textareaProps.readOnly;
  const resolvedPlaceholder =
    placeholder !== undefined
      ? placeholder
      : isReadOnly
        ? "No description"
        : AppLimitedTextareaDefaultPlaceholder;
  const textareaValue = value == null ? "" : String(value);
  const remainingCharacters = Math.max(0, maxLength - textareaValue.length);
  const counterText =
    counterMode === "remaining"
      ? `Characters remaining: ${remainingCharacters}`
      : `${textareaValue.length}/${maxLength}${counterMode === "used" ? " characters" : ""}`;
  const resolvedCounterClassName =
    counterClassName ??
    (counterPosition === "inside"
      ? "pointer-events-none absolute bottom-1 right-3 text-[10px] leading-none text-darknavy/45"
      : "mt-1 block text-xs text-darknavy/45");

  return (
    <div className="relative min-w-0 w-full">
      <textarea
        {...textareaProps}
        placeholder={resolvedPlaceholder}
        value={textareaValue}
        maxLength={maxLength}
        className={joinClasses(
          AppLimitedTextareaDefaultClassName,
          counterPosition === "inside" && showCounter && "!pb-5",
          textareaProps.className,
        )}
      />
      {showCounter ? <span className={resolvedCounterClassName}>{counterText}</span> : null}
    </div>
  );
}
