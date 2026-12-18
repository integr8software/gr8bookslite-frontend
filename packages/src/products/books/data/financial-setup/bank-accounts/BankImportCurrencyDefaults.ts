export function getBankImportCurrencyDefaults(currencyCode: string, exchangeRate: string) {
  const normalizedCurrency = currencyCode.trim().toUpperCase() || "PHP";
  const normalizedRate = exchangeRate.trim();
  return {
    currencyCode: normalizedCurrency,
    currencyExchangeRate: normalizedCurrency === "PHP" && !normalizedRate ? "1.00" : normalizedRate,
  };
}
