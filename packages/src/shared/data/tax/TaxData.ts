import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { TaxDefaultAccountOption } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export const PurchaseTaxTypeInputVat = "INPUT VAT";
export const PurchaseTaxTypeVat = "VAT";
export const PurchaseTaxTypeEwt = "EWT";
export const PurchaseTaxTypeCwt = "CWT";

export function FormatTinNumber(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 14);
  const formattedGroups = [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 9), digits.slice(9, 14)].filter(Boolean);

  return formattedGroups.join("-");
}

export function parsePercentage(value: string | number): number {
  if (typeof value === "number") return value;
  const clean = String(value).trim();
  if (/^[A-Za-z]{2,}\s*\d{2,}/.test(clean)) {
    return 0;
  }
  const match = clean.match(/(\d+(?:\.\d+)?)\s*%/);
  if (match) return Number.parseFloat(match[1]);
  if (/^\d+(\.\d+)?$/.test(clean)) {
    const parsed = Number.parseFloat(clean);
    return parsed <= 100 ? parsed : 0;
  }
  return 0;
}

export function calculateTaxAmounts({
  grossAmount,
  taxRate = "0%",
  ewtRate = "0%",
  isVatInclusive = true,
}: {
  grossAmount: number;
  taxRate?: string | number;
  ewtRate?: string | number;
  isVatInclusive?: boolean;
}) {
  const vatPercent = typeof taxRate === "number" ? taxRate : parsePercentage(taxRate);
  const ewtPercent = typeof ewtRate === "number" ? ewtRate : parsePercentage(ewtRate);

  const vatAmount =
    vatPercent > 0 ? (isVatInclusive ? grossAmount - grossAmount / (1 + vatPercent / 100) : grossAmount * (vatPercent / 100)) : 0;

  const netAmount = grossAmount - vatAmount;
  const ewtAmount = ewtPercent > 0 ? netAmount * (ewtPercent / 100) : 0;
  const totalAmountDue = netAmount + vatAmount - ewtAmount;

  return {
    vatPercent,
    vatAmount,
    netAmount,
    ewtPercent,
    ewtAmount,
    totalAmountDue,
  };
}

export function getVatPercentFromRate(taxRate: string): number {
  return parsePercentage(taxRate);
}

