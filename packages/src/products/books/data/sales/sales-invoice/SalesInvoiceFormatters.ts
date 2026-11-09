export function formatSalesInvoiceCurrency(amount: number, currency = "PHP") {
  const currencyCode = currency.toUpperCase() || "PHP";

  try {
    return new Intl.NumberFormat("en-PH", {
      currency: currencyCode,
      currencySign: "accounting",
      style: "currency",
    }).format(amount);
  } catch {
    const formatted = `${currencyCode} ${Math.abs(amount).toFixed(2)}`;
    return amount < 0 ? `(${formatted})` : formatted;
  }
}

export function formatSalesInvoiceAmount(amount: number) {
  const formatted = Math.abs(amount).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return amount < 0 ? `(${formatted})` : formatted;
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
