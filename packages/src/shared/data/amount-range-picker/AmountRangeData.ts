import { parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export type AmountRangeValue = {
	from: string;
	to: string;
};

export const EmptyAmountRange: AmountRangeValue = { from: "", to: "" };

export function normalizeAmountRange(value: AmountRangeValue): AmountRangeValue {
	const from = normalizeAmountValue(value.from);
	const to = normalizeAmountValue(value.to);
	const fromAmount = parseAmountValue(from);
	const toAmount = parseAmountValue(to);

	if (fromAmount != null && toAmount != null && fromAmount > toAmount) {
		return { from: to, to: from };
	}

	return { from, to };
}

function normalizeAmountValue(value: string) {
	const trimmedValue = value.trim();

	if (!trimmedValue) {
		return "";
	}

	const amount = parseAmountValue(trimmedValue);

	return amount == null ? "" : String(amount);
}

function parseAmountValue(value: string) {
	if (!value.trim()) {
		return null;
	}

	const amount = parseMoneyNumberInput(value);

	return Number.isFinite(amount) ? amount : null;
}

export function isAmountRangeEmpty(value: AmountRangeValue) {
	return !value.from && !value.to;
}

export function formatAmountRangeLabel(
	value: AmountRangeValue,
	placeholder: string,
	currency: string,
) {
	if (value.from && value.to) {
		return `${formatAmount(value.from, currency)} - ${formatAmount(value.to, currency)}`;
	}

	if (value.from) {
		return `Above or equal ${formatAmount(value.from, currency)}`;
	}

	if (value.to) {
		return `Until or equal ${formatAmount(value.to, currency)}`;
	}

	return placeholder;
}

function formatAmount(value: string, currency: string) {
	const amount = parseMoneyNumberInput(value);

	if (!Number.isFinite(amount)) {
		return value;
	}

	return new Intl.NumberFormat("en-PH", {
		currency,
		style: "currency",
	}).format(amount);
}