function normalizeTaxLookupValue(value: string) {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

function stripTrailingTaxRate(value: string) {
  return value.replace(/\s*\(?\d+(?:\.\d+)?%\)?\s*$/u, "").trim();
}

function formatTaxRate(taxRate: string | number | null | undefined) {
  return taxRate != null && taxRate !== "" ? `${taxRate}%`.replace(/%%+/, "%") : "";
}

function buildVatDisplayName(row: AlphanumericTaxCode) {
  const rawName = row.taxDescription || row.taxCode;
  const cleanName = stripTrailingTaxRate(rawName);
  const rate = row.taxExempt ? "" : formatTaxRate(row.taxRate);

  return rate ? `${cleanName} (${rate})` : cleanName;
}

function taxLookupValues(...values: Array<string | number | null | undefined>) {
  return values.map((value) => normalizeTaxLookupValue(String(value ?? ""))).filter(Boolean);
}

export function getEwtPercentFromCode(value: string, taxCodes: AlphanumericTaxCode[]): number {
  if (!value) return 0;
  const clean = value.trim();
  const normalized = normalizeTaxLookupValue(clean);

  const row =
    taxCodes.find((item) => {
      const matchesCode = taxLookupValues(
        item.taxCode,
        item.officialAtcCode,
        item.atc,
        item.taxDescription,
        stripTrailingTaxRate(item.taxDescription),
        `${item.officialAtcCode || item.atc || item.taxCode} (${formatTaxRate(item.taxRate)})`,
      ).includes(normalized);
      const isWithholding =
        !item.taxType ||
        item.taxType === PurchaseTaxTypeEwt ||
        item.taxType === PurchaseTaxTypeCwt ||
        item.taxType.includes("WITHHOLDING") ||
        item.taxType.includes("WT");
      return matchesCode && isWithholding;
    }) ??
    taxCodes.find((item) => {
      return taxLookupValues(
        item.taxCode,
        item.officialAtcCode,
        item.atc,
        item.taxDescription,
        stripTrailingTaxRate(item.taxDescription),
        `${item.officialAtcCode || item.atc || item.taxCode} (${formatTaxRate(item.taxRate)})`,
      ).includes(normalized);
    });

  if (row && row.taxRate != null) {
    const parsed = Number.parseFloat(String(row.taxRate).replace(/[^0-9.]/g, ""));
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 100) {
      return parsed;
    }
  }

  const knownAtcRates: Record<string, number> = {
    MC021: 0,
    WB030: 3,
    WB040: 2,
    WB050: 3,
    WB070: 5,
    WI650: 1,
    WC650: 1,
    WI158: 2,
    WC158: 2,
    WI010: 5,
    WC010: 5,
    WI020: 10,
    WC020: 10,
    WI100: 5,
    WC100: 5,
    WI140: 1,
    WC140: 1,
    WI157: 1,
    WC157: 1,
    WI160: 2,
    WC160: 2,
    W10: 10,
    W05: 5,
    W5: 5,
    WV01: 1,
    WV02: 2,
  };
  if (knownAtcRates[normalized] !== undefined) {
    return knownAtcRates[normalized];
  }

  const percentMatch = clean.match(/(\d+(?:\.\d+)?)\s*%/);
  if (percentMatch) {
    const parsed = Number.parseFloat(percentMatch[1]);
    if (Number.isFinite(parsed) && parsed > 0 && parsed <= 100) {
      return parsed;
    }
  }

  return parsePercentage(value);
}

export function getVatRateFromCode(vatCode: string, taxCodes: AlphanumericTaxCode[]): string {
  if (!vatCode) return "0%";
  const normalized = normalizeTaxLookupValue(vatCode);

  const row = taxCodes.find(
    (item) =>
      item.transactionType === "Purchases" &&
      item.taxType === PurchaseTaxTypeInputVat &&
      taxLookupValues(item.taxCode, item.taxDescription, stripTrailingTaxRate(item.taxDescription), buildVatDisplayName(item)).includes(
        normalized,
      ),
  );
  if (row) return formatTaxRate(row.taxRate) || "0%";
  if (vatCode === "VAT-5") return "5%";
  if (vatCode === "VAT-12") return "12%";
  const parsedRate = parsePercentage(vatCode);
  if (parsedRate > 0) return `${parsedRate}%`;
  return "0%";
}

export function normalizeVatDropdownValue(taxDetails: { vatCode?: string; vatPercent?: number }, taxCodes: AlphanumericTaxCode[]): string {
  if (!taxDetails.vatCode) return "";
  if (taxCodes.some((row) => row.taxCode === taxDetails.vatCode)) return taxDetails.vatCode;

  return (
    taxCodes.find(
      (row) =>
        row.transactionType === "Purchases" && row.taxType === PurchaseTaxTypeInputVat && Number(row.taxRate) === taxDetails.vatPercent,
    )?.taxCode ?? ""
  );
}

export function createVatOptions(taxCodes: AlphanumericTaxCode[], transactionType = "Purchases"): AppAdvancedDropdownOption[] {
  const options = new Map<string, AppAdvancedDropdownOption>();
  taxCodes
    .filter((row) => {
      const taxType = (row.taxType || "").toUpperCase();
      const isVat = taxType === PurchaseTaxTypeInputVat || taxType === PurchaseTaxTypeVat || taxType.includes("VAT");
      if (!isVat) return false;
      if (!transactionType) return true;
      const transType = (row.transactionType || "").toLowerCase();
      const targetTrans = transactionType.toLowerCase();
      return !row.transactionType || transType === targetTrans || transType.includes("purchase") || transType.includes("disbursement");
    })
    .forEach((row) => {
      if (!options.has(row.taxCode)) {
        const name = buildVatDisplayName(row);

        options.set(row.taxCode, {
          description: "",
          label: "",
          name,
          sourceKey: row.sourceKey,
          selectedDetails: "",
          taxCode: row.taxCode,
          value: row.taxCode,
        });
      }
    });

  return Array.from(options.values());
}

