import { cloneElement, isValidElement, useId, useRef, type InputHTMLAttributes, type ReactNode } from "react";
import { CalendarClock, CalendarDays, CircleHelp } from "lucide-react";
import { ModuleTooltip } from "@gr8books/frontend/shared/ui/modules/feedback/ModuleTooltip";
import { MoneyNumberField } from "@gr8books/frontend/shared/ui/form-controls/money/MoneyNumberField";
import { ModuleFieldRequiredMark } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFieldRequiredMark";
import {
  formatTransactionDisplayDate,
  formatTransactionDisplayDateTime,
  fromManilaDateTimeInputValue,
  toManilaDateTimeInputValue,
} from "@gr8books/frontend/shared/utils/date.util";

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
  className?: string;
  compact?: boolean;
  controlId?: string;
  error?: string;
  isRequired?: boolean;
  label: string;
  /** Help shown from a (?) icon right after the label text. */
  labelHelp?: ReactNode;
};

export function TransactionField({
  children,
  className = "",
  compact = false,
  controlId: providedControlId,
  error,
  isRequired = false,
  label,
  labelHelp,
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
  const labelClassName = "text-sm font-semibold text-darknavy lg:pt-2";
  const labelNode = labelHelp ? (
    // The help icon sits beside the label, not inside it, so clicking it never activates the control.
    // nowrap keeps the icon on the label's line in narrow label columns.
    <span className={`block whitespace-nowrap ${labelClassName}`}>
      {controlId ? <label htmlFor={controlId}>{labelContent}</label> : labelContent}
      <ModuleTooltip title={label} description={labelHelp} align="start" className="ml-1 inline-flex align-[-0.125rem]">
        <button
          type="button"
          aria-label={`About ${label}`}
          className="inline-flex items-center text-darknavy/45 hover:text-darknavy focus-visible:text-darknavy focus-visible:outline-none"
        >
          <CircleHelp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </ModuleTooltip>
    </span>
  ) : controlId ? (
    <label htmlFor={controlId} className={labelClassName}>
      {labelContent}
    </label>
  ) : (
    <span className={labelClassName}>{labelContent}</span>
  );

  if (compact) {
    return (
      <div
        data-transaction-field=""
        className={`transaction-compact-fields transaction-square-compact-fields grid min-w-0 gap-2 lg:grid-cols-[10rem_minmax(0,1fr)] lg:items-start ${className}`}
      >
        {labelNode}
        <div className="min-w-0">
          {fieldControl}
          {error ? <span className="text-xs font-medium text-coralpink">{error}</span> : null}
        </div>
      </div>
    );
  }

  return (
    <div className={`grid min-w-0 gap-2 lg:grid-cols-[10rem_minmax(0,1fr)] lg:items-start ${className}`}>
      {labelNode}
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

export function TransactionDateInput({
	className,
	disabled = false,
	id,
	label,
	max,
	min,
	name,
	onChange,
	readOnly = false,
	value,
}: {
	className: string;
	disabled?: boolean;
	id: string;
	label: string;
	max?: string;
	min?: string;
	name?: string;
	onChange: (value: string) => void;
	readOnly?: boolean;
	value: string;
}) {
	const dateInputRef = useRef<HTMLInputElement>(null);
	const isEditable = !disabled && !readOnly;

	return (
		<div className="relative min-w-0">
			<input
				id={id}
				type="text"
				value={formatTransactionDisplayDate(value)}
				readOnly
				disabled={disabled}
				aria-label={label}
				className={`${className}${isEditable ? " pr-10" : ""}`}
			/>
			{isEditable ? (
				<>
					<input
						ref={dateInputRef}
						name={name}
						type="date"
						min={min}
						max={max}
						value={value?.slice(0, 10) ?? ""}
						onChange={(event) => onChange(event.target.value)}
						aria-label={`Choose ${label.toLowerCase()}`}
						className="pointer-events-none absolute right-3 top-1/2 h-px w-px -translate-y-1/2 opacity-0"
						tabIndex={-1}
					/>
					<button
						type="button"
						aria-label={`Choose ${label.toLowerCase()}`}
						onClick={() => {
							const input = dateInputRef.current;
							if (!input) return;
							if (typeof input.showPicker === "function") input.showPicker();
							else {
								input.focus();
								input.click();
							}
						}}
						className="absolute inset-y-0 right-2 inline-flex items-center text-darknavy/55 hover:text-darknavy"
					>
						<CalendarDays className="h-4 w-4" aria-hidden="true" />
					</button>
				</>
			) : null}
		</div>
	);
}

export function TransactionDateField({
	compact = false,
	error,
	isReadonly = false,
	isRequired = false,
	label,
	onValueChange,
	value,
}: {
	compact?: boolean;
	error?: string;
	isReadonly?: boolean;
	isRequired?: boolean;
	label: string;
	onValueChange: (value: string) => void;
	value: string;
}) {
	const generatedId = useId();

	return (
		<TransactionField compact={compact} controlId={generatedId} label={label} error={error} isRequired={isRequired}>
			<TransactionDateInput
				id={generatedId}
				label={label}
				value={value}
				readOnly={isReadonly}
				onChange={onValueChange}
				className={`${TransactionFieldClassName}${isReadonly ? " transaction-readonly-placeholder" : ""}`}
			/>
		</TransactionField>
	);
}

/** Date and time field. `value` and `onValueChange` use ISO date-times; the picker and display use Manila time. */
export function TransactionDateTimeField({
	compact = false,
	error,
	isReadonly = false,
	isRequired = false,
	label,
	minDate,
	onValueChange,
	value,
}: {
	compact?: boolean;
	error?: string;
	isReadonly?: boolean;
	isRequired?: boolean;
	label: string;
	/** Earliest selectable date (YYYY-MM-DD), from 00:00. */
	minDate?: string;
	onValueChange: (value: string) => void;
	value: string;
}) {
	const generatedId = useId();
	const pickerRef = useRef<HTMLInputElement>(null);
	const isEditable = !isReadonly;
	const openPicker = () => {
		const input = pickerRef.current;
		if (!input) return;
		if (typeof input.showPicker === "function") input.showPicker();
		else {
			input.focus();
			input.click();
		}
	};

	return (
		<TransactionField compact={compact} controlId={generatedId} label={label} error={error} isRequired={isRequired}>
			<div className="relative min-w-0">
				<input
					id={generatedId}
					type="text"
					value={formatTransactionDisplayDateTime(value)}
					readOnly
					aria-label={label}
					onClick={isEditable ? openPicker : undefined}
					className={`${TransactionFieldClassName}${isEditable ? " cursor-pointer pr-10" : " transaction-readonly-placeholder"}`}
				/>
				{isEditable ? (
					<>
						<input
							ref={pickerRef}
							type="datetime-local"
							min={minDate ? `${minDate}T00:00` : undefined}
							value={toManilaDateTimeInputValue(value)}
							onChange={(event) => onValueChange(fromManilaDateTimeInputValue(event.target.value))}
							aria-label={`Choose ${label.toLowerCase()}`}
							className="pointer-events-none absolute right-3 top-1/2 h-px w-px -translate-y-1/2 opacity-0"
							tabIndex={-1}
						/>
						<button
							type="button"
							aria-label={`Choose ${label.toLowerCase()}`}
							onClick={openPicker}
							className="absolute inset-y-0 right-2 inline-flex items-center text-darknavy/55 hover:text-darknavy"
						>
							<CalendarClock className="h-4 w-4" aria-hidden="true" />
						</button>
					</>
				) : null}
			</div>
		</TransactionField>
	);
}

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
          placeholder={isReadonly ? "" : placeholder}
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
          placeholder={isReadonly ? "" : placeholder}
        />
      )}
    </TransactionField>
  );
}
