import { createBlankCashVoucherLineEntry } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/CashVoucherData";
import type {
  CashVoucherFormValues,
  CashVoucherLineEntry,
  CashVoucherPartyDropdownOption,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import {
  canApplyOcrDate,
  mergeOcrGeneratedRows,
  parseOcrNumber,
  resolveOcrDocuments,
  roundOcrMoney,
} from "@gr8books/frontend/products/books/services/ocr/OcrMapperUtils";
import { normalizeDateToIso } from "@gr8books/frontend/shared/utils/date.util";

function isBlankLineEntry(entry: CashVoucherLineEntry): boolean {
  return !entry.accountCode && !entry.accountName && !entry.particulars && Number(entry.debit) === 0 && Number(entry.credit) === 0;
}

export function applyCashVoucherOcr(
  currentValues: CashVoucherFormValues,
  attachments: TransactionAttachment[],
  partyOptions: CashVoucherPartyDropdownOption[] = [],
): CashVoucherFormValues {
  const { ocrDocuments: allOcrDocs, scannedOcrDocuments: scannedOcrDocs } = resolveOcrDocuments(attachments);
  const manualLineEntries = currentValues.lineEntries.filter((entry) => !entry.isOcrGenerated && !isBlankLineEntry(entry));
  const previousOcrAmount = roundOcrMoney(
    currentValues.lineEntries.filter((entry) => entry.isOcrGenerated).reduce((total, entry) => total + Number(entry.debit || 0), 0),
  );
  const currentAmount = roundOcrMoney(parseOcrNumber(currentValues.amount));
  const canRecomputeOcrAmount = currentAmount === 0 || currentAmount === previousOcrAmount;

  if (scannedOcrDocs.length === 0) {
    if (!currentValues.lineEntries.some((entry) => entry.isOcrGenerated)) return currentValues;
    return { ...currentValues, lineEntries: manualLineEntries.length ? manualLineEntries : [createBlankCashVoucherLineEntry()] };
  }

  // Single OCR Document Rule (only when exactly 1 OCR document is attached)
  if (allOcrDocs.length === 1) {
    const doc = scannedOcrDocs[0];
    const fields = doc.ocrResult?.fields || {};
    const lineItems = doc.ocrResult?.lineItems || [];

    const nextValues = { ...currentValues, lineEntries: manualLineEntries };

    // 1. Merchant / Payee
    const merchantField = fields.merchantName || fields.payeeName || fields.supplierName;
    if (merchantField?.autoFillEligible && merchantField.value && !currentValues.partyName) {
      const rawMerchant = String(merchantField.value).trim();
      const matchedParty = partyOptions.find(
        (p) => p.label?.toLowerCase() === rawMerchant.toLowerCase() || p.name?.toLowerCase() === rawMerchant.toLowerCase(),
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
    if (dateField?.autoFillEligible && dateField.value && canApplyOcrDate(currentValues.voucherDate)) {
      const dateStr = String(dateField.value).trim();
      const normalizedDate = normalizeDateToIso(dateStr);
      if (normalizedDate) {
        nextValues.voucherDate = normalizedDate;
      }
    }

    // 3. Total Amount
    const totalField = fields.totalAmount || fields.amount;
    const extractedTotal = parseOcrNumber(totalField?.value);

    if (totalField?.autoFillEligible && extractedTotal > 0) {
      if (canRecomputeOcrAmount) {
        nextValues.amount = roundOcrMoney(extractedTotal).toFixed(2);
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
          debit: roundOcrMoney(item.totalAmount || (item.quantity && item.unitPrice ? item.quantity * item.unitPrice : 0)),
          partyCode: nextValues.partyCode,
          partyName: nextValues.partyName,
          sourceDocumentId: doc.id,
          sourceDocumentName: doc.name,
          isOcrGenerated: true,
        }),
      );
      nextValues.lineEntries = mergeOcrGeneratedRows(manualLineEntries, nextValues.lineEntries);
    } else if (extractedTotal > 0) {
      const existingFirst = manualLineEntries[0];
      const shouldReplaceFirst =
        !existingFirst ||
        ((!existingFirst.debit || existingFirst.debit === 0) && (!existingFirst.particulars || existingFirst.particulars.trim() === ""));

      if (shouldReplaceFirst) {
        nextValues.lineEntries = [
          createBlankCashVoucherLineEntry({
            id: `ocr-line-${doc.id}-1`,
            particulars: nextValues.remarks || String(merchantField?.value || "Expense Payment"),
            debit: roundOcrMoney(extractedTotal),
            partyCode: nextValues.partyCode,
            partyName: nextValues.partyName,
            sourceDocumentId: doc.id,
            sourceDocumentName: doc.name,
            isOcrGenerated: true,
          }),
        ];
        nextValues.lineEntries = mergeOcrGeneratedRows(manualLineEntries, nextValues.lineEntries);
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
    const total = parseOcrNumber(totalVal);

    const parts = [merchant, ref ? `Ref: ${ref}` : null, desc].filter(Boolean);
    const particulars = parts.length > 0 ? parts.join(" - ") : doc.name;

    const matchedParty = partyOptions.find(
      (p) => p.label?.toLowerCase() === String(merchant).toLowerCase() || p.name?.toLowerCase() === String(merchant).toLowerCase(),
    );

    return createBlankCashVoucherLineEntry({
      id: `ocr-multi-${doc.id}-${idx + 1}`,
      particulars,
      debit: roundOcrMoney(total),
      partyCode: matchedParty ? matchedParty.value : "",
      partyName: String(merchant),
      sourceDocumentId: doc.id,
      sourceDocumentName: doc.name,
      isOcrGenerated: true,
    });
  });

  nextValues.lineEntries = mergeOcrGeneratedRows(manualLineEntries, multiEntries);

  // Header amount equals sum of all line entries
  const totalSum = nextValues.lineEntries.reduce((acc, curr) => acc + (curr.debit || 0), 0);
  if (canRecomputeOcrAmount) {
    nextValues.amount = roundOcrMoney(totalSum).toFixed(2);
  }

  return nextValues;
}
