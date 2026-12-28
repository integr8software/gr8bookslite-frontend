import {
  createPostDatedCheckDetail,
  renumberPostDatedCheckDetails,
} from "@gr8books/frontend/products/books/data/cash-receipts/post-dated-check/PostDatedCheckData";
import { parseOcrNumber, resolveOcrDocuments, roundOcrMoney } from "@gr8books/frontend/products/books/services/ocr/OcrMapperUtils";
import type {
  PostDatedCheckDetail,
  PostDatedCheckFormValues,
} from "@gr8books/frontend/products/books/types/cash-receipts/post-dated-check/PostDatedCheckTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import { normalizeDateToIso } from "@gr8books/frontend/shared/utils/date.util";

const OcrRowIdPrefix = "ocr-";

/** One scanned check becomes one row. Rows already in the table keep the user's edits. */
export function applyPostDatedCheckOcr(values: PostDatedCheckFormValues, attachments: TransactionAttachment[]): PostDatedCheckFormValues {
  if (values.type !== "Lodgment") return values;

  const { ocrDocuments, scannedOcrDocuments } = resolveOcrDocuments(attachments);
  const attachedRowIds = new Set(ocrDocuments.map(getOcrRowId));
  const keptRows = values.details.filter((row) => !row.id.startsWith(OcrRowIdPrefix) || attachedRowIds.has(row.id));
  const existingRowIds = new Set(keptRows.map((row) => row.id));
  const newRows = scannedOcrDocuments
    .filter((document) => !existingRowIds.has(getOcrRowId(document)))
    .map(createOcrRow)
    .filter((row) => !isBlankRow(row));
  const details = newRows.length ? [...keptRows.filter((row) => !isBlankRow(row)), ...newRows] : keptRows;

  return { ...values, details: renumberPostDatedCheckDetails(details.length ? details : [createPostDatedCheckDetail()]) };
}

function getOcrRowId(attachment: TransactionAttachment) {
  return `${OcrRowIdPrefix}${attachment.id}`;
}

function createOcrRow(attachment: TransactionAttachment): PostDatedCheckDetail {
  const read = (fieldKey: string) => {
    const field = attachment.ocrResult?.fields?.[fieldKey];
    return field?.autoFillEligible && field.value ? String(field.value).trim() : "";
  };
  return {
    ...createPostDatedCheckDetail(),
    id: getOcrRowId(attachment),
    pdcDate: normalizeDateToIso(read("checkDate")) ?? "",
    pdcBank: read("bankName"),
    pdcNo: read("checkNumber"),
    amount: Math.max(0, roundOcrMoney(parseOcrNumber(read("totalAmount")))),
  };
}

function isBlankRow(row: PostDatedCheckDetail) {
  return !row.pdcDate && !row.pdcBank && !row.pdcNo && !row.referenceNo && !Number(row.amount);
}