export function createEwtOptions(taxCodes: AlphanumericTaxCode[], transactionType = "Purchases"): AppAdvancedDropdownOption[] {
  const filtered = taxCodes.filter((row) => {
    const transType = (row.transactionType || "").toLowerCase();
    const targetTrans = transactionType.toLowerCase();
    const matchesTrans =
      !row.transactionType || transType === targetTrans || transType.includes("purchase") || transType.includes("disbursement");
    const taxType = (row.taxType || "").toUpperCase();
    const isEwt = ["EWT", "CWT", "FWT", "WVAT"].includes(taxType);
    return matchesTrans && isEwt;
  });

  const options = new Map<string, AppAdvancedDropdownOption>();

  filtered.forEach((row) => {
    const displayCode = row.officialAtcCode || row.taxCode;
    if (options.has(displayCode)) return;

    const rate = formatTaxRate(row.taxRate);
    const codeRateName = [displayCode, rate ? `(${rate})` : ""].filter(Boolean).join(" ");
    const rawDescription =
      row.natureOfIncome?.trim() || row.taxDescription.replace(/^[A-Z]{1,3}\s?\d{0,3}(?:\.\d+)?\s*\|\s*/, "").trim() || row.taxDescription;
    const description = rawDescription.replace(/\s*\(?\d+(?:\.\d+)?%\)?\s*$/u, "").trim();

    options.set(displayCode, {
      description,
      label: "",
      name: codeRateName,
      sourceKey: row.sourceKey,
      selectedDetails: "",
      taxCode: row.taxCode,
      value: displayCode,
    });
  });

  return Array.from(options.values());
}

export function findEwtTaxId(taxCodes: AlphanumericTaxCode[], code?: string | null, sourceKey?: string): string {
  const normalizedCode = code?.trim().toLowerCase();
  if (!normalizedCode) return "";

  const matches = taxCodes.filter((tax) => {
    const taxType = tax.taxType.trim().toUpperCase();
    return (
      ["EWT", "CWT", "FWT", "WVAT"].includes(taxType) &&
      [tax.taxCode, tax.officialAtcCode, tax.atc].some((value) => value?.toLowerCase() === normalizedCode)
    );
  });

  const selectedMatch = sourceKey ? matches.find((tax) => tax.sourceKey === sourceKey) : undefined;
  return selectedMatch?.id ?? (matches.length === 1 ? matches[0].id : "");
}

export function getEwtTaxSelection(taxCodes: AlphanumericTaxCode[], sourceKey: string) {
  return taxCodes.find((tax) => tax.sourceKey === sourceKey && ["EWT", "CWT", "FWT", "WVAT"].includes(tax.taxType.trim().toUpperCase()));
}

export function getEwtTaxOptionValue(taxCodes: AlphanumericTaxCode[], atcId: string | number | undefined, atcCode?: string | null) {
  const taxId = atcId == null || atcId === "" ? findEwtTaxId(taxCodes, atcCode) : String(atcId);
  return (
    taxCodes.find((tax) => tax.id === taxId && ["EWT", "CWT", "FWT", "WVAT"].includes(tax.taxType.trim().toUpperCase()))?.sourceKey ?? ""
  );
}

