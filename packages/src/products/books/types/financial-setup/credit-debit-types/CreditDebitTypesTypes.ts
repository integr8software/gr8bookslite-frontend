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
export type CreditDebitTypesImportColumnWidths = Record<CreditDebitTypesImportColumnId, number>;
export type CreditDebitTypesImportPreviewColumnId = CreditDebitTypesImportColumnId;
export type CreditDebitTypesImportPreviewRow = {
  id: string;
  rowNumber: number;
  values: Record<CreditDebitTypesImportColumnId, string>;
  formValues?: CreditDebitTypesFormValues;
  cellErrors: Partial<Record<CreditDebitTypesImportColumnId, string[]>>;
  rowErrors: string[];
};
export type CreditDebitTypesImportMode = "all-rows" | "all-valid" | "selected-valid";
export type CreditDebitTypesImportProgress = { imported: number; total: number };
export type CreditDebitTypesImportDialogProps = {
  existingCreditDebitTypes: CreditDebitTypesRecord[];
  isOpen: boolean;
  onClose: () => void;
  onImportRow: (values: CreditDebitTypesFormValues) => Promise<CreditDebitTypesRecord>;
  onImported: () => Promise<void>;
  description?: string;
  importLabel?: string;
  title?: string;
};
