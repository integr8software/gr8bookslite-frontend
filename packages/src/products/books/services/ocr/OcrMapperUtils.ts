import {
  TRANSACTION_ATTACHMENT_PURPOSE,
  TRANSACTION_ATTACHMENT_STATUS,
  type TransactionAttachment,
} from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import { todayDateValue } from "@gr8books/frontend/shared/utils/date.util";

export function resolveOcrDocuments(attachments: TransactionAttachment[]) {
  const ocrDocuments = attachments.filter((attachment) => attachment.purpose === TRANSACTION_ATTACHMENT_PURPOSE.OCR);
  const scannedOcrDocuments = ocrDocuments.filter(
    (attachment) =>
      (attachment.status === TRANSACTION_ATTACHMENT_STATUS.SCANNED || attachment.status === TRANSACTION_ATTACHMENT_STATUS.NEEDS_REVIEW) &&
      Boolean(attachment.ocrResult),
  );

  return { ocrDocuments, scannedOcrDocuments };
}

export function parseOcrNumber(value: unknown): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value !== "string") return 0;

  const normalizedValue = value.replace(/,/g, "").trim();
  if (!normalizedValue) return 0;
  const parsedValue = Number(normalizedValue);
  return Number.isFinite(parsedValue) ? parsedValue : 0;
}

export function roundOcrMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function canApplyOcrDate(currentDate: string | undefined): boolean {
  return !currentDate || currentDate === todayDateValue();
}

type OcrTraceableRow = {
  isOcrGenerated?: boolean;
  sourceDocumentId?: string;
};

export function mergeOcrGeneratedRows<T extends OcrTraceableRow>(existingRows: T[], generatedRows: T[]): T[] {
  return [...existingRows.filter((row) => !row.isOcrGenerated), ...generatedRows];
}

type OcrPartyAddress = {
  addressLine1?: string;
  addressLine2?: string;
  barangay?: string;
  cityMunicipality?: string;
  province?: string;
  region?: string;
  isDefault?: boolean;
};

type OcrPartyAddressSource = {
  addresses?: OcrPartyAddress[];
  address?: OcrPartyAddress | string;
};

export function formatOcrPartyAddress(party: OcrPartyAddressSource): string {
  const address = party.addresses?.find((candidate) => candidate.isDefault) ?? party.addresses?.[0] ?? party.address;

  if (!address) return "";
  if (typeof address === "string") return address;

  return [address.addressLine1, address.addressLine2, address.barangay, address.cityMunicipality, address.province, address.region]
    .map((part) => (part ? part.trim() : ""))
    .filter(Boolean)
    .join(", ");
}
