import {
  createBlankPurchaseOrderItem,
  recalculatePurchaseOrderItem,
} from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type { PurchaseOrderFormValues, PurchaseOrderItem } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import {
  canApplyOcrDate,
  formatOcrPartyAddress,
  parseOcrNumber,
  resolveOcrDocuments,
  roundOcrMoney,
} from "@gr8books/frontend/products/books/services/ocr/OcrMapperUtils";
import { normalizeDateToIso } from "@gr8books/frontend/shared/utils/date.util";

function isBlankPurchaseOrderItem(item: PurchaseOrderItem): boolean {
  return !item.itemId && !item.itemCode && !item.barcode && (!item.itemName || item.itemName.trim() === "") && Number(item.cost) === 0;
}

export function applyPurchaseOrderOcr(
  currentValues: PurchaseOrderFormValues,
  attachments: TransactionAttachment[],
  partyRecords: PartyInformationRecord[] = [],
): PurchaseOrderFormValues {
  const { ocrDocuments: allOcrDocs, scannedOcrDocuments: scannedOcrDocs } = resolveOcrDocuments(attachments);

  const activeOcrDocIds = new Set(scannedOcrDocs.map((doc) => doc.id));

  // 1. Source Traceability & Removal:
  // Retain manual rows, and only keep OCR rows whose source document is still actively scanned
  const preservedManualRows = currentValues.items.filter((item) => !item.isOcrGenerated);

  if (scannedOcrDocs.length === 0) {
    const nextItems = currentValues.items.filter((item) => {
      return !item.isOcrGenerated || Boolean(item.sourceDocumentId && activeOcrDocIds.has(item.sourceDocumentId));
    });

    return {
      ...currentValues,
      items: nextItems.length > 0 ? nextItems : [createBlankPurchaseOrderItem()],
    };
  }

  // 2. SINGLE OCR DOCUMENT RULE (exactly 1 OCR document configured)
  if (allOcrDocs.length === 1) {
    const doc = scannedOcrDocs[0];
    const fields = doc.ocrResult?.fields || {};
    const lineItems = doc.ocrResult?.lineItems || [];

    const nextValues = { ...currentValues };

    // A. Supplier / Vendor Matching (Header)
    const supplierField = fields.supplierName || fields.vendorName || fields.merchantName || fields.payeeName;
    const tinField = fields.tin;

    if (supplierField?.autoFillEligible && supplierField.value && !currentValues.vceName) {
      const rawSupplier = String(supplierField.value).trim();
      const rawTin = tinField?.value ? String(tinField.value).replace(/[^0-9]/g, "") : "";

      const matchedParty = partyRecords.find((party) => {
        if (rawTin && party.tin) {
          const partyTin = String(party.tin).replace(/[^0-9]/g, "");
          if (partyTin.length >= 9 && partyTin === rawTin) {
            return true;
          }
        }
        const nameCandidates = [party.partyName, party.tradeName, getPartyDisplayName(party)]
          .filter(Boolean)
          .map((n) => String(n).toLowerCase());

        return nameCandidates.includes(rawSupplier.toLowerCase());
      });

      if (matchedParty) {
        nextValues.partyId = matchedParty.id;
        nextValues.vceCode = matchedParty.partyCodeNo;
        nextValues.vceName = matchedParty.partyName || getPartyDisplayName(matchedParty) || rawSupplier;

        if (!currentValues.address) {
          nextValues.address = formatOcrPartyAddress(matchedParty);
        }
        if (!currentValues.termsOfPayment && matchedParty.termName) {
          nextValues.termId = matchedParty.termId ?? "";
          nextValues.termsOfPayment = matchedParty.termName;
        }
      } else {
        // Master-data safety: never assign raw string to partyId or party code
        nextValues.vceName = rawSupplier;
      }
    }

    // B. Order / Document Date (Header)
    const docDateField = fields.documentDate || fields.invoiceDate || fields.receiptDate || fields.date;
    if (docDateField?.autoFillEligible && docDateField.value && canApplyOcrDate(currentValues.documentDate)) {
      const dateStr = String(docDateField.value).trim();
      const normalizedDate = normalizeDateToIso(dateStr);
      if (normalizedDate) {
        nextValues.documentDate = normalizedDate;
      }
    }

    // C. Expected Delivery Date (Header)
    const deliveryDateField = fields.deliveryDate || fields.dueDate;
    if (deliveryDateField?.autoFillEligible && deliveryDateField.value && canApplyOcrDate(currentValues.deliveryDate)) {
      const dateStr = String(deliveryDateField.value).trim();
      const normalizedDate = normalizeDateToIso(dateStr);
      if (normalizedDate) {
        nextValues.deliveryDate = normalizedDate;
      }
    }

    // D. Remarks (Header)
    const remarksField = fields.remarks || fields.particulars || fields.description;
    if (remarksField?.autoFillEligible && remarksField.value && !currentValues.remarks) {
      nextValues.remarks = String(remarksField.value).trim();
    }

    // E. Line Items (Detail)
    const totalVal = fields.totalAmount?.value || fields.amountDue?.value;
    const extractedTotal = parseOcrNumber(totalVal);

    let generatedRows: PurchaseOrderItem[] = [];

    const vatInclusiveStr = nextValues.vatInclusiveMode === "VAT Ex" ? "False" : "True";

    if (lineItems.length > 0) {
      generatedRows = lineItems.map((item, idx) => {
        const itemCost =
          item.unitPrice !== undefined
            ? item.unitPrice
            : item.quantity && item.totalAmount
              ? item.totalAmount / item.quantity
              : (item.totalAmount ?? 0);

        const row = createBlankPurchaseOrderItem({
          id: `ocr-po-item-${doc.id}-${idx + 1}`,
          itemId: "", // MASTER-DATA SAFETY: never put text in ID!
          itemCode: "",
          barcode: "",
          itemName: item.itemDescription || "Extracted PO Item",
          uom: "",
          quantity: item.quantity && item.quantity > 0 ? item.quantity : 1,
          cost: roundOcrMoney(itemCost),
          vatable: "True",
          vatInclusive: vatInclusiveStr,
          sourceDocumentId: doc.id,
          sourceDocumentName: doc.name,
          isOcrGenerated: true,
        });

        return recalculatePurchaseOrderItem(row);
      });
    } else if (extractedTotal > 0) {
      const row = createBlankPurchaseOrderItem({
        id: `ocr-po-item-${doc.id}-1`,
        itemId: "",
        itemCode: "",
        barcode: "",
        itemName: nextValues.vceName ? `Supplies from ${nextValues.vceName}` : "Extracted Supplies",
        uom: "",
        quantity: 1,
        cost: roundOcrMoney(extractedTotal),
        vatable: "True",
        vatInclusive: vatInclusiveStr,
        sourceDocumentId: doc.id,
        sourceDocumentName: doc.name,
        isOcrGenerated: true,
      });

      generatedRows = [recalculatePurchaseOrderItem(row)];
    }

    // Preserve non-empty manual rows; replace if only a single blank item exists
    const hasMeaningfulManualRows = preservedManualRows.some((row) => !isBlankPurchaseOrderItem(row));

    nextValues.items = hasMeaningfulManualRows
      ? [...preservedManualRows.filter((r) => !isBlankPurchaseOrderItem(r)), ...generatedRows]
      : generatedRows.length > 0
        ? generatedRows
        : preservedManualRows;

    return nextValues;
  }

  // 3. MULTIPLE OCR DOCUMENTS RULE (more than 1 OCR document configured)
  // Header remains untouched / blank / manual.
  // Each scanned OCR document produces detail row(s).
  const nextValues = { ...currentValues };
  const vatInclusiveStr = nextValues.vatInclusiveMode === "VAT Ex" ? "False" : "True";

  const multiOcrRows: PurchaseOrderItem[] = [];

  for (const doc of scannedOcrDocs) {
    const fields = doc.ocrResult?.fields || {};
    const lineItems = doc.ocrResult?.lineItems || [];
    const supplier = fields.supplierName?.value || fields.vendorName?.value || fields.merchantName?.value || fields.payeeName?.value || "";
    const totalVal = fields.totalAmount?.value || fields.amountDue?.value;
    const total = parseOcrNumber(totalVal);

    if (lineItems.length > 0) {
      lineItems.forEach((item, idx) => {
        const itemCost =
          item.unitPrice !== undefined
            ? item.unitPrice
            : item.quantity && item.totalAmount
              ? item.totalAmount / item.quantity
              : (item.totalAmount ?? 0);

        const row = createBlankPurchaseOrderItem({
          id: `ocr-po-multi-${doc.id}-${idx + 1}`,
          itemId: "",
          itemCode: "",
          barcode: "",
          itemName: item.itemDescription || "Extracted PO Item",
          uom: "",
          quantity: item.quantity && item.quantity > 0 ? item.quantity : 1,
          cost: roundOcrMoney(itemCost),
          vatable: "True",
          vatInclusive: vatInclusiveStr,
          sourceDocumentId: doc.id,
          sourceDocumentName: doc.name,
          isOcrGenerated: true,
        });

        multiOcrRows.push(recalculatePurchaseOrderItem(row));
      });
    } else {
      const parts = [supplier ? String(supplier) : null, fields.documentDate?.value ? `Date: ${fields.documentDate.value}` : null].filter(
        Boolean,
      );

      const itemName = parts.length > 0 ? parts.join(" - ") : doc.name;

      const row = createBlankPurchaseOrderItem({
        id: `ocr-po-multi-${doc.id}-1`,
        itemId: "",
        itemCode: "",
        barcode: "",
        itemName,
        uom: "",
        quantity: 1,
        cost: roundOcrMoney(total),
        vatable: "True",
        vatInclusive: vatInclusiveStr,
        sourceDocumentId: doc.id,
        sourceDocumentName: doc.name,
        isOcrGenerated: true,
      });

      multiOcrRows.push(recalculatePurchaseOrderItem(row));
    }
  }

  const hasMeaningfulManualRows = preservedManualRows.some((row) => !isBlankPurchaseOrderItem(row));

  nextValues.items = hasMeaningfulManualRows
    ? [...preservedManualRows.filter((r) => !isBlankPurchaseOrderItem(r)), ...multiOcrRows]
    : multiOcrRows.length > 0
      ? multiOcrRows
      : [createBlankPurchaseOrderItem()];

  return nextValues;
}
