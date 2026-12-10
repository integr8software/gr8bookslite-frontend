import { getPaymentVoucherSourceModuleLabel } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import type { DisbursementVoucherFormValues } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";

const ReferencePrefixes = new Set(["APV", "ATS", "CA", "JV", "PCR", "PCV", "PO", "RF", "RFR"]);

export function parseCashDisbursementReference(moduleRefNo: string, sourceModule?: string) {
  const separator = moduleRefNo.indexOf(":");
  const prefix = separator > 0 ? moduleRefNo.slice(0, separator).toUpperCase() : "";
  const recognizedPrefix = ReferencePrefixes.has(prefix);
  const number = recognizedPrefix ? moduleRefNo.slice(separator + 1).trim() : moduleRefNo.trim();
  const isCashAdvance = prefix === "CA" ||
    (!recognizedPrefix && sourceModule === "Cash Advance" && /^CA-/i.test(number));

  return {
    displayRefNo: recognizedPrefix ? number : undefined,
    cashAdvanceNumber: isCashAdvance ? number : undefined,
    replenishmentNumber: prefix === "PCR" ? number : undefined,
  };
}

const sourceNames: Record<string, string> = {
  APV: "Accounts Payable Voucher",
  ATS: "Advances to Suppliers",
  CA: "Cash Advance",
  JV: "Journal Voucher",
  PCR: "Petty Cash Replenishment",
  PCV: "Petty Cash Voucher",
  PO: "Purchase Order",
  RF: "Revolving Fund",
  RFR: "Revolving Fund Replenishment",
};

export function createDisbursementVoucherReferenceRows(values: DisbursementVoucherFormValues) {
  const references = new Set<string>();
  const ownNumbers = [values.voucherNo, values.transactionId].map((value) => value.trim().toUpperCase()).filter(Boolean);
  const ownReferences = new Set([...ownNumbers, ...ownNumbers.map((number) => `DV:${number}`)]);
  const isCashAdvanceCopy = values.sourceModule === "EMPLOYEE_ADVANCE";

  for (const entry of values.lineEntries) {
    const reference = entry.refId?.trim();
    if (reference && !(isCashAdvanceCopy && /^\d+$/.test(reference)) && !ownReferences.has(reference.toUpperCase())) references.add(reference);
  }

  for (const reference of values.voucherReferenceNo.split(/[;,]/).map((value) => value.trim()).filter(Boolean)) {
    if (!ownReferences.has(reference.toUpperCase()) && ![...references].some((entry) => entry === reference || entry.endsWith(`:${reference}`))) {
      references.add(reference);
    }
  }

  const otherReference = values.invoiceReferenceNo.trim();
  const fallbackSourceModule = values.sourceModule === "EMPLOYEE_ADVANCE" ? "Cash Advance" : getPaymentVoucherSourceModuleLabel(values.sourceModule) || undefined;
  return Array.from(references, (reference) => {
    const separator = reference.indexOf(":");
    const prefix = separator > 0 ? reference.slice(0, separator).toUpperCase() : "";
    return {
      moduleRefNo: reference,
      otherRefNo: references.size === 1 && otherReference && otherReference !== reference &&
        !reference.endsWith(`:${otherReference}`) ? otherReference : undefined,
      sourceModule: sourceNames[prefix] || fallbackSourceModule,
    };
  });
}
