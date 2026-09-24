import { createAccountsPayableVoucherExpenseLine } from "@/app/src/data/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherData";
import type {
  AccountsPayableVoucherExpenseLine,
  AccountsPayableVoucherFormValues,
  AccountsPayableVoucherLookupParty,
} from "@/app/src/types/modules/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { TransactionAttachment } from "@/app/src/types/shared/transaction-setup/TransactionAttachmentTypes";

function formatPartyLookupAddress(party: AccountsPayableVoucherLookupParty): string {
  const address = party.addresses?.find((a) => a.isDefault) ?? party.addresses?.[0] ?? party.address;
  if (!address) return "";
  return [
    address.addressLine1,
    address.addressLine2,
    address.barangay,
    address.cityMunicipality,
    address.province,
    address.region,
  ]
    .map((part) => (part ? part.trim() : ""))
    .filter(Boolean)
    .join(", ");
}

export function applyAccountsPayableVoucherOcr(
  currentValues: AccountsPayableVoucherFormValues,
  attachments: TransactionAttachment[],
  partyRecords: AccountsPayableVoucherLookupParty[] = [],
): AccountsPayableVoucherFormValues {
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
          nextValues.address = formatPartyLookupAddress(matchedParty);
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
    if (invoiceDateField?.autoFillEligible && invoiceDateField.value) {
      const dateStr = String(invoiceDateField.value).trim();
      if (dateStr) {
        nextValues.documentDate = dateStr;
      }
    }

    // 4. Due Date
    const dueDateField = fields.dueDate;
    if (dueDateField?.autoFillEligible && dueDateField.value) {
      const dateStr = String(dueDateField.value).trim();
      if (dateStr) {
        nextValues.dueDate = dateStr;
      }
    }

    // 5. Total Amount
    const totalField = fields.totalAmount || fields.amountDue;
    const extractedTotal =
      typeof totalField?.value === "number"
        ? totalField.value
        : parseFloat(String(totalField?.value || 0));

    if (totalField?.autoFillEligible && extractedTotal > 0) {
      if (!currentValues.amount || currentValues.amount === 0) {
        nextValues.amount = extractedTotal;
      }
    }

    // 6. Subtotal and VAT
    const subtotalVal = fields.subtotal?.value;
    const extractedSubtotal =
      typeof subtotalVal === "number" ? subtotalVal : parseFloat(String(subtotalVal || 0));

    const vatVal = fields.vatAmount?.value;
    const extractedVat = typeof vatVal === "number" ? vatVal : parseFloat(String(vatVal || 0));

    // 7. Line Items (Table) vs Single Expense Line
    if (lineItems.length > 0) {
      nextValues.expenseLines = lineItems.map((item, idx) => {
        const itemTotal =
          item.totalAmount !== undefined
            ? item.totalAmount
            : item.quantity && item.unitPrice
              ? item.quantity * item.unitPrice
              : 0;

        return createAccountsPayableVoucherExpenseLine(idx + 1, {
          particulars: item.itemDescription || "Extracted Expense Item",
          amount: itemTotal,
          netAmount: itemTotal,
          partyCode: nextValues.partyCode,
          partyName: nextValues.partyName,
          referenceNo: nextValues.referenceNo,
        });
      });
    } else if (extractedTotal > 0) {
      const firstLine = currentValues.expenseLines[0];
      const isFirstLineEmpty =
        !firstLine || (!firstLine.amount && (!firstLine.particulars || firstLine.particulars.trim() === ""));

      if (isFirstLineEmpty) {
        nextValues.expenseLines = [
          createAccountsPayableVoucherExpenseLine(1, {
            particulars: nextValues.partyName ? `Invoice from ${nextValues.partyName}` : "Supplier Invoice",
            amount: extractedTotal,
            netAmount: !isNaN(extractedSubtotal) && extractedSubtotal > 0 ? extractedSubtotal : extractedTotal,
            vatAmount: !isNaN(extractedVat) && extractedVat > 0 ? extractedVat : 0,
            partyCode: nextValues.partyCode,
            partyName: nextValues.partyName,
            referenceNo: nextValues.referenceNo,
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
    const total = typeof totalVal === "number" ? totalVal : parseFloat(String(totalVal || 0));

    const subtotalVal = fields.subtotal?.value;
    const subtotal = typeof subtotalVal === "number" ? subtotalVal : parseFloat(String(subtotalVal || 0));

    const vatVal = fields.vatAmount?.value;
    const vat = typeof vatVal === "number" ? vatVal : parseFloat(String(vatVal || 0));

    const itemDescriptions = (doc.ocrResult?.lineItems || [])
      .map((item) => item.itemDescription?.trim())
      .filter(Boolean);
    const itemsSummary = itemDescriptions.join(", ");

    const particularsParts = [
      itemsSummary || null,
      supplier ? String(supplier) : null,
      invNo ? `Inv: ${invNo}` : null,
    ].filter(Boolean);
    const particulars = particularsParts.length > 0 ? particularsParts.join(" - ") : doc.name;

    const rawSupplier = String(supplier).trim();
    const matchedParty = rawSupplier
      ? partyRecords.find((p) => p.name.toLowerCase() === rawSupplier.toLowerCase())
      : undefined;

    return createAccountsPayableVoucherExpenseLine(idx + 1, {
      particulars,
      amount: isNaN(total) ? 0 : total,
      netAmount: !isNaN(subtotal) && subtotal > 0 ? subtotal : isNaN(total) ? 0 : total,
      vatAmount: !isNaN(vat) && vat > 0 ? vat : 0,
      totalAmountDue: isNaN(total) ? 0 : total,
      partyId: matchedParty?.id,
      partyCode: matchedParty ? matchedParty.partyCodeNo : "",
      partyName: rawSupplier,
      referenceNo: String(invNo),
    });
  });

  nextValues.expenseLines = multiLines;

  // Header amount equals sum of all OCR line entries
  const totalSum = multiLines.reduce((acc, curr) => acc + (curr.amount || 0), 0);
  nextValues.amount = totalSum;

  return nextValues;
}
