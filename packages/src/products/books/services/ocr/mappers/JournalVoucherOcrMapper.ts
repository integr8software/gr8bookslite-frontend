import { calculateJournalVoucherDetailAmounts, createJournalVoucherDetail } from "@gr8books/frontend/products/books/data/general-journal/journal-voucher/JournalVoucherData";
import { canApplyOcrDate, parseOcrNumber, resolveOcrDocuments, roundOcrMoney } from "@gr8books/frontend/products/books/services/ocr/OcrMapperUtils";
import type { JournalVoucherFormValues, JournalVoucherSourceDetail } from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import { normalizeDateToIso } from "@gr8books/frontend/shared/utils/date.util";

const OcrDetailPrefix = "ocr-jv-";

export function applyJournalVoucherOcr(current: JournalVoucherFormValues, attachments: TransactionAttachment[]): JournalVoucherFormValues {
  const { ocrDocuments, scannedOcrDocuments } = resolveOcrDocuments(attachments);
  // Stable detail IDs retain OCR ownership through saving, rescanning and removal.
  const manualDetails = current.sourceDetails.filter((detail) => !detail.id?.startsWith(OcrDetailPrefix));
  const generatedDetails: JournalVoucherSourceDetail[] = [];
  const next = { ...current, attachments };

  for (const doc of scannedOcrDocuments) {
    const fields = doc.ocrResult?.fields ?? {};
    const eligibleValue = (...keys: string[]) => {
      const field = keys.map((key) => fields[key]).find((candidate) => candidate?.autoFillEligible && candidate.value !== null && candidate.value !== "");
      return field?.value;
    };
    const partyName = String(eligibleValue("partyName", "supplierName", "merchantName", "payeeName") ?? "").trim();
    const referenceNo = String(eligibleValue("referenceNumber", "invoiceNumber", "receiptNumber") ?? "").trim();
    const particulars = String(eligibleValue("particulars", "description", "remarks") ?? "").trim();
    if (ocrDocuments.length === 1) {
      const date = eligibleValue("documentDate", "invoiceDate", "receiptDate");
      if (date && canApplyOcrDate(current.documentDate)) next.documentDate = normalizeDateToIso(String(date)) || current.documentDate;
      if (!current.remarks && particulars) next.remarks = particulars;
    }

    const lineItems = doc.ocrResult?.lineItems ?? [];
    const rows = lineItems.length
      ? lineItems.map((item) => ({
          particulars: item.itemDescription || particulars || doc.name,
          amount: roundOcrMoney(item.totalAmount ?? (Number(item.quantity ?? 1) * Number(item.unitPrice ?? 0))),
        }))
      : [{ particulars: particulars || doc.name, amount: roundOcrMoney(parseOcrNumber(eligibleValue("grossAmount", "totalAmount", "amountDue", "amount"))) }];

    rows.forEach((row, index) => {
      if (!row.amount && !partyName && !referenceNo && !particulars && !lineItems.length) return;
      // Account and tax selections remain manual, using the normal detail controls.
      const id = `${OcrDetailPrefix}${doc.id}-${index + 1}`;
      const detail = createJournalVoucherDetail({
        ...current.sourceDetails.find((candidate) => candidate.id === id),
        id,
        partyName,
        referenceNo,
        particulars: row.particulars,
      });
      generatedDetails.push({ ...detail, ...calculateJournalVoucherDetailAmounts(detail, row.amount) });
    });
  }

  const retainedDetails = generatedDetails.length ? manualDetails.filter((detail) =>
    detail.source !== "JV" || detail.accountCode || detail.maintenanceTypeId || detail.partyName?.trim() ||
    detail.referenceNo?.trim() || Number(detail.grossAmount) ||
    (detail.particulars.trim() && detail.particulars.trim() !== current.remarks.trim()),
  ) : manualDetails;
  next.sourceDetails = [...retainedDetails, ...generatedDetails];
  if (!next.sourceDetails.length) next.sourceDetails = [createJournalVoucherDetail({ particulars: next.remarks })];
  return next;
}
