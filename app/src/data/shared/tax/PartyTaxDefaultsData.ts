import type { AppAdvancedDropdownOption } from "@/app/src/types/shared/advanced-dropdown/AppAdvancedDropdownTypes";
import type { AlphanumericTaxCode } from "@/app/src/types/shared/tax/AlphanumericTaxCodeTypes";

const InputVatTaxType = "INPUT VAT";
const ExpandedWithholdingTaxType = "EWT";
const CreditableWithholdingTaxType = "CWT";

export type PartyTaxDefaults = {
  defaultPurchaseInputVatTaxSourceKey?: string;
  defaultPurchaseEwtTaxSourceKey?: string;
  vatCode?: string;
  vatType?: string;
  ewtCode?: string;
  [key: string]: unknown;
};

type PartyTaxOption = AppAdvancedDropdownOption & PartyTaxDefaults;

export function findPartyTaxCodeBySourceKey(
  taxCodes: AlphanumericTaxCode[],
  sourceKey: string | undefined,
  taxType: typeof ExpandedWithholdingTaxType | typeof InputVatTaxType,
) {
  if (!sourceKey) {
    return "";
  }

  const taxCode = taxCodes.find((tax) => {
    if (tax.sourceKey !== sourceKey) {
      return false;
    }

    if (taxType === InputVatTaxType) {
      return tax.taxType === InputVatTaxType || tax.taxType === "VAT";
    }

    return tax.taxType === ExpandedWithholdingTaxType || tax.taxType === CreditableWithholdingTaxType;
  });

  return taxCode ? (taxType === ExpandedWithholdingTaxType ? taxCode.officialAtcCode || taxCode.taxCode : taxCode.taxCode) : "";
}

export function getPartyDefaultVatCode(option: PartyTaxDefaults | undefined, taxCodes: AlphanumericTaxCode[]) {
  return option?.vatCode || findPartyTaxCodeBySourceKey(taxCodes, option?.defaultPurchaseInputVatTaxSourceKey, InputVatTaxType);
}

export function getPartyDefaultEwtCode(option: PartyTaxDefaults | undefined, taxCodes: AlphanumericTaxCode[]) {
  return (
    option?.ewtCode ||
    (option as { atcCode?: string })?.atcCode ||
    findPartyTaxCodeBySourceKey(taxCodes, option?.defaultPurchaseEwtTaxSourceKey, ExpandedWithholdingTaxType)
  );
}

export function resolvePartyDefaultVatType(
  option: PartyTaxOption | undefined,
  fallback: string,
  vatOptions: AppAdvancedDropdownOption[],
  taxCodes: AlphanumericTaxCode[] = [],
) {
  const taxCode = getPartyDefaultVatCode(option, taxCodes);
  const rawValue = option?.vatType || taxCode || option?.defaultPurchaseInputVatTaxSourceKey || "";
  const normalized = normalizeTaxLookupValue(rawValue);
  if (!normalized) {
    return fallback;
  }
  const matchedOption = vatOptions.find((vatOption) => {
    const values = [
      vatOption.value,
      vatOption.name,
      vatOption.label ?? "",
      vatOption.selectedDetails ?? "",
      String(vatOption.sourceKey ?? ""),
      String(vatOption.taxCode ?? ""),
    ].map(normalizeTaxLookupValue);

    return values.includes(normalized);
  });

  return matchedOption?.value ?? (taxCode || fallback);
}

export function resolvePartyDefaultEwtCode(
  option: PartyTaxOption | undefined,
  fallback: string,
  ewtOptions: AppAdvancedDropdownOption[],
  taxCodes: AlphanumericTaxCode[] = [],
) {
  const taxCode = getPartyDefaultEwtCode(option, taxCodes);
  const rawValue = taxCode || option?.defaultPurchaseEwtTaxSourceKey || "";
  const normalized = normalizeTaxLookupValue(rawValue);
  if (!normalized) {
    return fallback;
  }
  const matchedOption = ewtOptions.find((ewtOption) => {
    const values = [
      ewtOption.value,
      ewtOption.name,
      ewtOption.label ?? "",
      ewtOption.selectedDetails ?? "",
      String(ewtOption.sourceKey ?? ""),
      String(ewtOption.taxCode ?? ""),
    ].map(normalizeTaxLookupValue);

    return values.includes(normalized);
  });

  return matchedOption?.value ?? (taxCode || fallback);
}

function normalizeTaxLookupValue(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "");
}
