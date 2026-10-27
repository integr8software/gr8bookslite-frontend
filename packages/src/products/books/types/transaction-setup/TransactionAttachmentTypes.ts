import type { OcrExtractionResultDto } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrResultTypes";

export const TRANSACTION_ATTACHMENT_PURPOSE = {
  OCR: "ocr",
  SUPPORTING: "supporting",
} as const;

export const TRANSACTION_ATTACHMENT_STATUS = {
  PENDING: "pending",
  SCANNING: "scanning",
  SCANNED: "scanned",
  NEEDS_REVIEW: "needs_review",
  FAILED: "failed",
} as const;

export type TransactionAttachmentPurpose = (typeof TRANSACTION_ATTACHMENT_PURPOSE)[keyof typeof TRANSACTION_ATTACHMENT_PURPOSE];

export type TransactionAttachmentStatus = (typeof TRANSACTION_ATTACHMENT_STATUS)[keyof typeof TRANSACTION_ATTACHMENT_STATUS];

export type TransactionAttachment = {
  dataUrl?: string;
  id: string;
  lastModified?: number;
  name: string;
  size?: number;
  sizeLabel?: string;
  type?: string;
  purpose?: TransactionAttachmentPurpose;
  status?: TransactionAttachmentStatus;
  ocrResult?: OcrExtractionResultDto;
  errorMessage?: string;
  overallConfidence?: number;
  file?: File;
};
