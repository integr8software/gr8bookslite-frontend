import { parseAmount } from "@gr8books/frontend/shared/utils/number.util";

type RangeValue = {
  from: string;
  to: string;
};

export function isAmountInRange(value: number, range: RangeValue) {
  const fromAmount = parseAmount(range.from);
  const toAmount = parseAmount(range.to);

  if (fromAmount !== null && value < fromAmount) {
    return false;
  }

  if (toAmount !== null && value > toAmount) {
    return false;
  }

  return true;
}

export function isDateInRange(value: string, range: RangeValue) {
  if (!range.from && !range.to) {
    return true;
  }

  if (!value) {
    return false;
  }

  const dateTime = new Date(value).setHours(0, 0, 0, 0);
  const fromTime = range.from ? new Date(range.from).setHours(0, 0, 0, 0) : null;
  const toTime = range.to ? new Date(range.to).setHours(0, 0, 0, 0) : null;

  if (fromTime !== null && dateTime < fromTime) {
    return false;
  }

  if (toTime !== null && dateTime > toTime) {
    return false;
  }

  return true;
}
