/** One Quick Entry row becomes one draft Cash Advance for its Advance Recipient. */
export type CashAdvanceQuickEntryRow = {
  id: string;
  cashAdvanceTypeId: string;
  requestorCode: string;
  recipientCode: string;
  amount: string;
  documentDate: string;
  dateNeeded: string;
  expectedEventDate: string;
  responsibilityCenter: string;
  projectName: string;
  paymentMethod: string;
  fromBankId: string;
  toBank: string;
  toAccountNo: string;
  particulars: string;
  remarks: string;
};

export type CashAdvanceQuickEntryApplyField =
  | "cashAdvanceTypeId"
  | "requestorCode"
  | "documentDate"
  | "dateNeeded"
  | "responsibilityCenter"
  | "projectName"
  | "paymentMethod"
  | "fromBankId";

export type CashAdvanceQuickEntryImportColumnId = Exclude<keyof CashAdvanceQuickEntryRow, "id">;

export type CashAdvanceQuickEntryImportColumn = {
  id: CashAdvanceQuickEntryImportColumnId;
  label: string;
  aliases?: string[];
};

export type CashAdvanceQuickEntryLookupOption = { value: string; name: string; code?: string };

/** Reference data used to resolve uploaded names and codes and to fill dropdowns. */
export type CashAdvanceQuickEntryLookups = {
  cashAdvanceTypes: CashAdvanceQuickEntryLookupOption[];
  employees: CashAdvanceQuickEntryLookupOption[];
  responsibilityCenters: CashAdvanceQuickEntryLookupOption[];
  projects: CashAdvanceQuickEntryLookupOption[];
  paymentMethods: CashAdvanceQuickEntryLookupOption[];
  banks: CashAdvanceQuickEntryLookupOption[];
};
