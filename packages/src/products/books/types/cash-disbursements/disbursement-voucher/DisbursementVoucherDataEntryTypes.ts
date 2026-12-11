import type { ReactNode } from "react";
import type { DisbursementTypeOptionResponseDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { PaymentTypeRecord as AppPaymentTypeRecord } from "@gr8books/frontend/products/books/types/financial-setup/payment-methods/PaymentTypeTypes";
import type { ModuleDataEntryClearAction, ModuleDataEntryColumn } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type {
  DisbursementLineEntry,
  DisbursementTaxDetails,
  DisbursementVoucherBankAccount,
  DisbursementVoucherFormErrors,
  DisbursementVoucherPartyDropdownOption,
} from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import type { DisbursementType } from "@gr8books/frontend/products/books/types/financial-setup/disbursement-types/DisbursementTypeTypes";

export type DisbursementEntryColumnId =
  | "accountCode"
  | "atcCode"
  | "accountName"
  | "checkDate"
  | "checkNo"
  | "checkStatus"
  | "partyCode"
  | "partyName"
  | "particulars"
  | "refId"
  | "responsibilityCenter"
  | "responsibilityCenterCode"
  | "vatType"
  | "debit"
  | "credit";

export type ExpenseEntryColumnId =
  | "disbursementType"
  | "amount"
  | "grossAmount"
  | "checkDate"
  | "checkNo"
  | "checkStatus"
  | "netAmount"
  | "vatCode"
  | "vatPercent"
  | "vatAmount"
  | "atcCode"
  | "atcTreatment"
  | "atcPercent"
  | "atcAmount"
  | "disburseAmount"
  | "partyCode"
  | "partyName"
  | "particulars"
  | "responsibilityCenter"
  | "responsibilityCenterCode"
  | "refId";

export type VoucherDataEntryProps = {
  sectionOffset?: number;
  isCashAdvanceFlow?: boolean;
  /** Fund establishment/increase payment: the line's Disbursement Type shows this fund's name. */
  fundId?: string | null;
  reimbursementJournalNo?: string;
  reimbursementRemarks?: string;
  currency: string;
  bankAccount?: DisbursementVoucherBankAccount | null;
  canAddDisbursementType: boolean;
  canAddPartyName: boolean;
  canAddResponsibilityCenter: boolean;
  chartAccountOptions?: AppAdvancedDropdownOption[];
  defaultAccounts: DisbursementType[] | DisbursementTypeOptionResponseDto[];
  entries: DisbursementLineEntry[];
  errors: DisbursementVoucherFormErrors;
  isReadonly: boolean;
  isMultiCheckNumber?: boolean;
  onAddEntries: (count: number) => void;
  onAddDisbursementType: () => void;
  onAddPartyName: () => void;
  onAddResponsibilityCenter: (entryId: string) => void;
  onClearEntries: (action: ModuleDataEntryClearAction) => void;
  onDuplicateEntry: (entryId: string) => void;
  onInsertEntry: (entryId: string, position: "above" | "below") => void;
  onMoveEntry: (fromEntryId: string, toEntryId: string) => void;
  onReplaceEntries?: (entries: DisbursementLineEntry[]) => void;
  onUpdateEntry: (entryId: string, field: keyof DisbursementLineEntry, value: string | number) => void;
  onUpdateEntryFields: (entryId: string, updates: Partial<DisbursementLineEntry>) => void;
  paymentMethod?: string;
  paymentTypeRecord?: AppPaymentTypeRecord | null;
  partyOptions: DisbursementVoucherPartyDropdownOption[];
  partyCode: string;
  partyName: string;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  totalCredit: number;
  totalDebit: number;
  onRemoveEntry: (entryId: string) => void;
};

export type DisbursementEntryUpdater = (entryId: string, field: keyof DisbursementLineEntry, value: string | number) => void;

export type DisbursementEntryFieldsUpdater = (entryId: string, updates: Partial<DisbursementLineEntry>) => void;

export type DisbursementAccountingEntryColumnsParams = {
  bankAccount?: DisbursementVoucherBankAccount | null;
  reimbursementJournalNo?: string;
  reimbursementRemarks?: string;
  canAddPartyName: boolean;
  chartAccounts: ModuleChartAccount[];
  expenseAccounts: ModuleChartAccount[];
  columnLabels: Record<DisbursementEntryColumnId, string>;
  columnWidths: Record<DisbursementEntryColumnId, number>;
  ewtOptions?: AppAdvancedDropdownOption[];
  isReadonly: boolean;
  onAddPartyName: () => void;
  onAccountTitleLookupOpen?: () => void;
  onTaxLookupOpen?: () => void;
  onUpdateEntry: DisbursementEntryUpdater;
  onUpdateEntryFields: DisbursementEntryFieldsUpdater;
  partyOptions: DisbursementVoucherPartyDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  taxCodes: AlphanumericTaxCode[];
  vatOptions?: AppAdvancedDropdownOption[];
};

export type DisbursementExpenseEntryColumnsParams = {
  /** Cash Advance release/reimbursement rows: Disbursement Type is optional and shows only a real type. */
  isCashAdvanceFlow?: boolean;
  /** Fund establishment/increase payment: Disbursement Type is read-only and shows the Fund Name (display only, not saved). */
  fundName?: string;
  accountingColumns: Record<DisbursementEntryColumnId, ModuleDataEntryColumn<DisbursementLineEntry>>;
  canAddDisbursementType: boolean;
  canAddResponsibilityCenter: boolean;
  ewtOptions: AppAdvancedDropdownOption[];
  disbursementAccounts: ModuleChartAccount[];
  expenseColumnLabels: Record<ExpenseEntryColumnId, string>;
  expenseColumnWidths: Record<ExpenseEntryColumnId, number>;
  isReadonly: boolean;
  lineErrors?: Record<string, Partial<Record<string, string>>>;
  onAddDisbursementType: () => void;
  onAddResponsibilityCenter: (entryId: string) => void;
  onDisbursementTypeLookupOpen?: () => void;
  onResponsibilityCenterLookupOpen?: () => void;
  onTaxLookupOpen?: () => void;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  taxCodes: AlphanumericTaxCode[];
  updateExpenseEntryFields: DisbursementEntryFieldsUpdater;
  vatOptions: AppAdvancedDropdownOption[];
};

export type DisbursementVoucherAccountingEntryTableProps = {
  sectionNumber?: number;
  accountingColumns?: Record<DisbursementEntryColumnId, ModuleDataEntryColumn<DisbursementLineEntry>>;
  accountingRows: DisbursementLineEntry[];
  errors: DisbursementVoucherFormErrors;
  isReadonly: boolean;
  title?: ReactNode;
  onAddEntries?: (count: number) => void;
  onClearEntries?: VoucherDataEntryProps["onClearEntries"];
  onDuplicateEntry?: (entryId: string) => void;
  onInsertEntry?: (targetEntryId: string, position: "above" | "below") => void;
  onMoveEntry?: (sourceEntryId: string, targetEntryId: string) => void;
  onRemoveEntry?: (entryId: string) => void;
  totalCredit?: number;
  totalDebit?: number;
  variance?: number;
};

export type DisbursementVoucherDetailEntryTableProps = {
  sectionNumber?: number;
  headerActions?: ReactNode;
  isCashAdvanceFlow?: boolean;
  fundName?: string;
  accountingColumns: Record<DisbursementEntryColumnId, ModuleDataEntryColumn<DisbursementLineEntry>>;
  canAddDisbursementType: boolean;
  canAddResponsibilityCenter: boolean;
  errors: DisbursementVoucherFormErrors;
  ewtOptions: AppAdvancedDropdownOption[];
  disbursementAccounts: ModuleChartAccount[];
  expenseRows: DisbursementLineEntry[];
  isDebitMemo?: boolean;
  isMultiCheckNumber?: boolean;
  isReadonly: boolean;
  lineErrors?: Record<string, Partial<Record<string, string>>>;
  title?: ReactNode;
  onAddEntries: (count: number) => void;
  onAddDisbursementType: () => void;
  onAddResponsibilityCenter: (entryId: string) => void;
  onDisbursementTypeLookupOpen?: () => void;
  onResponsibilityCenterLookupOpen?: () => void;
  onTaxLookupOpen?: () => void;
  onClearEntries: VoucherDataEntryProps["onClearEntries"];
  onDuplicateEntry: (entryId: string) => void;
  onInsertEntry: (targetEntryId: string, position: "above" | "below") => void;
  onMoveEntry: (sourceEntryId: string, targetEntryId: string) => void;
  onRemoveEntry: (entryId: string) => void;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  taxCodes: AlphanumericTaxCode[];
  updateExpenseEntryFields: DisbursementEntryFieldsUpdater;
  vatOptions: AppAdvancedDropdownOption[];
};

export type EditableDisbursementAccountingGridRow = {
  accountCode: string;
  accountName: string;
  credit: string;
  debit: string;
  id: string;
  particulars: string;
  remarks?: string;
  taxDetails: DisbursementTaxDetails;
  taxRate: string;
};

export type DisbursementAccountingGridColumnId = "accountCode" | "accountName" | "particulars" | "taxRate" | "debit" | "credit";

export type DisbursementAccountingExportTheme = {
  accentColor: string;
  accentContrastColor: string;
  excelAccentArgb: string;
  excelAccentContrastArgb: string;
};

export type GeneratedAccountingAccount = {
  accountCode: string;
  accountName: string;
};

export type GeneratedAccountingAccountMap = Record<string, GeneratedAccountingAccount | undefined>;

