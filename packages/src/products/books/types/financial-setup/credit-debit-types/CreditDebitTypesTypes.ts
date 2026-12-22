export type CreditDebitMemoKind = "Credit" | "Debit";
export type CreditDebitTypesStatus = "Active" | "Inactive";
export type CreditDebitTypesFormValues = {
  memoKind: CreditDebitMemoKind;
  name: string;
  description: string;
  /** Chart of Accounts ID of the default account. */
  defaultCoaId: string;
  status: CreditDebitTypesStatus;
};
export type CreditDebitTypesRecord = CreditDebitTypesFormValues & { id: string; defaultCoaCode: string; defaultCoaTitle: string };
export type CreditDebitTypesFormErrors = Partial<Record<keyof CreditDebitTypesFormValues, string>>;
export type CreditDebitTypesDrawerState = { mode: "add" | "edit" | "view"; record?: CreditDebitTypesRecord } | null;
export type CreditDebitTypesPermissions = { canView: boolean; canCreate: boolean; canUpdate: boolean; canExport: boolean; canImport: boolean };
export type CreditDebitTypesListResult = { records: CreditDebitTypesRecord[]; permissions: CreditDebitTypesPermissions };

export type CreditDebitTypesImportColumnId = "name" | "memoKind" | "description" | "accountCode" | "accountTitle" | "status";
export type CreditDebitTypesImportColumnHeader = { className: string; id: CreditDebitTypesImportColumnId; label: string; stickyLeft?: number };
export type CreditDebitTypesImportColumnWidths = Record<CreditDebitTypesImportColumnId, number>;
export type CreditDebitTypesImportCellErrors = Partial<Record<CreditDebitTypesImportColumnId, string[]>>;
/** Raw cell text as uploaded or edited, plus the account the row resolves to. */
export type CreditDebitTypesImportValues = Record<CreditDebitTypesImportColumnId, string> & { defaultCoaId: string };
export type CreditDebitTypesImportPreviewRow = {
  cellErrors: CreditDebitTypesImportCellErrors;
  id: string;
  rowErrors: string[];
  rowNumber: number;
  values: CreditDebitTypesImportValues;
};
export type CreditDebitTypesImportProgress = { imported: number; total: number };
export type CreditDebitTypesImportMode = "all-rows" | "all-valid" | "selected-valid";
/** Posting account the import can link to, as the Chart of Accounts lookup returns it. */
export type CreditDebitTypesImportAccount = { accountId: string; accountCode: string; accountTitle: string };
export type CreditDebitTypesImportDialogProps = {
  existingRecords: CreditDebitTypesRecord[];
  isOpen: boolean;
  onClose: () => void;
  onImport: (values: CreditDebitTypesFormValues[]) => Promise<void>;
};
