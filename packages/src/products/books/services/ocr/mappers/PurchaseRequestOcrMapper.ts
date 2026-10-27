import { createPurchaseRequestId, emptyPurchaseRequestItem } from "@gr8books/frontend/products/books/data/purchasing/purchase-request/PurchaseRequestData";
import { getPartyDisplayName } from "@gr8books/frontend/products/books/data/party-management/PartyManagementData";
import { getDefaultPartyPurchaseType } from "@gr8books/frontend/products/books/data/party-management/PartyPurchaseTypeData";
import type { PartyInformationRecord } from "@gr8books/frontend/products/books/types/party-management/PartyManagementTypes";
import type {
  PurchaseRequestFormValues,
  PurchaseRequestItem,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import {
  canApplyOcrDate,
  formatOcrPartyAddress,
  parseOcrNumber,
  resolveOcrDocuments,
  roundOcrMoney,
} from "@gr8books/frontend/products/books/services/ocr/OcrMapperUtils";
import { normalizeDateToIso } from "@gr8books/frontend/shared/utils/date.util";

function isBlankPurchaseRequestItem(item: PurchaseRequestItem): boolean {
  return (
    !item.itemId && !item.itemCode && !item.barcode && (!item.description || item.description.trim() === "") && Number(item.cost) === 0
  );
}

export function applyPurchaseRequestOcr(
  currentValues: PurchaseRequestFormValues,
  attachments: TransactionAttachment[],
  partyRecords: PartyInformationRecord[] = [],
): PurchaseRequestFormValues {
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
      items: nextItems.length > 0 ? nextItems : [{ ...emptyPurchaseRequestItem, id: createPurchaseRequestId("item") }],
    };
  }

  // 2. SINGLE OCR DOCUMENT RULE (exactly 1 OCR document configured)
  if (allOcrDocs.length === 1) {
    const doc = scannedOcrDocs[0];
    const fields = doc.ocrResult?.fields || {};
    const lineItems = doc.ocrResult?.lineItems || [];

    const nextValues = { ...currentValues };

    // A. Supplier / Party Matching (Header)
    const supplierField = fields.supplierName || fields.merchantName || fields.payeeName;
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
        nextValues.vceCode = matchedParty.partyCodeNo;
        nextValues.vceName = matchedParty.partyName || getPartyDisplayName(matchedParty) || rawSupplier;
        if (!currentValues.vendorAddress) {
          nextValues.vendorAddress = formatOcrPartyAddress(matchedParty);
        }
        if (!currentValues.purchaseType && matchedParty.purchaseType) {
          nextValues.purchaseType = Array.isArray(matchedParty.purchaseType)
            ? getDefaultPartyPurchaseType(matchedParty.purchaseType)
            : String(matchedParty.purchaseType);
        }
        if (!currentValues.responsibilityCenterId && matchedParty.defaultResponsibilityCenterId) {
          nextValues.responsibilityCenterId = matchedParty.defaultResponsibilityCenterId;
          nextValues.responsibilityCenter = matchedParty.defaultResponsibilityCenterName ?? "";
        }
      } else {
        // Master-data safety: never assign raw string to party code / ID
        nextValues.vceName = rawSupplier;
      }
    }

    // B. PR Date (Header)
    const prDateField = fields.prDate || fields.invoiceDate || fields.receiptDate;
    if (prDateField?.autoFillEligible && prDateField.value && canApplyOcrDate(currentValues.prDate)) {
      const dateStr = String(prDateField.value).trim();
      const normalizedDate = normalizeDateToIso(dateStr);
      if (normalizedDate) {
        nextValues.prDate = normalizedDate;
      }
    }

    // C. Remarks (Header)
    const remarksField = fields.remarks || fields.particulars || fields.description;
    if (remarksField?.autoFillEligible && remarksField.value && !currentValues.remarks) {
      nextValues.remarks = String(remarksField.value).trim();
    }

    // D. Item Rows (Detail)
    const totalVal = fields.totalAmount?.value || fields.amountDue?.value;
    const extractedTotal = parseOcrNumber(totalVal);

    let generatedRows: PurchaseRequestItem[] = [];

    if (lineItems.length > 0) {
      generatedRows = lineItems.map((item, idx) => {
        const itemCost =
          item.unitPrice !== undefined
            ? item.unitPrice
            : item.quantity && item.totalAmount
              ? item.totalAmount / item.quantity
              : (item.totalAmount ?? 0);

        return {
          id: `ocr-pr-item-${doc.id}-${idx + 1}`,
          itemId: "", // MASTER-DATA SAFETY: never put text in ID!
          serviceMaintenanceId: "",
          itemCode: "",
          barcode: "",
          description: item.itemDescription || "Extracted PR Item",
          uom: "",
          quantity: item.quantity && item.quantity > 0 ? item.quantity : 1,
          lotNo: "",
          expiryDate: "",
          cost: roundOcrMoney(itemCost),
          vatInclusive: nextValues.vatInclusive,
          responsibilityCenterId: nextValues.responsibilityCenterId || "",
          responsibilityCenter: nextValues.responsibilityCenter || "",
          sourceDocumentId: doc.id,
          sourceDocumentName: doc.name,
          isOcrGenerated: true,
        };
      });
    } else if (extractedTotal > 0) {
      generatedRows = [
        {
          id: `ocr-pr-item-${doc.id}-1`,
          itemId: "",
          serviceMaintenanceId: "",
          itemCode: "",
          barcode: "",
          description: nextValues.vceName ? `Supplies from ${nextValues.vceName}` : "Extracted Supplies",
          uom: "",
          quantity: 1,
          lotNo: "",
          expiryDate: "",
          cost: roundOcrMoney(extractedTotal),
          vatInclusive: nextValues.vatInclusive,
          responsibilityCenterId: nextValues.responsibilityCenterId || "",
          responsibilityCenter: nextValues.responsibilityCenter || "",
          sourceDocumentId: doc.id,
          sourceDocumentName: doc.name,
          isOcrGenerated: true,
        },
      ];
    }

    // Preserve non-empty manual rows; replace if only a single blank item exists
    const hasMeaningfulManualRows = preservedManualRows.some((row) => !isBlankPurchaseRequestItem(row));

    nextValues.items = hasMeaningfulManualRows
      ? [...preservedManualRows.filter((r) => !isBlankPurchaseRequestItem(r)), ...generatedRows]
      : generatedRows.length > 0
        ? generatedRows
        : preservedManualRows;

    return nextValues;
  }

  // 3. MULTIPLE OCR DOCUMENTS RULE (more than 1 OCR document configured)
  // Header remains untouched / blank / manual.
  // Each scanned OCR document produces its detail row(s).
  const nextValues = { ...currentValues };

  const multiOcrRows: PurchaseRequestItem[] = [];

  for (const doc of scannedOcrDocs) {
    const fields = doc.ocrResult?.fields || {};
    const lineItems = doc.ocrResult?.lineItems || [];
    const supplier = fields.supplierName?.value || fields.merchantName?.value || fields.payeeName?.value || "";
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

        multiOcrRows.push({
          id: `ocr-pr-multi-${doc.id}-${idx + 1}`,
          itemId: "",
          serviceMaintenanceId: "",
          itemCode: "",
          barcode: "",
          description: item.itemDescription || "Extracted PR Item",
          uom: "",
          quantity: item.quantity && item.quantity > 0 ? item.quantity : 1,
          lotNo: "",
          expiryDate: "",
          cost: roundOcrMoney(itemCost),
          vatInclusive: nextValues.vatInclusive,
          responsibilityCenterId: nextValues.responsibilityCenterId || "",
          responsibilityCenter: nextValues.responsibilityCenter || "",
          sourceDocumentId: doc.id,
          sourceDocumentName: doc.name,
          isOcrGenerated: true,
        });
      });
    } else {
      const parts = [supplier ? String(supplier) : null, fields.prDate?.value ? `Date: ${fields.prDate.value}` : null].filter(Boolean);

      const description = parts.length > 0 ? parts.join(" - ") : doc.name;

      multiOcrRows.push({
        id: `ocr-pr-multi-${doc.id}-1`,
        itemId: "",
        serviceMaintenanceId: "",
        itemCode: "",
        barcode: "",
        description,
        uom: "",
        quantity: 1,
        lotNo: "",
        expiryDate: "",
        cost: roundOcrMoney(total),
        vatInclusive: nextValues.vatInclusive,
        responsibilityCenterId: nextValues.responsibilityCenterId || "",
        responsibilityCenter: nextValues.responsibilityCenter || "",
        sourceDocumentId: doc.id,
        sourceDocumentName: doc.name,
        isOcrGenerated: true,
      });
    }
  }

  const hasMeaningfulManualRows = preservedManualRows.some((row) => !isBlankPurchaseRequestItem(row));

  nextValues.items = hasMeaningfulManualRows
    ? [...preservedManualRows.filter((r) => !isBlankPurchaseRequestItem(r)), ...multiOcrRows]
    : multiOcrRows.length > 0
      ? multiOcrRows
      : [{ ...emptyPurchaseRequestItem, id: createPurchaseRequestId("item") }];

  return nextValues;
}
