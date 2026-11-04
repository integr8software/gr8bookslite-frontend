import type {
  JournalVoucherFormValues,
  JournalVoucherLine,
  JournalVoucherLookupTax,
  JournalVoucherLookupParty,
  JournalVoucherLookupResponsibilityCenter,
  JournalVoucherMaintenanceType,
  JournalVoucherRecord,
  JournalVoucherSourceDetail,
} from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import { calculateAtcTreatmentAmounts } from "@gr8books/frontend/shared/data/tax/TaxData";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import { JournalVoucherInputVatTaxType, JournalVoucherOutputVatTaxType, JournalVoucherEwtTaxType, JournalVoucherCwtTaxType } from "@gr8books/frontend/products/books/constants/general-journal/journal-voucher/JournalVoucherConstants";

export function getJournalVoucherPartyTaxTypes(source: string, party?: Pick<JournalVoucherLookupParty, "partyTypes">): { vat: string[]; atc: string[] } {
  const types = party?.partyTypes.map((type) => type.trim().toUpperCase()) ?? [];
  const vendor = types.includes("VENDOR");
  const customer = types.includes("CUSTOMER");
  if (vendor && (!customer || source === "DISBURSEMENT")) return { vat: [JournalVoucherInputVatTaxType], atc: [JournalVoucherEwtTaxType, "FWT"] };
  if (customer && (!vendor || source === "SERVICE" || source === "COLLECTION")) return { vat: [JournalVoucherOutputVatTaxType], atc: [JournalVoucherCwtTaxType] };
  return { vat: [], atc: [] };
}

export function normalizeJournalVoucherPartyTaxes(
  detail: JournalVoucherSourceDetail,
  taxCodes: JournalVoucherLookupTax[],
  party?: Pick<JournalVoucherLookupParty, "partyTypes" | "defaultPurchaseInputVatTaxSourceKey" | "defaultPurchaseEwtTaxSourceKey" | "defaultPurchaseFwtTaxSourceKey" | "defaultSalesOutputVatTaxSourceKey" | "defaultSalesCwtTaxSourceKey" | "defaultTaxTreatment">,
  applyDefaults = false,
) {
  const allowed = getJournalVoucherPartyTaxTypes(detail.maintenanceTypeSource, party);
  const purchase = allowed.vat.includes(JournalVoucherInputVatTaxType);
  const vatValue = applyDefaults ? purchase ? party?.defaultPurchaseInputVatTaxSourceKey : party?.defaultSalesOutputVatTaxSourceKey : detail.vatType;
  const atcValue = applyDefaults ? purchase ? party?.defaultPurchaseEwtTaxSourceKey || party?.defaultPurchaseFwtTaxSourceKey : party?.defaultSalesCwtTaxSourceKey : detail.atc;
  const findSelected = (value: string | undefined, types: string[]) => value ? taxCodes.find((tax) =>
    types.includes(tax.taxType.trim().toUpperCase()) && tax.status?.trim().toUpperCase() !== "INACTIVE" &&
    [tax.sourceKey, tax.id, tax.taxCode].includes(value)) : undefined;
  const vat = findSelected(vatValue, allowed.vat);
  const atc = findSelected(atcValue, allowed.atc);

  return {
    vatType: vat ? vat.sourceKey || vat.id || vat.taxCode : "",
    vatPercent: Number(vat?.taxRate ?? 0),
    atc: atc ? atc.sourceKey || atc.id || atc.taxCode : "",
    atcPercent: Number(atc?.taxRate ?? 0),
    ...(applyDefaults ? { atcTreatment: purchase ? party?.defaultTaxTreatment ?? "Inclusive" : "Inclusive" } : {}),
  };
}

export function resolveJournalVoucherCopiedDisbursementType(
  entry: { id?: string; name?: string; accountCode?: string },
  maintenanceTypes: JournalVoucherMaintenanceType[],
) {
  const name = entry.name?.trim().toLowerCase();
  return maintenanceTypes.find((type) => type.source === "DISBURSEMENT" && entry.id && type.id === entry.id)
    ?? maintenanceTypes.find((type) => type.source === "DISBURSEMENT" && name && type.name.trim().toLowerCase() === name)
    ?? maintenanceTypes.find((type) => name && type.name.trim().toLowerCase() === name)
    ?? (!name ? maintenanceTypes.find((type) => type.source === "DISBURSEMENT" && entry.accountCode?.trim() && type.accountCode === entry.accountCode.trim()) : undefined);
}

