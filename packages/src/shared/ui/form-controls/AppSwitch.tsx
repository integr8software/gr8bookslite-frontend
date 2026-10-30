export type AppSwitchOption<TValue extends string | boolean> = {
  label: string;
  value: TValue;
};

export type AppSwitchProps<TValue extends string | boolean> = {
  className?: string;
  compact?: boolean;
  disabled?: boolean;
  falseOption: AppSwitchOption<TValue>;
  id?: string;
  readOnly?: boolean;
  trueOption: AppSwitchOption<TValue>;
  value: TValue;
  variant?: "default" | "transactionField";
  onChange: (value: TValue) => void;
};

export function AppSwitch<TValue extends string | boolean>({
  className,
  compact = false,
  disabled = false,
  falseOption,
  id,
  onChange,
  readOnly = false,
  trueOption,
  value,
  variant = "default",
}: AppSwitchProps<TValue>) {
  const isChecked = value === trueOption.value;
  const isDisabled = disabled || readOnly;
  const isTransactionField = variant === "transactionField";

  function handleToggle() {
    if (isDisabled) {
      return;
    }

    onChange(isChecked ? falseOption.value : trueOption.value);
  }

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={isChecked}
      aria-disabled={isDisabled}
      disabled={disabled}
      onClick={handleToggle}
      className={[
        "inline-flex w-full items-center justify-between border text-left font-semibold transition",
        isTransactionField ? "h-8 min-h-8 gap-2 rounded-none px-3 text-[0.9375rem] font-medium" : compact ? "h-10 min-h-10 gap-2 rounded-lg px-3 text-[0.8125rem]" : "min-h-11 gap-3 rounded-md px-3 py-2.5 text-sm",
        isTransactionField
          ? `${isChecked ? "border-[var(--skyblue)]" : "border-[var(--input-border)]"} bg-white text-darknavy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-skyblue/25`
          : isChecked
          ? `border-[var(--input-border)] bg-white text-darknavy${readOnly ? "" : " ring-2 ring-[rgb(var(--skyblue-rgb)/0.15)]"}`
          : "border-[var(--input-border)] bg-white text-darknavy hover:border-[rgb(var(--skyblue-rgb)/0.55)] hover:bg-[rgb(var(--skyblue-rgb)/0.05)]",
        readOnly ? "app-switch-readonly shadow-none" : "",
        isDisabled ? "cursor-default" : "cursor-pointer",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <span>{isChecked ? trueOption.label : falseOption.label}</span>
      <span
        className={[
          `relative shrink-0 rounded-full border transition ${isTransactionField ? "h-5 w-9" : compact ? "h-5 w-9" : "h-6 w-11"}`,
          isChecked
            ? isTransactionField ? "border-darknavy bg-darknavy" : "border-[var(--skyblue)] bg-[var(--skyblue)]"
            : "border-darknavy/15 bg-darknavy/10",
        ]
          .filter(Boolean)
          .join(" ")}
        aria-hidden="true"
      >
        <span
          className={[
            `absolute top-1/2 -translate-y-1/2 rounded-full bg-white shadow-sm transition ${isTransactionField ? "h-3.5 w-3.5" : compact ? "h-3.5 w-3.5" : "h-4 w-4"}`,
            isChecked ? (isTransactionField ? "left-[1.125rem]" : compact ? "left-[1.125rem]" : "left-6") : isTransactionField ? "left-0.5" : "left-1",
          ]
            .filter(Boolean)
            .join(" ")}
        />
      </span>
    </button>
  );
}
