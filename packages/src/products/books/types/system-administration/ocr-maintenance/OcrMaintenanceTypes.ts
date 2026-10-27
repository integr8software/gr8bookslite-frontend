export type OcrDocumentCategory =
  | "Accounts Payable"
  | "Inventory"
  | "Cash Management"
  | "Purchasing"
  | "Sales";

export type OcrReviewPolicy =
  | "Always Require Review"
  | "Review Low-Confidence Fields"
  | "Standard Review";

export type OcrFieldDataType =
  | "text"
  | "currency"
  | "date"
  | "tin"
  | "number"
  | "table";

export type OcrFieldRule = {
  id: string;
  fieldKey: string;
  label: string;
  dataType: OcrFieldDataType;
  extractionEnabled: boolean;
  required: boolean;
  confidenceThreshold: number; // 50 to 100
  autoFill: boolean;
  alwaysReview?: boolean;
};

export type OcrModuleConfigRecord = {
  id: string;
  companyId: number;
  moduleCode: string;
  moduleName: string;
  documentType: string;
  category: OcrDocumentCategory;
  ocrEnabled: boolean;
  reviewPolicy: OcrReviewPolicy;
  defaultConfidenceThreshold: number; // 50 to 100
  extractLineItems: boolean;
  status: "Active" | "Inactive";
  fieldRules: OcrFieldRule[];
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
};

export type OcrMaintenanceFormValues = {
  moduleCode: string;
  moduleName: string;
  documentType: string;
  category: OcrDocumentCategory;
  ocrEnabled: boolean;
  reviewPolicy: OcrReviewPolicy;
  defaultConfidenceThreshold: number;
  extractLineItems: boolean;
  status: "Active" | "Inactive";
  fieldRules: OcrFieldRule[];
};

export type OcrMaintenanceFormErrors = Partial<
  Record<keyof OcrMaintenanceFormValues | "general", string>
> & {
  fieldRules?: Record<string, Partial<Record<keyof OcrFieldRule, string>>>;
};

export type OcrMaintenanceStatistics = {
  totalConfigurations: number;
  activeConfigurationsCount: number;
  reviewRequiredCount: number;
  inactiveConfigurationsCount: number;
  ocrEnabledCount?: number;
};

export type OcrMaintenanceActionMode = "add" | "edit" | "view";

export type OcrMaintenanceTableColumnKey =
  | "moduleName"
  | "documentType"
  | "category"
  | "reviewPolicy"
  | "defaultConfidenceThreshold"
  | "configuredFields"
  | "status"
  | "updatedAt"
  | "actions";

export type OcrSupportedModuleOption = {
  moduleCode: string;
  moduleName: string;
  defaultDocumentType: string;
  category: OcrDocumentCategory;
  defaultFieldRules: OcrFieldRule[];
};
