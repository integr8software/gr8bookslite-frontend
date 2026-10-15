import {
  createBlankPettyCashVoucherItem,
  calculatePettyCashVoucherItemTaxFields,
} from "@/app/src/products/accounting/data/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import type {
  PettyCashVoucherFormValues,
  PettyCashVoucherItem,
} from "@/app/src/products/accounting/types/cash-disbursement/petty-cash-voucher/PettyCashVoucherTypes";
import type { AlphanumericTaxCode } from "@/app/src/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AppCopyFromRecord } from "@/app/src/products/accounting/types/transaction-setup/AppCopyFromTypes";

export const PettyCashVoucherCopySources = [
  "Request for Payment",
  "Purchase Order",
  "Receiving Report",
  "Goods Receipt",
  "Accounts Payable Voucher",
  "Purchase Journal",
  "Purchase Request",
  "Cash Advance",
  "Advances To Suppliers",
] as const;

export type PettyCashVoucherCopySource = (typeof PettyCashVoucherCopySources)[number];
export type PettyCashVoucherCopyLine = {
  amount: number;
  particulars: string;
  disbursementType?: string;
  vatType?: string;
  ewtCode?: string;
  responsibilityCenterCode?: string;
  responsibilityCenterName?: string;
  supplierCode?: string;
  supplierName?: string;
};
export type PettyCashVoucherCopyDocument = {
  id: string;
  source: PettyCashVoucherCopySource;
  sourceNo: string;
  documentDate: string;
  partyCode: string;
  partyName: string;
  currency: string;
  exchangeRate?: string | number;
  amount: number;
  remarks: string;
  projectCode?: string;
  projectName?: string;
  responsibilityCenterCode?: string;
  responsibilityCenterName?: string;
  lines?: PettyCashVoucherCopyLine[];
};

// These modules do not currently expose transaction records to Copy From.
export const PettyCashVoucherMockCopyDocuments: PettyCashVoucherCopyDocument[] = [
  {
    id: "mock-gr-001",
    source: "Goods Receipt",
    sourceNo: "GR-MOCK-001",
    documentDate: "2026-10-01",
    partyCode: "SUP-MOCK-001",
    partyName: "Sample Office Supplies",
    currency: "PHP",
    amount: 1250,
    remarks: "Received office supplies",
    lines: [{ amount: 1250, particulars: "Received office supplies" }],
  },
  {
    id: "mock-pj-001",
    source: "Purchase Journal",
    sourceNo: "PJ-MOCK-001",
    documentDate: "2026-10-01",
    partyCode: "SUP-MOCK-002",
    partyName: "Sample Service Provider",
    currency: "PHP",
    amount: 850,
    remarks: "Service purchase",
    lines: [{ amount: 850, particulars: "Service purchase" }],
  },
  {
    id: "mock-pr-001",
    source: "Purchase Request",
    sourceNo: "PR-MOCK-001",
    documentDate: "2026-10-01",
    partyCode: "REQ-MOCK-001",
    partyName: "Sample Requestor",
    currency: "PHP",
    amount: 600,
    remarks: "Requested petty cash supplies",
    lines: [{ amount: 600, particulars: "Requested petty cash supplies" }],
  },
];

export function toPettyCashVoucherCopyRecord(document: PettyCashVoucherCopyDocument): AppCopyFromRecord {
  return {
    id: `${document.source}:${document.id}`,
    source: document.source,
    sourceNo: document.sourceNo,
    documentDate: document.documentDate,
    partyName: document.partyName,
    remarks: document.remarks,
    amount: String(document.amount),
    grossAmount: document.amount,
  };
}

