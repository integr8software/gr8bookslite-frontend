import type { OcrExtractionResultDto } from "@/app/src/types/modules/system-administration/ocr-maintenance/OcrResultTypes";

export type TransactionAttachmentPurpose = "ocr" | "supporting";

export type TransactionAttachmentStatus =
  | "pending"
  | "scanning"
  | "scanned"
  | "needs_review"
  | "failed";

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

