import type { TaxDefaultAccountOption } from "@gr8books/shared/types/tax/TaxTypes";
import { parsePercentage } from "@gr8books/shared/data/tax/TaxData";

export function getReceiptOutputVatSelection(
  taxes: TaxDefaultAccountOption[],
  vatType: string,
  vatPercent: string,
) {
  const matchingTaxes = taxes.filter((tax) => tax.taxCode === vatType);
  return (
    matchingTaxes.find((tax) => (tax.taxExempt ? 0 : parsePercentage(tax.taxRate)) === parsePercentage(vatPercent)) ??
    matchingTaxes[0]
  )?.sourceKey ?? vatType;
}

export function getReceiptOutputVatUpdate(taxes: TaxDefaultAccountOption[], sourceKey: string) {
  const tax = taxes.find((item) => item.sourceKey === sourceKey);
  return {
    vatType: tax?.taxCode ?? sourceKey,
    vatPercent: tax ? String(tax.taxExempt ? 0 : parsePercentage(tax.taxRate)) : "0",
  };
}
