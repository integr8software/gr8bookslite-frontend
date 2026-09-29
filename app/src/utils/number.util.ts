export function formatExchangeRateDisplay(value: number | string | null | undefined) {
  const parsedValue = typeof value === "string" && !value.trim() ? 1 : Number(value ?? 1);
  const rate = Number.isFinite(parsedValue) ? parsedValue : 1;
  const [wholePart, decimalPart = ""] = rate.toFixed(6).split(".");
  return `${wholePart}.${decimalPart.replace(/0+$/, "").padEnd(2, "0")}`;
}

export function formatExchangeRateInput(value: string) {
  const normalizedValue = value.replace(/,/g, "");
  const numericValue = normalizedValue.replace(/[^\d.]/g, "");

  if (!numericValue) {
    return "";
  }

  const [wholePart = "", ...decimalParts] = numericValue.split(".");
  const decimalPart = decimalParts.join("");
  const normalizedWholePart = wholePart.replace(/^0+(?=\d)/, "");

  if (!numericValue.includes(".")) {
    return normalizedWholePart;
  }

  return `${normalizedWholePart || "0"}.${decimalPart}`;
}

export function parseAmount(value: string) {
  if (!value.trim()) {
    return null;
  }

  const amount = Number.parseFloat(value.replace(/,/g, ""));
  return Number.isFinite(amount) ? amount : null;
}

export function parseFiniteNumber(
  value: number | string,
  fallbackValue = 0,
) {
  const numericValue =
    typeof value === "number"
      ? value
      : Number(value.replace(/,/g, "").trim());

  return Number.isFinite(numericValue) ? numericValue : fallbackValue;
}
