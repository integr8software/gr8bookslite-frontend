export type CreditDebitMemoKind = "Credit" | "Debit";
export type CreditDebitMaintenanceStatus = "Active" | "Inactive";
export type CreditDebitMaintenanceFormValues = {
  memoKind: CreditDebitMemoKind;
  memoType: string;
  purpose: string;
  defaultAccount: string;
  status: CreditDebitMaintenanceStatus;
};
export type CreditDebitMaintenanceRecord = CreditDebitMaintenanceFormValues & { id: string };
export type CreditDebitMaintenanceFormErrors = Partial<Record<keyof CreditDebitMaintenanceFormValues, string>>;
export type CreditDebitMaintenanceDrawerState = { mode: "add" | "edit" | "view"; record?: CreditDebitMaintenanceRecord } | null;
export type CreditDebitMaintenancePermissions = { canView: boolean; canCreate: boolean; canUpdate: boolean; canExport: boolean };
export type CreditDebitMaintenanceListResult = { records: CreditDebitMaintenanceRecord[]; permissions: CreditDebitMaintenancePermissions };