export function getJournalVoucherCopiedResponsibilityCenter(
  entry: { responsibilityCenter?: string | null; responsibilityCenterId?: string | null },
  projectValues: Array<string | null | undefined>,
  centers: JournalVoucherLookupResponsibilityCenter[],
) {
  const value = entry.responsibilityCenter?.trim() ?? "";
  const normalizedValue = value.toLowerCase();
  const center = centers.find((candidate) => entry.responsibilityCenterId
    ? candidate.id === entry.responsibilityCenterId
    : value && [candidate.code, candidate.name].some((identity) => identity.trim().toLowerCase() === normalizedValue));
  if (center) return center.name;
  if (entry.responsibilityCenterId) return value;
  return projectValues.some((project) => project?.trim().toLowerCase() === normalizedValue) ? "" : value;
}

export const JournalVoucherGeneratedInputVatLineIdPrefix = "jv-line-generated-input-vat-";
export const JournalVoucherGeneratedOutputVatLineIdPrefix = "jv-line-generated-output-vat-";
export const JournalVoucherGeneratedEwtLineIdPrefix = "jv-line-generated-ewt-";
export const JournalVoucherGeneratedCwtLineIdPrefix = "jv-line-generated-cwt-";
export const JournalVoucherGeneratedTaxLineIdPrefixes = [
  JournalVoucherGeneratedInputVatLineIdPrefix,
  JournalVoucherGeneratedOutputVatLineIdPrefix,
  JournalVoucherGeneratedEwtLineIdPrefix,
  JournalVoucherGeneratedCwtLineIdPrefix,
] as const;

export function createJournalVoucherInitialFormValues(): JournalVoucherFormValues {
  return {
    transactionNo: "",
    attachments: [],
    documentDate: new Date().toISOString().slice(0, 10),
    remarks: "",
    currencyType: "PHP",
    currencyRate: 1,
    status: "For Approval",
    lines: [createJournalVoucherLine(1)],
    sourceDetails: [createJournalVoucherDetail()],
  };
}

