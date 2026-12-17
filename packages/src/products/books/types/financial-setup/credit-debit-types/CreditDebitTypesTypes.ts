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
export type CreditDebitTypesPermissions = { canView: boolean; canCreate: boolean; canUpdate: boolean; canExport: boolean };
export type CreditDebitTypesListResult = { records: CreditDebitTypesRecord[]; permissions: CreditDebitTypesPermissions };
