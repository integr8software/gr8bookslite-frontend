import type { DisbursementVoucherFormValues } from "@/app/src/types/modules/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";

const sourceNames: Record<string, string> = {
  APV: "Accounts Payable Voucher",
  ATS: "Advances to Suppliers",
  CA: "Cash Advance",
  CAME: "Cash Advance",
  JV: "Journal Voucher",
  PCR: "Petty Cash Replenishment",
  PCV: "Petty Cash Voucher",
  PO: "Purchase Order",
  RF: "Revolving Fund",
  RFR: "Revolving Fund Replenishment",
};

export function createDisbursementVoucherReferenceRows(values: DisbursementVoucherFormValues) {
  const references = new Set<string>();

  for (const entry of values.lineEntries) {
    const reference = entry.refId?.trim();
    if (reference) references.add(reference);
  }

  for (const reference of values.voucherReferenceNo.split(/[;,]/).map((value) => value.trim()).filter(Boolean)) {
    if (![...references].some((entry) => entry === reference || entry.endsWith(`:${reference}`))) {
      references.add(reference);
    }
  }

  const otherReference = values.invoiceReferenceNo.trim();
  return Array.from(references, (reference) => {
    const separator = reference.indexOf(":");
    const prefix = separator > 0 ? reference.slice(0, separator).toUpperCase() : "";
    return {
      moduleRefNo: reference,
      otherRefNo: references.size === 1 && otherReference && otherReference !== reference &&
        !reference.endsWith(`:${otherReference}`) ? otherReference : undefined,
      sourceModule:
        sourceNames[prefix] ||
        (values.referenceModule.trim() === "Employee Advance" ? "Cash Advance" : values.referenceModule.trim()) ||
        undefined,
    };
  });
}
