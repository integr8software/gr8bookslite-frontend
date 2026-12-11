import {
  createBlankPettyCashVoucherItem,
  calculatePettyCashVoucherItemTaxFields,
} from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherData";
import type {
  PettyCashVoucherFormValues,
  PettyCashVoucherItem,
} from "@gr8books/frontend/products/books/types/cash-disbursements/petty-cash-voucher/PettyCashVoucherTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";

export const PettyCashVoucherCopySources = [
  "Request For Payment",
  "Accounts Payable Voucher",
] as const;

export type PettyCashVoucherCopySource = (typeof PettyCashVoucherCopySources)[number];
export type PettyCashVoucherCopyLine = {
  /** Source line id (Request for Payment or Accounts Payable Voucher detail). */
  sourceDetailId?: string;
  amount: number;
  particulars: string;
  disbursementType?: string;
  vatType?: string;
  atcCode?: string;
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
      const atcCode = line.atcCode?.trim() ?? "";
      const atcTreatment = atcCode ? "Inclusive" : "None";
      return {
        ...createBlankPettyCashVoucherItem(),
        copyFromReference: `${document.source}:${document.id}`,
        ...getPettyCashVoucherCopySourceIds(document, "sourceDetailId" in line ? line.sourceDetailId : undefined),
        ...calculatePettyCashVoucherItemTaxFields(amount, vatType, atcCode, taxCodes, atcTreatment),
        amount,
        vatType,
        vatTypeId: findUniqueTaxId(vatType, taxCodes, "vat"),
        atcCode,
        atcTreatment,
        atcTaxId: findUniqueTaxId(atcCode, taxCodes, "ewt"),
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

function getPettyCashVoucherCopySourceIds(document: PettyCashVoucherCopyDocument, sourceDetailId?: string): Partial<PettyCashVoucherItem> {
  return document.source === "Request For Payment"
    ? { requestForPaymentId: document.id, requestForPaymentDetailId: sourceDetailId }
    : { accountsPayableVoucherId: document.id, accountsPayableVoucherDetailId: sourceDetailId };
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
      : taxType === "EWT";
    const codeValues = kind === "vat"
      ? [taxCode.taxCode, taxCode.taxDescription]
      : [taxCode.officialAtcCode, taxCode.taxCode, taxCode.atc, taxCode.taxDescription];
    return isPurchaseTax && matchesType && codeValues.some((code) => code?.trim().toLowerCase() === normalized);
  });
  const uniqueIds = new Set(matches.map((taxCode) => taxCode.id));
  return uniqueIds.size === 1 ? [...uniqueIds][0] : "";
}