export function createJournalVoucherDetail(overrides: Partial<JournalVoucherSourceDetail> = {}): JournalVoucherSourceDetail {
  return {
    id: `jv-detail-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    source: "JV",
    voucherNo: "",
    maintenanceTypeId: "",
    maintenanceTypeSource: "",
    maintenanceTypeName: "",
    accountCode: "",
    accountTitle: "",
    particulars: "",
    partyName: "",
    grossAmount: 0,
    netOfVat: 0,
    vatAmount: 0,
    atcTreatment: "Inclusive",
    atcAmount: 0,
    netPayableAmount: 0,
    debit: 0,
    credit: 0,
    ...overrides,
  };
}

export function calculateJournalVoucherDetailAmounts(detail: JournalVoucherSourceDetail, enteredAmountValue = Number(detail.grossAmount ?? 0)) {
  const enteredAmount = Math.round(enteredAmountValue * 100) / 100;
  const vatPercent = Number(detail.vatPercent ?? 0);
  const atcPercent = Number(detail.atcPercent ?? 0);
  const treatment: AtcTreatment = detail.atcTreatment === "Inclusive" || detail.atcTreatment === "Gross Up"
    ? detail.atcTreatment : "None";
  const { grossAmount, atcAmount, payableAmount } = calculateAtcTreatmentAmounts(
    enteredAmount, atcPercent, vatPercent === 12 ? vatPercent : 0, treatment,
  );
  const vatAmount = Math.round((vatPercent === 12
    ? (grossAmount / 1.12) * 0.12
    : grossAmount * vatPercent / 100) * 100) / 100;

  return {
    grossAmount,
    vatAmount,
    netOfVat: Math.round((grossAmount - vatAmount) * 100) / 100,
    atcAmount,
    netPayableAmount: payableAmount,
  };
}

export function createJournalVoucherLine(lineNumber: number, overrides: Partial<JournalVoucherLine> = {}): JournalVoucherLine {
  return {
    id: `jv-line-${Date.now()}-${lineNumber}-${Math.random().toString(36).slice(2, 7)}`,
    lineNumber,
    accountCode: "",
    accountTitle: "",
    particulars: "",
    partyCode: "",
    partyName: "",
    responsibilityCenter: "",
    refNo: "",
    vatType: "",
    atcCode: "",
    debit: 0,
    credit: 0,
    ...overrides,
  };
}

export function isJournalVoucherGeneratedTaxLine(lineOrId: Pick<JournalVoucherLine, "id"> | string) {
  const id = typeof lineOrId === "string" ? lineOrId : lineOrId.id;

  return JournalVoucherGeneratedTaxLineIdPrefixes.some((prefix) => id.startsWith(prefix));
}

export function createJournalVoucherFormValues(record?: JournalVoucherRecord): JournalVoucherFormValues {
  if (!record) {
    return createJournalVoucherInitialFormValues();
  }

  const remarks = record.remarks.trim();

  return {
    transactionNo: record.transactionNo,
    attachments: record.attachments ?? [],
    documentDate: record.documentDate,
    remarks,
    currencyType: record.currencyType,
    currencyRate: record.currencyRate,
    status: record.status,
    sourceDetails: record.sourceDetails?.length
      ? record.sourceDetails.map((detail) => ({ ...detail, particulars: getParticularsWithRemarksFallback(detail.particulars, remarks) }))
      : [createJournalVoucherDetail({ particulars: remarks })],
    lines: record.lines.map((line) => ({
      ...line,
      particulars: getParticularsWithRemarksFallback(line.particulars, remarks),
    })),
  };
}

export function syncJournalVoucherInheritedParticulars(values: JournalVoucherFormValues, previousRemarks: string, nextRemarks: string) {
  return {
    ...values,
    lines: values.lines.map((line) =>
      shouldParticularsFollowRemarks(line.particulars, previousRemarks) ? { ...line, particulars: nextRemarks } : line,
    ),
    sourceDetails: values.sourceDetails.map((detail) =>
      shouldParticularsFollowRemarks(detail.particulars, previousRemarks) ? { ...detail, particulars: nextRemarks } : detail,
    ),
  };
}

function shouldParticularsFollowRemarks(value: string, previousRemarks: string) {
  const particulars = value.trim();
  const inheritedParticulars = previousRemarks.trim();

  return particulars === "" || (inheritedParticulars !== "" && particulars === inheritedParticulars);
}

export function createJournalVoucherFromForm(values: JournalVoucherFormValues): JournalVoucherRecord {
  const now = new Date().toISOString();
  const normalizedValues = normalizeJournalVoucherFormValues(values);

  return {
    id: `jv-${Date.now()}`,
    ...normalizedValues,
    createdAt: now,
    updatedAt: now,
  };
}

export function updateJournalVoucherFromForm(record: JournalVoucherRecord, values: JournalVoucherFormValues): JournalVoucherRecord {
  const normalizedValues = normalizeJournalVoucherFormValues(values);

  return {
    ...record,
    ...normalizedValues,
    updatedAt: new Date().toISOString(),
  };
}

export function renumberJournalVoucherLines(lines: JournalVoucherLine[]) {
  return lines.map((line, index) => ({
    ...line,
    lineNumber: index + 1,
  }));
}

export function getJournalVoucherTotals(
  lines: JournalVoucherLine[],
  persistedTotals?: Pick<JournalVoucherRecord, "totalDebit" | "totalCredit">,
) {
  const totalDebit =
    Math.round((lines.length > 0 ? lines.reduce((sum, line) => sum + Number(line.debit || 0), 0) : Number(persistedTotals?.totalDebit ?? 0)) * 100) / 100;
  const totalCredit =
    Math.round((lines.length > 0 ? lines.reduce((sum, line) => sum + Number(line.credit || 0), 0) : Number(persistedTotals?.totalCredit ?? 0)) * 100) / 100;
  const variance = Math.round((totalDebit - totalCredit) * 100) / 100;

  return {
    totalCredit,
    totalDebit,
    variance,
    isBalanced: lines.length > 0 && totalDebit > 0 && totalCredit > 0 && Math.abs(variance) < 0.001,
  };
}

export function getJournalVoucherDetailTotals(details: JournalVoucherSourceDetail[], taxCodes: JournalVoucherLookupTax[]) {
  const vatTotals = new Map<string, number>();
  const withholdingTotals = new Map<string, number>();
  let grossAmount = 0;
  let netOfVat = 0;
  let netDisbursement = 0;

  const taxTypeFor = (value: string | undefined) => {
    const selected = value?.trim().toLowerCase();
    if (!selected) return undefined;
    const exact = taxCodes.find((tax) => [tax.sourceKey, tax.id].some((key) => key?.trim().toLowerCase() === selected));
    if (exact) return exact.taxType.trim().toUpperCase();
    const matchingTypes = new Set(taxCodes
      .filter((tax) => [tax.taxCode, tax.taxAlias, tax.officialAtcCode].some((key) => key?.trim().toLowerCase() === selected))
      .map((tax) => tax.taxType.trim().toUpperCase()));
    return matchingTypes.size === 1 ? [...matchingTypes][0] : undefined;
  };

  for (const detail of details) {
    grossAmount += Number(detail.grossAmount ?? 0);
    netOfVat += Number(detail.netOfVat ?? (Number(detail.grossAmount ?? 0) - Number(detail.vatAmount ?? 0)));
    netDisbursement += Number(detail.netPayableAmount ?? 0);

    const vatAmount = Number(detail.vatAmount ?? 0);
    if (detail.vatType || vatAmount) {
      const type = taxTypeFor(detail.vatType) ?? "VAT Amount";
      const label = type === "INPUT VAT" ? "Input VAT" : type === "OUTPUT VAT" ? "Output VAT" : type;
      vatTotals.set(label, (vatTotals.get(label) ?? 0) + vatAmount);
    }

    const withholdingAmount = Number(detail.atcAmount ?? 0);
    if (withholdingAmount || ((detail.atcTreatment === "Inclusive" || detail.atcTreatment === "Gross Up") && detail.atc)) {
      const type = taxTypeFor(detail.atc) ?? "Withholding Tax";
      withholdingTotals.set(type, (withholdingTotals.get(type) ?? 0) + withholdingAmount);
    }
  }

  const taxLabels: Record<string, string> = {
    CWT: "Creditable Withholding Tax",
    EWT: "Expanded Withholding Tax",
    FWT: "Final Withholding Tax",
  };
  const taxOrder = ["Input VAT", "Output VAT", "Creditable Withholding Tax", "Expanded Withholding Tax", "Final Withholding Tax"];
  const roundAmount = (amount: number) => Math.round(amount * 100) / 100;
  return {
    grossAmount: roundAmount(grossAmount),
    netOfVat: roundAmount(netOfVat),
    netDisbursement: roundAmount(netDisbursement),
    taxRows: [
      ...vatTotals.entries().map(([label, amount]) => ({ label, amount: roundAmount(amount) })),
      ...withholdingTotals.entries().map(([type, amount]) => ({ label: taxLabels[type] ?? type, amount: roundAmount(amount) })),
    ].filter((row) => row.amount !== 0)
      .sort((a, b) => taxOrder.indexOf(a.label) - taxOrder.indexOf(b.label)),
  };
}

export function formatJournalVoucherAmount(value: number) {
  return new Intl.NumberFormat("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function normalizeJournalVoucherFormValues(values: JournalVoucherFormValues): JournalVoucherFormValues {
  const remarks = values.remarks.trim();

  return {
    ...values,
    transactionNo: values.transactionNo.trim(),
    remarks,
    currencyType: values.currencyType.trim(),
    sourceDetails: values.sourceDetails
      .filter((detail) => detail.source !== "JV" || Boolean(detail.partyName?.trim() || detail.maintenanceTypeName.trim() || detail.particulars.trim() || Number(detail.grossAmount)))
      .map((detail) => ({ ...detail, particulars: getParticularsWithRemarksFallback(detail.particulars, remarks) })),
    lines: renumberJournalVoucherLines(
      values.lines.map((line) => ({
        ...line,
        accountCode: line.accountCode.trim(),
        accountTitle: line.accountTitle.trim(),
        atcCode: line.atcCode.trim(),
        particulars: getParticularsWithRemarksFallback(line.particulars, remarks),
        partyCode: line.partyCode.trim(),
        partyName: line.partyName.trim(),
        refNo: line.refNo.trim(),
        responsibilityCenter: line.responsibilityCenter.trim(),
        vatType: line.vatType.trim(),
      })),
    ),
  };
}

function getParticularsWithRemarksFallback(particulars: string | null | undefined, remarks: string) {
  const normalizedParticulars = particulars?.trim() ?? "";

  return normalizedParticulars || remarks;
}
