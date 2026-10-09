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
} from "@/app/src/data/shared/money/MoneyNumberData";

export {
	formatMoneyNumberDisplayValue,
	formatMoneyNumberInput,
	parseMoneyNumberInput,
} from "@/app/src/data/shared/money/MoneyNumberData";

export type MoneyNumberFieldProps = Omit<
	ComponentPropsWithoutRef<"input">,
	"onChange" | "type" | "value"
> & {
	allowNegative?: boolean;
	value: string;
	onValueChange: (value: string) => void;
};

export function MoneyNumberField({
	allowNegative = false,
	inputMode = "decimal",
	onValueChange,
	value,
	...props
}: MoneyNumberFieldProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const nextSelectionRef = useRef<number | null>(null);
	const [displayValue, setDisplayValue] = useState(() =>
		formatMoneyNumberFieldValue(value, allowNegative),
	);

	useEffect(() => {
		const input = inputRef.current;

		if (input && document.activeElement === input) {
			return;
		}

		setDisplayValue(formatMoneyNumberFieldValue(value, allowNegative));
	}, [allowNegative, value]);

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
		const formattedValue = formatMoneyNumberInput(input.value, allowNegative);
		const formattedBeforeCaret = formatMoneyNumberInput(
			unformattedBeforeCaret,
			allowNegative,
		);

		nextSelectionRef.current = formattedBeforeCaret.length;
		setDisplayValue(formatMoneyNumberFieldValue(formattedValue, allowNegative));
		onValueChange(formattedValue);
	}

	function handleBlur(event: FocusEvent<HTMLInputElement>) {
		const formattedValue = formatMoneyNumberDisplayValue(
			event.target.value,
			allowNegative,
		);

		setDisplayValue(formatMoneyNumberFieldValue(formattedValue, allowNegative));
		onValueChange(formattedValue);
		props.onBlur?.(event);
	}

	return (
		<input
			{...props}
			ref={inputRef}
			type="text"
			inputMode={inputMode}
			value={displayValue}
			onBlur={handleBlur}
			onChange={handleChange}
		/>
	);
}

function formatMoneyNumberFieldValue(value: string | number | null | undefined, allowNegative: boolean) {
	const normalizedValue = String(value ?? "").replace(/,/g, "").trim();
	const numericValue = Number(normalizedValue);

	if (normalizedValue && Number.isFinite(numericValue) && numericValue === 0) {
		return "";
	}

	return formatMoneyNumberDisplayValue(value, allowNegative);
}
