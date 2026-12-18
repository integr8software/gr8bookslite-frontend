import type { ReactNode } from "react";
import type { CashVoucherAccountingTableColumnId } from "@gr8books/frontend/products/books/constants/cash-disbursements/cash-voucher/CashVoucherConstants";
import type { ModuleDataEntryClearAction, ModuleDataEntryColumn } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";
import type { ModuleChartAccount } from "@gr8books/frontend/shared/data/accounts/ModuleChartAccountsData";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type {
  CashVoucherLineEntry,
  CashVoucherTaxDetails,
  CashVoucherFormErrors,
  CashVoucherPartyDropdownOption,
  CashVoucherDetailColumnId,
} from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";

export type VoucherDataEntryProps = {
  sectionOffset?: number;
  reimbursementReference?: string;
  isCashAdvanceFlow?: boolean;
  /** Fund establishment/increase payment: the line's Disbursement Type shows this fund's name. */
  fundId?: string | null;
  currency: string;
  canAddDisbursementType: boolean;
  canAddPartyName: boolean;
  canAddResponsibilityCenter: boolean;
  defaultAccounts: Array<{ id: string; disbursementTypeName: string; status: string; type: string }>;
  entries: CashVoucherLineEntry[];
  errors: CashVoucherFormErrors;
  isReadonly: boolean;
  onAddEntries: (count: number) => void;
  onAddDisbursementType: () => void;
  onAddPartyName: () => void;
  onAddResponsibilityCenter: (entryId: string) => void;
  onClearEntries: (action: ModuleDataEntryClearAction) => void;
  onDuplicateEntry: (entryId: string) => void;
  onInsertEntry: (entryId: string, position: "above" | "below") => void;
  onMoveEntry: (fromEntryId: string, toEntryId: string) => void;
  onReplaceEntries: (entries: CashVoucherLineEntry[]) => void;
  onUpdateEntry: (entryId: string, field: keyof CashVoucherLineEntry, value: string | number) => void;
  onUpdateEntryFields: (entryId: string, updates: Partial<CashVoucherLineEntry>) => void;
  partyOptions: CashVoucherPartyDropdownOption[];
  partyCode: string;
  partyName: string;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  totalCredit: number;
  totalDebit: number;
  onRemoveEntry: (entryId: string) => void;
};

export type CashVoucherEntryUpdater = (entryId: string, field: keyof CashVoucherLineEntry, value: string | number) => void;

export type CashVoucherEntryFieldsUpdater = (entryId: string, updates: Partial<CashVoucherLineEntry>) => void;

export type CashVoucherAccountingEntryColumnsParams = {
  reimbursementReference?: string;
  canAddPartyName: boolean;
  chartAccounts: ModuleChartAccount[];
  columnLabels: Record<CashVoucherAccountingTableColumnId, string>;
  columnWidths: Record<CashVoucherAccountingTableColumnId, number>;
  ewtOptions?: AppAdvancedDropdownOption[];
  isReadonly: boolean;
  onAddPartyName: () => void;
  onAccountTitleLookupOpen?: () => void;
  onTaxLookupOpen?: () => void;
  onUpdateEntry: CashVoucherEntryUpdater;
  onUpdateEntryFields: CashVoucherEntryFieldsUpdater;
  partyOptions: CashVoucherPartyDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  taxCodes: AlphanumericTaxCode[];
  vatOptions?: AppAdvancedDropdownOption[];
};

export type CashVoucherExpenseEntryColumnsParams = {
  /** Cash Advance release/reimbursement rows: Disbursement Type is optional and shows only a real type. */
  isCashAdvanceFlow?: boolean;
  /** Fund establishment/increase payment: Disbursement Type is read-only and shows the Fund Name (display only, not saved). */
  fundName?: string;
  accountingColumns: Record<CashVoucherAccountingTableColumnId, ModuleDataEntryColumn<CashVoucherLineEntry>>;
  canAddDisbursementType: boolean;
  canAddResponsibilityCenter: boolean;
  ewtOptions: AppAdvancedDropdownOption[];
  disbursementAccounts: ModuleChartAccount[];
  expenseColumnLabels: Record<CashVoucherDetailColumnId, string>;
  expenseColumnWidths: Record<CashVoucherDetailColumnId, number>;
  isReadonly: boolean;
  lineErrors?: Record<string, Partial<Record<string, string>>>;
  onAddDisbursementType: () => void;
  onAddResponsibilityCenter: (entryId: string) => void;
  onDisbursementTypeLookupOpen?: () => void;
  onResponsibilityCenterLookupOpen?: () => void;
  onTaxLookupOpen?: () => void;
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  taxCodes: AlphanumericTaxCode[];
  updateExpenseEntryFields: CashVoucherEntryFieldsUpdater;
  vatOptions: AppAdvancedDropdownOption[];
};

export type CashVoucherAccountingEntryTableProps = {
  sectionNumber?: number;
  accountingColumns?: Record<CashVoucherAccountingTableColumnId, ModuleDataEntryColumn<CashVoucherLineEntry>>;
  accountingRows: CashVoucherLineEntry[];
  errors: CashVoucherFormErrors;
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

export type CashVoucherDetailEntryTableProps = {
  sectionNumber?: number;
  headerActions?: ReactNode;
  isCashAdvanceFlow?: boolean;
  fundName?: string;
  accountingColumns: Record<CashVoucherAccountingTableColumnId, ModuleDataEntryColumn<CashVoucherLineEntry>>;
  canAddDisbursementType: boolean;
  canAddResponsibilityCenter: boolean;
  errors: CashVoucherFormErrors;
  ewtOptions: AppAdvancedDropdownOption[];
  disbursementAccounts: ModuleChartAccount[];
  expenseRows: CashVoucherLineEntry[];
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
  updateExpenseEntryFields: CashVoucherEntryFieldsUpdater;
  vatOptions: AppAdvancedDropdownOption[];
};

export type EditableCashVoucherAccountingGridRow = {
  accountCode: string;
  accountName: string;
  credit: string;
  debit: string;
  id: string;
  particulars: string;
  remarks?: string;
  taxDetails: CashVoucherTaxDetails;
  taxRate: string;
};


export type CashVoucherAccountingExportTheme = {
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


