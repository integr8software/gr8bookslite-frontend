import type { FundFormValues } from "@gr8books/frontend/products/books/validations/financial-setup/funds/FundsValidation";
import type { Fund } from "@gr8books/frontend/products/books/services/financial-setup/funds/FundsApi";
export type FundsImportColumnId = "fundName" | "classification" | "custodian" | "responsibilityCenter" | "accountingMethod" | "fundAccount" | "cashOverAccount" | "cashShortAccount" | "project" | "currency" | "remarks";
export type FundImportOption = { id: string; name: string; code?: string; defaultCenterId?: string | null };
export type FundImportLookups = Partial<Record<FundsImportColumnId, FundImportOption[]>>;
export type FundsImportPreviewRow = {
  id: string;
  rowNumber: number;
  values: Record<FundsImportColumnId, string>;
  formValues?: FundFormValues;
  lookupSuggestions?: FundImportLookups;
  cellErrors: Partial<Record<FundsImportColumnId, string[]>>;
  rowErrors: string[];
};
export type FundsImportMode = "all-rows" | "all-valid" | "selected-valid";
export type FundsImportProgress = { imported: number; total: number };
export type FundsImportDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onImportRow: (values: FundFormValues) => Promise<Fund>;
  onImported: () => Promise<void>;
  description?: string;
  importLabel?: string;
  title?: string;
};
