export function formatSalesInvoiceCurrency(amount: number, currency = "PHP") {
  const currencyCode = currency.toUpperCase() || "PHP";

  try {
    return new Intl.NumberFormat("en-PH", {
      currency: currencyCode,
      style: "currency",
    }).format(amount);
  } catch {
    return `${currencyCode} ${amount.toFixed(2)}`;
  }
}

export function formatSalesInvoiceDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

export function formatSalesInvoicePercentage(value: number, total: number) {
  if (total === 0) {
    return "0.00% of total";
  }

  return `${((value / total) * 100).toFixed(2)}% of total`;
}
