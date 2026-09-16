export type AlternateCandidateDto = {
  value: string | number;
  confidence: number;
};

export type ExtractedFieldDto = {
  fieldKey: string;
  label: string;
  value: string | number | null;
  confidence: number;
  meetsThreshold: boolean;
  autoFillEligible: boolean;
  ruleThreshold: number;
  dataType: string;
  required: boolean;
  alternateCandidates?: AlternateCandidateDto[];
};

export type ExtractedLineItemDto = {
  lineNumber: number;
  itemDescription?: string;
  quantity?: number;
  unitPrice?: number;
  totalAmount?: number;
  confidence: number;
};

export type OcrExtractionMetadataDto = {
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  pageCount?: number;
  extractedFieldCount: number;
  lowConfidenceFieldCount: number;
  missingRequiredFieldCount: number;
};

export type OcrExtractionResultDto = {
  success: boolean;
  moduleCode: string;
  companyId: number;
  documentType: string;
  overallConfidence: number;
  reviewRequired: boolean;
  reviewPolicy: string;
  status: "SUCCESS" | "WARNING" | "FAILED";
  fields: Record<string, ExtractedFieldDto>;
  lineItems: ExtractedLineItemDto[];
  metadata: OcrExtractionMetadataDto;
  warnings: string[];
};
