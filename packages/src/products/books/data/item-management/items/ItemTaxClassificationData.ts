import { formatTaxDefinitionPercentage } from "@gr8books/frontend/shared/data/tax/TaxDefinitionData";
import type { TaxDefinition } from "@gr8books/frontend/shared/types/tax/TaxDefinitionTypes";

const DefaultItemTaxClassifications = [
  { label: "Capital Goods (12%)", value: "Capital Goods", percentage: 12 },
  { label: "Other than Capital Goods (12%)", value: "Other than Capital Goods", percentage: 12 },
  { label: "Services (12%)", value: "Services", percentage: 12 },
  { label: "VAT Exempt", value: "VAT Exempt", percentage: 0 },
  { label: "Zero Rated (0%)", value: "Zero Rated", percentage: 0 },
];

export function getItemTaxClassificationOptions(taxes: TaxDefinition[]) {
  const activeTaxes = taxes
    .filter((tax) => tax.status === "Active" && tax.name.trim() && tax.name !== "Unnamed tax")
    .map((tax) => ({
      label: `${tax.name} (${formatTaxDefinitionPercentage(tax.percentage, tax.treatment)})`,
      value: tax.id,
      percentage: Number(tax.percentage),
    }));

  return activeTaxes.length > 0 ? activeTaxes : DefaultItemTaxClassifications;
}
