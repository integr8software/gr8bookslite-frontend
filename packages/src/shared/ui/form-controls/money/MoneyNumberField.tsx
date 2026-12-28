"use client";

import {
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type ChangeEvent,
	type FocusEvent,
	type ComponentPropsWithoutRef,
} from "react";
import {
	formatMoneyNumberDisplayValue,
	formatMoneyNumberInput,
} from "@gr8books/frontend/shared/utils/money.util";

export type MoneyNumberFieldProps = Omit<
	ComponentPropsWithoutRef<"input">,
	"onChange" | "type" | "value"
> & {
	allowNegative?: boolean;
	deferFormattingUntilBlur?: boolean;
	showZero?: boolean;
	/** Typed values above this are replaced with it, so the field never shows an amount over the limit. */
	maxValue?: number;
	onMaxExceeded?: (max: number) => void;
	value: string;
	onValueChange: (value: string) => void;
};

export function MoneyNumberField({
	allowNegative = false,
	deferFormattingUntilBlur = false,
	showZero = false,
	inputMode = "decimal",
	maxValue,
	onMaxExceeded,
	onValueChange,
	value,
	...props
}: MoneyNumberFieldProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const nextSelectionRef = useRef<number | null>(null);
	const [displayValue, setDisplayValue] = useState(() =>
		formatMoneyNumberFieldValue(value, allowNegative, showZero),
	);

	useEffect(() => {
		const input = inputRef.current;

		if (input && document.activeElement === input) {
			return;
		}

		setDisplayValue(formatMoneyNumberFieldValue(value, allowNegative, showZero));
	}, [allowNegative, showZero, value]);

	useLayoutEffect(() => {
		const input = inputRef.current;
		const nextSelection = nextSelectionRef.current;

		if (!input || nextSelection === null || document.activeElement !== input) {
			return;
		}

		const boundedSelection = Math.min(nextSelection, input.value.length);

		input.setSelectionRange(boundedSelection, boundedSelection);
		nextSelectionRef.current = null;
	});

	function handleChange(event: ChangeEvent<HTMLInputElement>) {
		const input = event.target;
		const selectionStart = input.selectionStart ?? input.value.length;
		const unformattedBeforeCaret = input.value.slice(0, selectionStart);
		const typedValue = formatMoneyNumberInput(input.value, allowNegative);
		const formattedValue = clampToMax(typedValue);
		const formattedBeforeCaret = formatMoneyNumberInput(
			unformattedBeforeCaret,
			allowNegative,
		);

		nextSelectionRef.current = formattedValue === typedValue ? formattedBeforeCaret.length : formattedValue.length;
		setDisplayValue(
			deferFormattingUntilBlur
				? formattedValue
				: formatMoneyNumberFieldValue(formattedValue, allowNegative, showZero),
		);
		onValueChange(formattedValue);
	}

	function handleFocus(event: FocusEvent<HTMLInputElement>) {
		if (deferFormattingUntilBlur && !props.readOnly) {
			nextSelectionRef.current = null;
			event.currentTarget.select();
		}

		props.onFocus?.(event);
	}

	function clampToMax(formattedValue: string) {
		if (maxValue === undefined || !(Number(formattedValue.replace(/,/g, "")) > maxValue)) {
			return formattedValue;
		}

		onMaxExceeded?.(maxValue);
		return formatMoneyNumberInput(String(maxValue), allowNegative);
	}

	function handleBlur(event: FocusEvent<HTMLInputElement>) {
		const formattedValue = formatMoneyNumberDisplayValue(
			clampToMax(event.target.value),
			allowNegative,
		) || (showZero ? "0.00" : "");

		setDisplayValue(formatMoneyNumberFieldValue(formattedValue, allowNegative, showZero));
		onValueChange(formattedValue);
		props.onBlur?.(event);
	}

	return (
		<input
			{...props}
			placeholder={props.readOnly ? "" : props.placeholder}
			ref={inputRef}
			type="text"
			inputMode={inputMode}
			value={displayValue}
			onBlur={handleBlur}
			onChange={handleChange}
			onFocus={handleFocus}
		/>
	);
}

function formatMoneyNumberFieldValue(value: string | number | null | undefined, allowNegative: boolean, showZero: boolean) {
	const normalizedValue = String(value ?? "").replace(/,/g, "").trim();
	const numericValue = Number(normalizedValue);

	if (!showZero && normalizedValue && Number.isFinite(numericValue) && numericValue === 0) {
		return "";
	}

	return formatMoneyNumberDisplayValue(value, allowNegative);
}
