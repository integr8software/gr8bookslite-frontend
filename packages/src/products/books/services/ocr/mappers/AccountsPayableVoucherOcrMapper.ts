import { createAccountsPayableVoucherExpenseLine } from "@gr8books/frontend/products/books/data/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import type {
  AccountsPayableVoucherExpenseLine,
  AccountsPayableVoucherFormValues,
  AccountsPayableVoucherLookupParty,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import {
  canApplyOcrDate,
  formatOcrPartyAddress,
  mergeOcrGeneratedRows,
  parseOcrNumber,
  resolveOcrDocuments,
  roundOcrMoney,
} from "@gr8books/frontend/products/books/services/ocr/OcrMapperUtils";
import { normalizeDateToIso } from "@gr8books/frontend/shared/utils/date.util";

function isBlankExpenseLine(line: AccountsPayableVoucherExpenseLine): boolean {
  return (
    !line.expenseAccountId &&
    !line.expenseAccountCode &&
    !line.expenseType &&
    !line.particulars &&
    !line.partyCode &&
    Number(line.amount) === 0
  );
}

export function applyAccountsPayableVoucherOcr(
  currentValues: AccountsPayableVoucherFormValues,
  attachments: TransactionAttachment[],
  partyRecords: AccountsPayableVoucherLookupParty[] = [],
): AccountsPayableVoucherFormValues {
  const { ocrDocuments: allOcrDocs, scannedOcrDocuments: scannedOcrDocs } = resolveOcrDocuments(attachments);
  const manualExpenseLines = currentValues.expenseLines.filter((line) => !line.isOcrGenerated && !isBlankExpenseLine(line));
  const previousOcrAmount = roundOcrMoney(
    currentValues.expenseLines.filter((line) => line.isOcrGenerated).reduce((total, line) => total + Number(line.amount || 0), 0),
  );
  const currentAmount = roundOcrMoney(Number(currentValues.amount) || 0);
  const canRecomputeOcrAmount = currentAmount === 0 || currentAmount === previousOcrAmount;

  if (scannedOcrDocs.length === 0) {
    if (!currentValues.expenseLines.some((line) => line.isOcrGenerated)) return currentValues;
    return {
      ...currentValues,
      expenseLines: manualExpenseLines.length ? manualExpenseLines : [createAccountsPayableVoucherExpenseLine(1)],
    };
  }

  // Single OCR Document Rule (only when exactly 1 OCR document is attached)
  if (allOcrDocs.length === 1) {
    const doc = scannedOcrDocs[0];
    const fields = doc.ocrResult?.fields || {};
    const lineItems = doc.ocrResult?.lineItems || [];

    const nextValues = { ...currentValues, expenseLines: manualExpenseLines };

    // 1. Supplier Name / Party Matching
    const supplierField = fields.supplierName || fields.merchantName || fields.payeeName;
    const tinField = fields.tin;

    if (supplierField?.autoFillEligible && supplierField.value && !currentValues.partyName) {
      const rawSupplier = String(supplierField.value).trim();
      const rawTin = tinField?.value ? String(tinField.value).replace(/[^0-9]/g, "") : "";

      const matchedParty = partyRecords.find((party) => {
        if (rawTin && party.tin) {
          const partyTin = String(party.tin).replace(/[^0-9]/g, "");
          if (partyTin.length >= 9 && partyTin === rawTin) {
            return true;
          }
        }
        return party.name.toLowerCase() === rawSupplier.toLowerCase();
      });

      if (matchedParty) {
        nextValues.partyId = matchedParty.id;
        nextValues.partyCode = matchedParty.partyCodeNo;
        nextValues.partyName = matchedParty.name;
        if (!currentValues.address && matchedParty.address) {
          nextValues.address = formatOcrPartyAddress(matchedParty);
        }
        if (!currentValues.contactPerson && matchedParty.contactPerson) {
          nextValues.contactPerson = matchedParty.contactPerson;
        }
        if (!currentValues.contactNo && matchedParty.contactNo) {
          nextValues.contactNo = matchedParty.contactNo;
        }
      } else {
        nextValues.partyName = rawSupplier;
      }
    }

    // 2. Invoice / Reference Number
    const invoiceNumField = fields.invoiceNumber || fields.receiptNumber || fields.statementNumber;
    if (invoiceNumField?.autoFillEligible && invoiceNumField.value && !currentValues.referenceNo) {
      nextValues.referenceNo = String(invoiceNumField.value).trim();
    }

    // 3. Invoice Date -> Document Date
    const invoiceDateField = fields.invoiceDate || fields.statementDate || fields.receiptDate;
    if (invoiceDateField?.autoFillEligible && invoiceDateField.value && canApplyOcrDate(currentValues.documentDate)) {
      const dateStr = String(invoiceDateField.value).trim();
      const normalizedDate = normalizeDateToIso(dateStr);
      if (normalizedDate) {
        nextValues.documentDate = normalizedDate;
      }
    }

    // 4. Due Date
    const dueDateField = fields.dueDate;
    if (dueDateField?.autoFillEligible && dueDateField.value && canApplyOcrDate(currentValues.dueDate)) {
      const dateStr = String(dueDateField.value).trim();
      const normalizedDate = normalizeDateToIso(dateStr);
      if (normalizedDate) {
        nextValues.dueDate = normalizedDate;
      }
    }

    // 5. Total Amount
    const totalField = fields.totalAmount || fields.amountDue;
    const extractedTotal = parseOcrNumber(totalField?.value);

    if (totalField?.autoFillEligible && extractedTotal > 0) {
      if (canRecomputeOcrAmount) {
        nextValues.amount = roundOcrMoney(extractedTotal);
      }
    }

    // 6. Subtotal and VAT
    const subtotalVal = fields.subtotal?.value;
    const extractedSubtotal = parseOcrNumber(subtotalVal);

    const vatVal = fields.vatAmount?.value;
    const extractedVat = parseOcrNumber(vatVal);

    // 7. Line Items (Table) vs Single Expense Line
    if (lineItems.length > 0) {
      const ocrExpenseLines = lineItems.map((item, idx) => {
        const itemTotal =
          item.totalAmount !== undefined ? item.totalAmount : item.quantity && item.unitPrice ? item.quantity * item.unitPrice : 0;

        return createAccountsPayableVoucherExpenseLine(idx + 1, {
          particulars: item.itemDescription || "Extracted Expense Item",
          amount: roundOcrMoney(itemTotal),
          netAmount: roundOcrMoney(itemTotal),
          partyCode: nextValues.partyCode,
          partyName: nextValues.partyName,
          referenceNo: nextValues.referenceNo,
          sourceDocumentId: doc.id,
          sourceDocumentName: doc.name,
          isOcrGenerated: true,
        });
      });
      nextValues.expenseLines = mergeOcrGeneratedRows(manualExpenseLines, ocrExpenseLines);
    } else if (extractedTotal > 0) {
      const firstLine = manualExpenseLines[0];
      const isFirstLineEmpty = !firstLine || (!firstLine.amount && (!firstLine.particulars || firstLine.particulars.trim() === ""));

      if (isFirstLineEmpty) {
        nextValues.expenseLines = [
          createAccountsPayableVoucherExpenseLine(1, {
            particulars: nextValues.partyName ? `Invoice from ${nextValues.partyName}` : "Supplier Invoice",
            amount: roundOcrMoney(extractedTotal),
            netAmount: extractedSubtotal > 0 ? roundOcrMoney(extractedSubtotal) : roundOcrMoney(extractedTotal),
            vatAmount: extractedVat > 0 ? roundOcrMoney(extractedVat) : 0,
            partyCode: nextValues.partyCode,
            partyName: nextValues.partyName,
            referenceNo: nextValues.referenceNo,
            sourceDocumentId: doc.id,
            sourceDocumentName: doc.name,
            isOcrGenerated: true,
          }),
        ];
      }
    }

    return nextValues;
  }

  // Multiple OCR Documents Rule (> 1 OCR documents)
  // Header remains untouched / blank. Each scanned OCR document produces an expense line.
  const nextValues = { ...currentValues };
  const multiLines: AccountsPayableVoucherExpenseLine[] = scannedOcrDocs.map((doc, idx) => {
    const fields = doc.ocrResult?.fields || {};
    const supplier = fields.supplierName?.value || fields.merchantName?.value || fields.payeeName?.value || "";
    const invNo = fields.invoiceNumber?.value || fields.receiptNumber?.value || fields.statementNumber?.value || "";
    const totalVal = fields.totalAmount?.value || fields.amountDue?.value;
    const total = parseOcrNumber(totalVal);

    const subtotalVal = fields.subtotal?.value;
    const subtotal = parseOcrNumber(subtotalVal);

    const vatVal = fields.vatAmount?.value;
    const vat = parseOcrNumber(vatVal);

    const itemDescriptions = (doc.ocrResult?.lineItems || []).map((item) => item.itemDescription?.trim()).filter(Boolean);
    const itemsSummary = itemDescriptions.join(", ");

    const particularsParts = [itemsSummary || null, supplier ? String(supplier) : null, invNo ? `Inv: ${invNo}` : null].filter(Boolean);
    const particulars = particularsParts.length > 0 ? particularsParts.join(" - ") : doc.name;

    const rawSupplier = String(supplier).trim();
    const matchedParty = rawSupplier ? partyRecords.find((p) => p.name.toLowerCase() === rawSupplier.toLowerCase()) : undefined;

    return createAccountsPayableVoucherExpenseLine(idx + 1, {
      particulars,
      amount: roundOcrMoney(total),
      netAmount: subtotal > 0 ? roundOcrMoney(subtotal) : roundOcrMoney(total),
      vatAmount: vat > 0 ? roundOcrMoney(vat) : 0,
      totalAmountDue: roundOcrMoney(total),
      partyId: matchedParty?.id,
      partyCode: matchedParty ? matchedParty.partyCodeNo : "",
      partyName: rawSupplier,
      referenceNo: String(invNo),
      sourceDocumentId: doc.id,
      sourceDocumentName: doc.name,
      isOcrGenerated: true,
    });
  });

  nextValues.expenseLines = mergeOcrGeneratedRows(manualExpenseLines, multiLines);

  // Header amount equals sum of all OCR line entries
  const totalSum = nextValues.expenseLines.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  if (canRecomputeOcrAmount) {
    nextValues.amount = roundOcrMoney(totalSum);
  }

  return nextValues;
}
