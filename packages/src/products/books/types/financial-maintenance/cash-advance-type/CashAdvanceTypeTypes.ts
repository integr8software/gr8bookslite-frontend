import type { CashAdvanceType } from "@gr8books/frontend/products/books/services/financial-maintenance/cash-advance-type/CashAdvanceTypeApi";

export type CashAdvanceTypeDraft = Pick<
  CashAdvanceType,
  | "advanceDisbursementTypeId"
  | "advanceDisbursementTypeName"
  | "advanceAccountCode"
  | "advanceAccountTitle"
  | "code"
  | "name"
  | "description"
  | "liquidationTermId"
  | "liquidationTermName"
  | "limit"
  | "status"
  | "dueDateBasis"
  | "defaultPaymentTypeId"
  | "defaultPaymentTypeName"
  | "defaultDisbursementMethod"
> & { limitText: string };

export type CashAdvanceTypeImport = {
  advanceDisbursementTypeId: string | null;
  code: string;
  name: string;
  description: string;
  liquidationTermId: string | null;
  limit: number | null;
  dueDateBasis: CashAdvanceType["dueDateBasis"];
  defaultPaymentTypeId: string | null;
  defaultDisbursementMethod: CashAdvanceType["defaultDisbursementMethod"];
  status: CashAdvanceType["status"];
};

export type CashAdvanceTypeImportColumnId =
  | "advanceAccount"
  | "code"
  | "name"
  | "description"
  | "liquidationTerm"
  | "limit"
  | "dueDateBasis"
  | "defaultPaymentMethod"
  | "status";

/** Raw, editable cell text for one import preview row. Lookup columns hold display names; they resolve to ids on import. */
export type CashAdvanceTypeImportValues = Record<CashAdvanceTypeImportColumnId, string>;

export type CashAdvanceTypeImportColumnHeader = {
  className: string;
  id: CashAdvanceTypeImportColumnId;
  label: string;
  stickyLeft?: number;
};

export type CashAdvanceTypeImportColumnWidths = Record<CashAdvanceTypeImportColumnId, number>;

export type CashAdvanceTypeImportCellErrors = Partial<Record<CashAdvanceTypeImportColumnId, string[]>>;

export type CashAdvanceTypeImportPreviewRow = {
  cellErrors: CashAdvanceTypeImportCellErrors;
  cellWarnings: CashAdvanceTypeImportCellErrors;
  id: string;
  rowErrors: string[];
  rowNumber: number;
  values: CashAdvanceTypeImportValues;
  /** Resolved payload; present only when the row has no errors. */
  value?: CashAdvanceTypeImport;
};

export type CashAdvanceTypeImportMode = "all-rows" | "all-valid" | "selected-valid";

export type CashAdvanceTypeImportProgress = {
  imported: number;
  total: number;
};

export type CashAdvanceTypeImportLookups = {
  advanceAccounts: { value: string; name: string }[];
  existing: CashAdvanceType[];
  terms: { id: string; name: string }[];
  paymentTypes: { value: string | number; name: string }[];
  numberingMode: "Auto" | "Manual";
};
