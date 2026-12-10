import { calculateRevolvingFundItemTaxFields, createBlankRevolvingFundItem } from "@gr8books/frontend/products/books/data/cash-disbursements/revolving-fund/RevolvingFundData";
import type { PettyCashVoucherCopyDocument } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherCopyFromData";
import type { RevolvingFundFormValues, RevolvingFundItem } from "@gr8books/frontend/products/books/types/cash-disbursements/revolving-fund/RevolvingFundTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";

export const RevolvingFundCopySources = ["Request For Payment", "Accounts Payable Voucher", "Cash Advance"] as const;
export type RevolvingFundCopyDocument = Omit<PettyCashVoucherCopyDocument, "source"> & {
  source: (typeof RevolvingFundCopySources)[number];
};

export function toRevolvingFundCopyRecord(document: RevolvingFundCopyDocument): AppCopyFromRecord {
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

export function applyRevolvingFundCopyDocuments(
  current: RevolvingFundFormValues,
  documents: RevolvingFundCopyDocument[],
  taxCodes: AlphanumericTaxCode[] = [],
): RevolvingFundFormValues {
  if (!documents.length) return current;
  const first = documents[0];
  const copiedItems = documents.flatMap((document) => {
    const lines = document.lines?.filter((line) => line.amount > 0) ?? [];
    const sourceLines = lines.length ? lines : [{ amount: document.amount, particulars: document.remarks || document.sourceNo }];
    return sourceLines.map((line): RevolvingFundItem => {
      const amount = Math.max(Number(line.amount) || 0, 0).toFixed(2);
      const vatType = line.vatType?.trim() ?? "";
      const ewtCode = line.atcCode?.trim() ?? "";
      const atcTreatment = ewtCode ? "Inclusive" : "None";
      return {
        ...createBlankRevolvingFundItem(),
        copyFromReference: `${document.source}:${document.id}`,
        ...calculateRevolvingFundItemTaxFields(amount, vatType, ewtCode, taxCodes, atcTreatment),
        amount,
        vatType,
        ewtCode,
        atcTreatment,
        date: document.documentDate,
        disbursementType: line.disbursementType || document.source,
        type: line.disbursementType || document.source,
        supplierCode: line.supplierCode || document.partyCode,
        supplierName: line.supplierName || document.partyName,
        particulars: line.particulars || document.remarks || document.sourceNo,
        responsibilityCenterCode: line.responsibilityCenterCode || document.responsibilityCenterCode || "",
        responsibilityCenterName: line.responsibilityCenterName || document.responsibilityCenterName || "",
      };
    });
  });
  const existingItems = current.items.filter((item) =>
    item.disbursementType.trim() || item.supplierName.trim() || Number(item.amount) > 0 ||
    (item.particulars.trim() && item.particulars.trim() !== current.remarks.trim()),
  );
  const hasContent = Boolean(current.partyCode || current.partyName || existingItems.length);
  return {
    ...current,
    partyCode: current.partyCode || first.partyCode,
    partyName: current.partyName || first.partyName,
    currency: hasContent ? current.currency : first.currency || current.currency,
    exchangeRate: hasContent ? current.exchangeRate : String(first.exchangeRate || current.exchangeRate),
    projectCode: current.projectCode || first.projectCode || "",
    projectName: current.projectName || first.projectName || "",
    responsibilityCenterCode: current.responsibilityCenterCode || first.responsibilityCenterCode || "",
    responsibilityCenter: current.responsibilityCenter || first.responsibilityCenterName || "",
    remarks: current.remarks || documents.map((document) => document.remarks).filter(Boolean).join("; ").slice(0, 500),
    items: [...existingItems, ...copiedItems],
  };
}