export function applyPettyCashVoucherCopyDocuments(
  current: PettyCashVoucherFormValues,
  documents: PettyCashVoucherCopyDocument[],
  taxCodes: AlphanumericTaxCode[] = [],
): PettyCashVoucherFormValues {
  if (documents.length === 0) return current;
  const first = documents[0];
  const copiedItems = documents.flatMap((document) => {
    const lines = document.lines?.filter((line) => line.amount > 0) ?? [];
    const sourceLines = lines.length ? lines : [{ amount: document.amount, particulars: document.remarks || document.sourceNo }];
    return sourceLines.map((line): PettyCashVoucherItem => {
      const amount = Math.max(Number(line.amount) || 0, 0).toFixed(2);
      const vatType = line.vatType?.trim() ?? "";
      const ewtCode = line.ewtCode?.trim() ?? "";
      return {
        ...createBlankPettyCashVoucherItem(),
        copyFromReference: `${document.source}:${document.id}`,
        ...calculatePettyCashVoucherItemTaxFields(amount, vatType, ewtCode, taxCodes),
        amount,
        vatType,
        vatTypeId: findUniqueTaxId(vatType, taxCodes, "vat"),
        ewtCode,
        ewtTaxId: findUniqueTaxId(ewtCode, taxCodes, "ewt"),
        date: document.documentDate,
        disbursementType: line.disbursementType || document.source,
        supplierCode: line.supplierCode || document.partyCode,
        supplierName: line.supplierName || document.partyName,
        particulars: line.particulars || document.remarks || document.sourceNo,
        responsibilityCenterCode: line.responsibilityCenterCode || document.responsibilityCenterCode || "",
        responsibilityCenterName: line.responsibilityCenterName || document.responsibilityCenterName || "",
      };
    });
  });
  const existingItems = current.items.filter(
    (item) =>
      item.disbursementType.trim() ||
      item.supplierName.trim() ||
      Number(item.amount) > 0 ||
      (item.particulars.trim() && item.particulars.trim() !== current.remarks.trim()),
  );
  const hasExistingVoucherContent = Boolean(current.partyCode || current.partyName || existingItems.length);
  return {
    ...current,
    partyCode: current.partyCode || first.partyCode,
    partyName: current.partyName || first.partyName,
    currency: hasExistingVoucherContent ? current.currency : first.currency || current.currency,
    exchangeRate: hasExistingVoucherContent ? current.exchangeRate : String(first.exchangeRate || current.exchangeRate),
    projectCode: current.projectCode || first.projectCode || "",
    projectName: current.projectName || first.projectName || "",
    responsibilityCenterCode: current.responsibilityCenterCode || first.responsibilityCenterCode || "",
    responsibilityCenter: current.responsibilityCenter || first.responsibilityCenterName || "",
    remarks:
      current.remarks ||
      documents
        .map((document) => document.remarks)
        .filter(Boolean)
        .join("; ")
        .slice(0, 500),
    items: [...existingItems, ...copiedItems],
  };
}

function findUniqueTaxId(value: string, taxCodes: AlphanumericTaxCode[], kind: "vat" | "ewt") {
  if (!value) return "";
  const normalized = value.trim().toLowerCase();
  const matches = taxCodes.filter((taxCode) => {
    const taxType = taxCode.taxType.trim().toUpperCase();
    const transactionType = taxCode.transactionType.trim().toLowerCase();
    const isPurchaseTax = !transactionType || transactionType === "purchases" || transactionType.includes("purchase") || transactionType.includes("disbursement");
    const matchesType = kind === "vat"
      ? taxType === "INPUT VAT" || taxType === "VAT" || taxType.includes("VAT")
      : taxType === "EWT" || taxType === "CWT" || taxType.includes("WITHHOLDING") || taxType.includes("WT");
    const codeValues = kind === "vat"
      ? [taxCode.taxCode, taxCode.taxDescription]
      : [taxCode.officialAtcCode, taxCode.taxCode, taxCode.atc, taxCode.taxDescription];
    return isPurchaseTax && matchesType && codeValues.some((code) => code?.trim().toLowerCase() === normalized);
  });
  const uniqueIds = new Set(matches.map((taxCode) => taxCode.id));
  return uniqueIds.size === 1 ? [...uniqueIds][0] : "";
}