export function createVatOptionsFromDefaultAccounts(taxOptions: TaxDefaultAccountOption[]): AppAdvancedDropdownOption[] {
  const options = new Map<string, AppAdvancedDropdownOption>();

  taxOptions.forEach((taxOption) => {
    if (options.has(taxOption.taxCode)) return;

    const cleanName = stripTrailingTaxRate(taxOption.taxDescription);
    const rate = taxOption.taxExempt ? "" : formatTaxRate(taxOption.taxRate);
    const name = rate ? `${cleanName} (${rate})` : cleanName;

    options.set(taxOption.taxCode, {
      accountCode: taxOption.defaultAccountCode ?? undefined,
      accountTitle: taxOption.defaultAccountTitle ?? undefined,
      defaultAccountCode: taxOption.defaultAccountCode ?? undefined,
      defaultAccountRole: taxOption.defaultAccountRole ?? undefined,
      defaultAccountTitle: taxOption.defaultAccountTitle ?? undefined,
      description: "",
      label: "",
      name,
      selectedDetails: "",
      sourceKey: taxOption.sourceKey,
      taxCode: taxOption.taxCode,
      value: taxOption.taxCode,
    });
  });

  return Array.from(options.values());
}

export function createVatTaxIdOptionsFromDefaultAccounts(taxOptions: TaxDefaultAccountOption[]): AppAdvancedDropdownOption[] {
  const codeCounts = new Map<string, number>();
  taxOptions.forEach((option) => codeCounts.set(option.taxCode, (codeCounts.get(option.taxCode) ?? 0) + 1));
  return taxOptions.map((option) => {
    const cleanName = stripTrailingTaxRate(option.taxDescription);
    const rate = option.taxExempt ? "" : formatTaxRate(option.taxRate);
    const name = rate ? `${cleanName} (${rate})` : cleanName;
    return {
      name: codeCounts.get(option.taxCode) === 1 ? name : `${name} [${option.sourceKey}]`,
      sourceKey: option.sourceKey,
      taxCode: option.taxCode,
      value: option.sourceKey,
    };
  });
}

export function getVatTaxSelection(taxCodes: AlphanumericTaxCode[], sourceKey: string) {
  return taxCodes.find(
    (tax) => tax.sourceKey === sourceKey && tax.taxType.toUpperCase() === PurchaseTaxTypeInputVat && tax.transactionType === "Purchases",
  );
}

export function findUniquePurchaseInputVatTaxId(taxCodes: AlphanumericTaxCode[], vatCode: string): string | undefined {
  const normalizedCode = vatCode.trim().toUpperCase();
  if (!normalizedCode) return undefined;
  const matches = taxCodes.filter(
    (tax) =>
      tax.taxType.toUpperCase() === PurchaseTaxTypeInputVat &&
      tax.transactionType === "Purchases" &&
      tax.taxCode.trim().toUpperCase() === normalizedCode,
  );
  return matches.length === 1 ? matches[0].id : undefined;
}

export function resolvePurchaseInputVatTaxId(
  taxCodes: AlphanumericTaxCode[],
  vatTypeId: string | undefined,
  vatCode: string,
): number | undefined {
  if (vatTypeId) return Number(vatTypeId);
  const matchingId = findUniquePurchaseInputVatTaxId(taxCodes, vatCode);
  if (matchingId) return Number(matchingId);
  const normalizedCode = vatCode.trim().toUpperCase();
  if (
    normalizedCode &&
    taxCodes.filter(
      (tax) =>
        tax.taxType.toUpperCase() === PurchaseTaxTypeInputVat &&
        tax.transactionType === "Purchases" &&
        tax.taxCode.trim().toUpperCase() === normalizedCode,
    ).length > 1
  ) {
    throw new Error(`VAT code ${vatCode} matches multiple tax records. Select the exact VAT Code in the detail row.`);
  }
  return undefined;
}

export function getVatTaxOptionValue(taxCodes: AlphanumericTaxCode[], vatTypeId: string | undefined, vatCode: string) {
  if (vatTypeId) return taxCodes.find((tax) => tax.id === vatTypeId)?.sourceKey ?? "";
  const taxId = findUniquePurchaseInputVatTaxId(taxCodes, vatCode);
  return taxCodes.find((tax) => tax.id === taxId)?.sourceKey ?? "";
}

