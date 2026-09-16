import { createBlankCashVoucherLineEntry } from "@/app/src/data/modules/cash-disbursement/cash-voucher/CashVoucherData";
import type {
  CashVoucherFormValues,
  CashVoucherLineEntry,
  CashVoucherPartyDropdownOption,
} from "@/app/src/types/modules/cash-disbursement/cash-voucher/CashVoucherTypes";
import type { TransactionAttachment } from "@/app/src/types/shared/transaction-setup/TransactionAttachmentTypes";

export function applyCashVoucherOcr(
  currentValues: CashVoucherFormValues,
  attachments: TransactionAttachment[],
  partyOptions: CashVoucherPartyDropdownOption[] = [],
): CashVoucherFormValues {
  const allOcrDocs = attachments.filter((att) => att.purpose === "ocr");
  const scannedOcrDocs = allOcrDocs.filter(
    (att) =>
      (att.status === "scanned" || att.status === "needs_review") &&
      Boolean(att.ocrResult),
  );

  if (scannedOcrDocs.length === 0) {
    return currentValues;
  }

  // Single OCR Document Rule (only when exactly 1 OCR document is attached)
  if (allOcrDocs.length === 1) {
    const doc = scannedOcrDocs[0];
    const fields = doc.ocrResult?.fields || {};
    const lineItems = doc.ocrResult?.lineItems || [];

    const nextValues = { ...currentValues };

    // 1. Merchant / Payee
    const merchantField = fields.merchantName || fields.payeeName || fields.supplierName;
    if (merchantField?.autoFillEligible && merchantField.value && !currentValues.partyName) {
      const rawMerchant = String(merchantField.value).trim();
      const matchedParty = partyOptions.find(
        (p) =>
          p.label?.toLowerCase() === rawMerchant.toLowerCase() ||
          p.name?.toLowerCase() === rawMerchant.toLowerCase(),
      );
      if (matchedParty) {
        nextValues.partyCode = matchedParty.value;
        nextValues.partyName = matchedParty.name || matchedParty.label || rawMerchant;
      } else {
        nextValues.partyName = rawMerchant;
      }
    }

    // 2. Receipt Date
    const dateField = fields.receiptDate || fields.invoiceDate;
    if (dateField?.autoFillEligible && dateField.value) {
      const dateStr = String(dateField.value).trim();
      if (dateStr) {
        nextValues.voucherDate = dateStr;
      }
    }

    // 3. Total Amount
    const totalField = fields.totalAmount || fields.amount;
    const extractedTotal =
      typeof totalField?.value === "number"
        ? totalField.value
        : parseFloat(String(totalField?.value || 0));

    if (totalField?.autoFillEligible && extractedTotal > 0) {
      if (!currentValues.amount || Number(currentValues.amount) === 0) {
        nextValues.amount = extractedTotal.toFixed(2);
      }
    }

    // 4. Description / Remarks
    const descField = fields.description || fields.particulars;
    if (descField?.autoFillEligible && descField.value && !currentValues.remarks) {
      nextValues.remarks = String(descField.value).trim();
    }

    // 5. Line entries
    if (lineItems.length > 0) {
      nextValues.lineEntries = lineItems.map((item, idx) =>
        createBlankCashVoucherLineEntry({
          id: `ocr-line-${doc.id}-${idx + 1}`,
          particulars: item.itemDescription || "Extracted Expense Item",
          debit:
            item.totalAmount ||
            (item.quantity && item.unitPrice ? item.quantity * item.unitPrice : 0),
          partyCode: nextValues.partyCode,
          partyName: nextValues.partyName,
          status: "Pending",
        }),
      );
    } else if (extractedTotal > 0) {
      const existingFirst = currentValues.lineEntries[0];
      const shouldReplaceFirst =
        !existingFirst ||
        ((!existingFirst.debit || existingFirst.debit === 0) &&
          (!existingFirst.particulars || existingFirst.particulars.trim() === ""));

      if (shouldReplaceFirst) {
        nextValues.lineEntries = [
          createBlankCashVoucherLineEntry({
            id: `ocr-line-${doc.id}-1`,
            particulars: nextValues.remarks || String(merchantField?.value || "Expense Payment"),
            debit: extractedTotal,
            partyCode: nextValues.partyCode,
            partyName: nextValues.partyName,
            status: "Pending",
          }),
        ];
      }
    }

    return nextValues;
  }

  // Multiple OCR Documents Rule (> 1 OCR documents)
  // Header remains intact/untouched. Each OCR document produces a line entry row.
  const nextValues = { ...currentValues };
  const multiEntries: CashVoucherLineEntry[] = scannedOcrDocs.map((doc, idx) => {
    const fields = doc.ocrResult?.fields || {};
    const merchant = fields.merchantName?.value || fields.payeeName?.value || fields.supplierName?.value || "Receipt";
    const ref = fields.receiptNumber?.value || fields.invoiceNumber?.value || "";
    const desc = fields.description?.value || fields.particulars?.value || "";
    const totalVal = fields.totalAmount?.value || fields.amount?.value;
    const total = typeof totalVal === "number" ? totalVal : parseFloat(String(totalVal || 0));

    const parts = [merchant, ref ? `Ref: ${ref}` : null, desc].filter(Boolean);
    const particulars = parts.length > 0 ? parts.join(" - ") : doc.name;

    const matchedParty = partyOptions.find(
      (p) =>
        p.label?.toLowerCase() === String(merchant).toLowerCase() ||
        p.name?.toLowerCase() === String(merchant).toLowerCase(),
    );

    return createBlankCashVoucherLineEntry({
      id: `ocr-multi-${doc.id}-${idx + 1}`,
      particulars,
      debit: isNaN(total) ? 0 : total,
      partyCode: matchedParty ? matchedParty.value : "",
      partyName: String(merchant),
      status: "Pending",
    });
  });

  nextValues.lineEntries = multiEntries;

  // Header amount equals sum of all line entries
  const totalSum = multiEntries.reduce((acc, curr) => acc + (curr.debit || 0), 0);
  nextValues.amount = totalSum.toFixed(2);

  return nextValues;
}
