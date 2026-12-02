/**
 * Line-level supplier and tax helpers shared by cash-disbursement modules whose
 * detail lines follow the Petty Cash Voucher layout (Petty Cash Voucher and
 * Request for Payment). Moved from PettyCashVoucherData.ts without behavior changes.
 */
import { calculateAtcTreatmentAmounts, getEwtPercentFromCode, getVatPercentFromRate, getVatRateFromCode } from "@gr8books/frontend/shared/data/tax/TaxData";
import { resolvePartyDefaultEwtCode, resolvePartyDefaultVatType, type PartyTaxDefaults } from "@gr8books/frontend/shared/data/tax/PartyTaxDefaultsData";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import { formatMoneyNumberDisplayValue, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";

export type DisbursementLinePartyResponsibilityCenterSource = {
  defaultResponsibilityCenterId?: string | null;
  defaultResponsibilityCenterName?: string | null;
  [key: string]: unknown;
};

export type DisbursementLineResponsibilityCenterSource = {
  centerId?: unknown;
  code?: unknown;
  id?: unknown;
  label?: unknown;
  name?: unknown;
  value?: unknown;
};

export type DisbursementLineAutoFillSource = {
  amount?: string;
  responsibilityCenterCode?: string;
  responsibilityCenterName?: string;
};

export type DisbursementLineTaxFields = {
  netAmount: string;
  vatPercent: string;
  vatAmount: string;
  atcPercent: string;
  atcAmount: string;
  disburseAmount: string;
  grossAmount: string;
};

function formatDisbursementLineAmount(value: number) {
  return formatMoneyNumberDisplayValue(value.toFixed(2));
}

export function getDisbursementLinePartyResponsibilityCenter(
  party: DisbursementLinePartyResponsibilityCenterSource | null | undefined,
  centers: DisbursementLineResponsibilityCenterSource[] = [],
): { responsibilityCenter: string; responsibilityCenterCode: string } {
  const defaultCenterId = String(
    party?.defaultResponsibilityCenterId ?? party?.responsibilityCenterCode ?? party?.responsibilityCenterId ?? "",
  ).trim();
  const defaultCenterName = String(
    party?.defaultResponsibilityCenterName ?? party?.responsibilityCenterName ?? party?.responsibilityCenter ?? "",
  ).trim();

  if (!defaultCenterId && !defaultCenterName) {
    return { responsibilityCenter: "", responsibilityCenterCode: "" };
  }

  const matchedCenter = centers.find((center) =>
    [center.id, center.centerId, center.code, center.value, center.label, center.name].some((value) =>
      isDisbursementLineResponsibilityCenterMatch(value, defaultCenterId, defaultCenterName),
    ),
  );

  return {
    responsibilityCenter: String(matchedCenter?.name ?? defaultCenterName),
    responsibilityCenterCode: String(matchedCenter?.code ?? matchedCenter?.label ?? matchedCenter?.value ?? defaultCenterId),
  };
}

export function getDisbursementLineSupplierAutoFill(
  supplier: AppAdvancedDropdownOption | PartyInformationRecord | undefined,
  currentItem: DisbursementLineAutoFillSource | undefined,
  options: {
    responsibilityCenters?: DisbursementLineResponsibilityCenterSource[];
    vatOptions?: AppAdvancedDropdownOption[];
    ewtOptions?: AppAdvancedDropdownOption[];
    taxCodes?: AlphanumericTaxCode[];
  },
) {
  const taxCodes = options.taxCodes ?? [];
  const vatOptions = options.vatOptions ?? [];
  const ewtOptions = options.ewtOptions ?? [];
  const responsibilityCenters = options.responsibilityCenters ?? [];
  const partyRecord = supplier && isPartyInformationRecord(supplier) ? supplier : undefined;
  const supplierOption = supplier && isAppAdvancedDropdownOption(supplier) ? supplier : undefined;

  const supplierCode = String(partyRecord?.partyCodeNo ?? supplierOption?.label ?? supplierOption?.value ?? "");
  const supplierName = partyRecord
    ? partyRecord.partyName || partyRecord.tradeName || supplierCode
    : supplierOption?.name || supplierOption?.label || supplierCode;
  const taxDefaults: (AppAdvancedDropdownOption & PartyTaxDefaults) | undefined = supplier
    ? {
        name: partyRecord?.partyName ?? supplierOption?.name ?? supplierCode,
        value: partyRecord?.partyCodeNo ?? supplierOption?.value ?? supplierCode,
        vatType: partyRecord ? undefined : getOptionalString(supplierOption?.vatType),
        vatCode: partyRecord ? undefined : getOptionalString(supplierOption?.vatCode),
        ewtCode: partyRecord ? undefined : getOptionalString(supplierOption?.ewtCode),
        atcCode: partyRecord?.atcCode ?? (partyRecord ? undefined : getOptionalString(supplierOption?.atcCode)),
        defaultPurchaseInputVatTaxSourceKey:
          partyRecord?.defaultPurchaseInputVatTaxSourceKey ?? getOptionalString(supplierOption?.defaultPurchaseInputVatTaxSourceKey),
        defaultPurchaseEwtTaxSourceKey:
          partyRecord?.defaultPurchaseEwtTaxSourceKey ?? getOptionalString(supplierOption?.defaultPurchaseEwtTaxSourceKey),
      }
    : undefined;

  const currentAmount = currentItem?.amount ?? "";

  // Supplier selection owns these defaults. Do not carry a previous row's VAT/EWT
  // into a party that has no corresponding default configured.
  const vatType = resolvePartyDefaultVatType(taxDefaults, "", vatOptions, taxCodes);
  const defaultEwtCode = resolvePartyDefaultEwtCode(taxDefaults, "", ewtOptions, taxCodes);
  const atcCode = ewtOptions.find((option) => option.value === defaultEwtCode)?.value ?? "";
  const atcTreatment: AtcTreatment = atcCode ? "Inclusive" : "None";
  const vatTypeId = taxCodes.find(
    (taxCode) =>
      taxCode.taxCode === vatType &&
      taxCode.taxType.toUpperCase() === "INPUT VAT" &&
      isDisbursementLineTaxTransactionType(taxCode.transactionType),
  )?.id ?? "";
  const atcTaxId = taxCodes.find(
    (taxCode) =>
      (taxCode.officialAtcCode || taxCode.taxCode) === atcCode &&
      isDisbursementLineWithholdingTaxType(taxCode.taxType) &&
      isDisbursementLineTaxTransactionType(taxCode.transactionType),
  )?.id ?? "";
  const rc = getDisbursementLinePartyResponsibilityCenter(
    supplier as DisbursementLinePartyResponsibilityCenterSource,
    responsibilityCenters,
  );

  return {
    partyId: String(partyRecord?.id ?? supplierOption?.partyId ?? ""),
    supplierCode,
    supplierName,
    vatType,
    vatTypeId,
    atcCode,
    atcTreatment,
    atcTaxId,
    responsibilityCenterCode: supplier ? rc.responsibilityCenterCode || currentItem?.responsibilityCenterCode || "" : "",
    responsibilityCenterName: supplier ? rc.responsibilityCenter || currentItem?.responsibilityCenterName || "" : "",
    ...calculateDisbursementLineTaxFields(currentAmount, vatType, atcCode, taxCodes, atcTreatment),
  };
}

function isPartyInformationRecord(
  supplier: AppAdvancedDropdownOption | PartyInformationRecord | undefined,
): supplier is PartyInformationRecord {
  return supplier !== undefined && "partyCodeNo" in supplier;
}

function isAppAdvancedDropdownOption(
  supplier: AppAdvancedDropdownOption | PartyInformationRecord | undefined,
): supplier is AppAdvancedDropdownOption {
  return supplier !== undefined && "name" in supplier && "value" in supplier;
}

function getOptionalString(value: unknown) {
  return typeof value === "string" ? value : undefined;
}

/**
 * Line VAT and EWT preview. The entered amount includes VAT at any rate above zero:
 * Net of VAT = Gross / (1 + rate), VAT = Net x rate, and EWT is taken on the net of VAT.
 */
export function calculateDisbursementLineTaxFields(
  amountValue: string | number,
  vatType = "",
  atcCode = "",
  taxCodes: AlphanumericTaxCode[] = [],
  atcTreatment: AtcTreatment = "None",
): DisbursementLineTaxFields {
  const amount = roundDisbursementLineTaxAmount(parseMoneyNumberInput(amountValue));
  const vatPercent = getDisbursementLineVatPercent(vatType, taxCodes);
  const atcPercent = getEwtPercentFromCode(atcCode, taxCodes);
  const { grossAmount, atcAmount, payableAmount } = calculateAtcTreatmentAmounts(amount, atcPercent, vatPercent, atcTreatment);
  const netOfVatAmount = vatPercent > 0 ? grossAmount / (1 + vatPercent / 100) : grossAmount;
  const vatAmount = roundDisbursementLineTaxAmount((netOfVatAmount * vatPercent) / 100);

  return {
    netAmount: formatDisbursementLineAmount(Math.max(grossAmount - vatAmount, 0)),
    vatPercent: vatPercent ? `${formatDisbursementLineAmount(vatPercent)}%` : "",
    vatAmount: formatDisbursementLineAmount(vatAmount),
    atcPercent: atcPercent ? `${formatDisbursementLineAmount(atcPercent)}%` : "",
    atcAmount: formatDisbursementLineAmount(atcAmount),
    disburseAmount: formatDisbursementLineAmount(payableAmount),
    grossAmount: formatDisbursementLineAmount(grossAmount),
  };
}

/**
 * VAT rate from the tax catalog only. A zero-rated or exempt code (for example V2, V6)
 * is 0%; the digits in a code's name are never read as a rate.
 */
function getDisbursementLineVatPercent(vatType: string, taxCodes: AlphanumericTaxCode[]) {
  return getVatPercentFromRate(getVatRateFromCode(vatType, taxCodes));
}

function isDisbursementLineTaxTransactionType(transactionType: string | null | undefined) {
  const normalized = transactionType?.trim().toLowerCase() ?? "";
  return !normalized || normalized === "purchases" || normalized.includes("purchase") || normalized.includes("disbursement");
}

function isDisbursementLineWithholdingTaxType(taxType: string | null | undefined) {
  const normalized = taxType?.trim().toUpperCase() ?? "";
  return normalized === "EWT";
}

function roundDisbursementLineTaxAmount(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function isDisbursementLineResponsibilityCenterMatch(value: unknown, defaultCenterId: string, defaultCenterName: string) {
  const normalizedValue = String(value ?? "")
    .trim()
    .toLowerCase();

  return Boolean(
    normalizedValue &&
    ((defaultCenterId && normalizedValue === defaultCenterId.toLowerCase()) ||
      (defaultCenterName && normalizedValue === defaultCenterName.toLowerCase())),
  );
}