export function createEwtOptionsFromDefaultAccounts(taxOptions: TaxDefaultAccountOption[]): AppAdvancedDropdownOption[] {
  const options = new Map<string, AppAdvancedDropdownOption>();

  taxOptions.forEach((taxOption) => {
    const displayCode = taxOption.displayCode || taxOption.taxCode;
    if (options.has(displayCode)) return;

    const rate = formatTaxRate(taxOption.taxRate);
    const name = rate ? `${displayCode} (${rate})` : displayCode;
    const description =
      taxOption.natureOfIncome?.trim() ||
      taxOption.taxDescription.replace(/^[A-Z]{1,3}\s?\d{0,3}(?:\.\d+)?\s*\|\s*/, "").trim() ||
      taxOption.taxDescription;

    options.set(displayCode, {
      accountCode: taxOption.defaultAccountCode ?? undefined,
      accountTitle: taxOption.defaultAccountTitle ?? undefined,
      defaultAccountCode: taxOption.defaultAccountCode ?? undefined,
      defaultAccountRole: taxOption.defaultAccountRole ?? undefined,
      defaultAccountTitle: taxOption.defaultAccountTitle ?? undefined,
      description,
      label: "",
      name,
      selectedDetails: "",
      sourceKey: taxOption.sourceKey,
      taxCode: taxOption.taxCode,
      value: displayCode,
    });
  });

  return Array.from(options.values());
}

export function createEwtTaxIdOptionsFromDefaultAccounts(taxOptions: TaxDefaultAccountOption[]): AppAdvancedDropdownOption[] {
  const codeCounts = new Map<string, number>();
  taxOptions.forEach((option) => {
    const code = option.displayCode || option.taxCode;
    codeCounts.set(code, (codeCounts.get(code) ?? 0) + 1);
  });

  return taxOptions.map((option) => {
    const displayCode = option.displayCode || option.taxCode;
    const rate = formatTaxRate(option.taxRate);
    const name = rate ? `${displayCode} (${rate})` : displayCode;
    const description = option.natureOfIncome?.trim() || option.taxDescription;

    return {
      description,
      name: codeCounts.get(displayCode) === 1 ? name : `${name} [${option.sourceKey}]`,
      sourceKey: option.sourceKey,
      taxCode: option.taxCode,
      value: option.sourceKey,
    };
  });
}
export const AtcTreatmentOptions = [
  { label: "Inclusive", name: "Inclusive", value: "Inclusive" },
  { label: "Gross Up", name: "Gross Up", value: "Gross Up" },
  { label: "None", name: "None", value: "None" },
];
export const AtcTreatmentSelectionOptions = AtcTreatmentOptions.filter(({ value }) => value !== "None").map(({ name, value }) => ({
  name,
  value,
}));

export function calculateAtcTreatmentAmounts(
  enteredAmount: number,
  atcPercent: number,
  vatPercent: number,
  treatment: AtcTreatment = "None",
) {
  const rate = Math.max(0, atcPercent) / 100;
  const vatDivisor = vatPercent > 0 ? 1 + vatPercent / 100 : 1;
  const withholdingFraction = rate / vatDivisor;
  let grossAmount = treatment === "Gross Up" && withholdingFraction < 1
    ? enteredAmount / (1 - withholdingFraction)
    : enteredAmount;
  grossAmount = Math.round(grossAmount * 100) / 100;
  let atcAmount = treatment === "None" ? 0 : Math.round((grossAmount / vatDivisor) * rate * 100) / 100;
  if (treatment === "Gross Up") {
    for (let attempt = 0; attempt < 4 && Math.round((grossAmount - atcAmount) * 100) !== Math.round(enteredAmount * 100); attempt += 1) {
      grossAmount = Math.round((enteredAmount + atcAmount) * 100) / 100;
      atcAmount = Math.round((grossAmount / vatDivisor) * rate * 100) / 100;
    }
  }
  return {
    grossAmount,
    atcAmount,
    payableAmount: Math.round((grossAmount - atcAmount) * 100) / 100,
  };
}
