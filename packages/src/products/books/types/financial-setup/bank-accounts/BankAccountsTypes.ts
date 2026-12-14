import type { ChangeEventHandler } from "react";
import type { Row, Table } from "@tanstack/react-table";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export type BankAccountsStatus = "Active" | "Inactive";

export type BankAccounts = {
  id: string;
  coaId: string;
  accountCode: string;
  accountTitle: string;
  bankName: string;
  branch: string;
  accountNumber: string;
  accountName: string;
  accountType: string;
  currencyCode: string;
  /** Rate to the company base currency, as entered (e.g. "56.250000"). */
  currencyExchangeRate: string;
  isDefault: boolean;
  seriesStart: string;
  seriesEnd: string;
  seriesDigits: string;
  status: BankAccountsStatus;
  createdBy?: string | null;
  createdAt?: string;
  updatedBy?: string | null;
  updatedAt?: string;
};

export type CreateBankResult = BankAccounts & {
  message?: string;
};

export type BankAccountsFormValues = {
  /** Selected chart account; imports give accountCode instead. */
  coaId: string;
  accountCode: string;
  bankName: string;
  branch: string;
  accountNumber: string;
  accountType: string;
  currencyCode: string;
  /** Rate to the company base currency, as entered (e.g. "56.250000"). */
  currencyExchangeRate: string;
  isDefault: boolean;
  seriesStart: string;
  seriesEnd: string;
  seriesDigits: string;
  status: BankAccountsStatus;
};

export type BankAccountsFormErrors = Partial<Record<keyof BankAccountsFormValues, string>>;

export type BankAccountsActionMode = "add" | "edit" | "view";

export type BankAccountsFormPageOptions = {
  existingBank?: BankAccounts;
  isOpen?: boolean;
  mode?: BankAccountsActionMode;
  onSaved?: (bank: BankAccounts) => void;
};

export type BankAccountsStoreOptions = {
  refetchOnMount?: boolean | "always";
};

export type BankAccountsTableColumnKey =
  | "bankName"
  | "branch"
  | "accountNumber"
  | "accountTitle"
  | "accountCode"
  | "currencyCode"
  | "isDefault"
  | "status"
  | "createdBy"
  | "createdAt"
  | "updatedBy"
  | "updatedAt";

export type BankImportColumnId = keyof BankAccountsFormValues;

export type BankImportCellErrors = Partial<Record<BankImportColumnId, string[]>>;

export type BankImportPreviewRow = {
  cellErrors: BankImportCellErrors;
  id: string;
  rowErrors: string[];
  rowNumber: number;
  values: BankAccountsFormValues;
};

export type BankImportProgress = {
  imported: number;
  total: number;
};

export type BankImportMode = "all-rows" | "all-valid" | "selected-valid";

export type ImportProgress = BankImportProgress;
export type ImportMode = BankImportMode;

export type BankAccountsPermissions = {
  canView: boolean;
  canCreate: boolean;
  canUpdate: boolean;
  canExport: boolean;
  canImport: boolean;
};

export type BankAccountsStatistics = {
  totalBanks: number;
  activeBanks: number;
  inactiveBanks: number;
  defaultBanks: number;
};

export type BankAccountsListResult = {
  banks: BankAccounts[];
  statistics: BankAccountsStatistics;
  permissions: BankAccountsPermissions;
};

export type BankAccountsStatusFilter = "" | BankAccountsStatus;

export type BankAccountsDrawerState = { mode: BankAccountsActionMode; bank?: BankAccounts } | null;

export type BankAccountsDrawerProps = {
  bank?: BankAccounts;
  isOpen: boolean;
  mode: BankAccountsActionMode;
  onClose: () => void;
  onSaved?: (bank: BankAccounts) => void;
};

export type BankAccountsFieldsProps = {
  accountOptions: AppAdvancedDropdownOption[];
  currencyOptions: AppAdvancedDropdownOption[];
  errors: BankAccountsFormErrors;
  isAccountOptionsLoading: boolean;
  isBaseCurrency: boolean;
  isExchangeRateLoading: boolean;
  isReadonly: boolean;
  values: BankAccountsFormValues;
  onAccountChange: (coaId: string) => void;
  onCurrencyChange: (value: string) => void;
  onExchangeRateChange: (value: string) => void;
  onDefaultChange: (value: boolean) => void;
  onInputChange: ChangeEventHandler<HTMLInputElement | HTMLSelectElement>;
  onTextFieldChange: (field: "accountNumber" | "bankName", value: string) => void;
  onStatusChange: (value: BankAccountsFormValues["status"]) => void;
};

import type { ModuleFormFieldProps } from "@gr8books/frontend/shared/ui/form-controls/field-management/ModuleFormField";

export type BankAccountsFormFieldProps = ModuleFormFieldProps;

export type BankAccountsTableProps = {
  banks: BankAccounts[];
  filteredBanks: BankAccounts[];
  hasActiveFilters: boolean;
  isLoading: boolean;
  isRefreshing: boolean;
  lastSyncedAt?: number | string | Date | null;
  permissions: BankAccountsPermissions;
  query: string;
  statusFilter: BankAccountsStatusFilter;
  onEditBank: (bank: BankAccounts) => void;
  onManageCheckTemplates: (bank: BankAccounts) => void;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  onStatusFilterChange: (value: BankAccountsStatusFilter) => void;
  onToggleStatus: (bank: BankAccounts) => void;
  onViewBank: (bank: BankAccounts) => void;
};

export type BankAccountsStatisticCardsProps = {
  banks: BankAccounts[];
  isLoading?: boolean;
};

export type BankAccountsTableFiltersProps = {
  exportAllRows: BankAccounts[];
  exportFilteredRows: BankAccounts[];
  hasActiveFilters: boolean;
  isRefreshing: boolean;
  permissions: BankAccountsPermissions;
  query: string;
  statusFilter: BankAccountsStatusFilter;
  table: Table<BankAccounts>;
  onQueryChange: (value: string) => void;
  onRefresh: () => void;
  onStatusFilterChange: (value: BankAccountsStatusFilter) => void;
};

export type BankAccountsTableRowProps = {
  row: Row<BankAccounts>;
  permissions: BankAccountsPermissions;
  onEditBank: (bank: BankAccounts) => void;
  onManageCheckTemplates: (bank: BankAccounts) => void;
  onToggleStatus: (bank: BankAccounts) => void;
  onViewBank: (bank: BankAccounts) => void;
};

export type BankAccountsCellContentProps = {
  bank: BankAccounts;
  columnId: string;
  permissions: BankAccountsPermissions;
  onEditBank: (bank: BankAccounts) => void;
  onManageCheckTemplates: (bank: BankAccounts) => void;
  onToggleStatus: (bank: BankAccounts) => void;
  onViewBank: (bank: BankAccounts) => void;
};

export type BankCheckTemplateOrientation = "Landscape" | "Portrait";

export type BankCheckTemplateFormValues = {
  name: string;
  description: string;
  paperWidth: string;
  paperHeight: string;
  orientation: BankCheckTemplateOrientation;
  isDefault: boolean;
};

export type BankCheckTemplateFormErrors = Partial<Record<keyof BankCheckTemplateFormValues, string>>;

export type BankCheckTemplate = BankCheckTemplateFormValues & {
  id: string;
  bankId: string;
  createdAt: string;
};

export type BankAccountsImportDialogProps = {
  existingBanks: BankAccounts[];
  /** Rows to preview on open, first row the template headers (Accounting Setup passes them from the uploaded workbook). */
  initialRows?: string[][];
  isOpen: boolean;
  onClose: () => void;
  onImportBanks: (banks: BankAccountsFormValues[]) => Promise<BankAccounts[]>;
};

export type BankImportRowProps = {
  row: BankImportPreviewRow;
  selected: boolean;
  disabled: boolean;
  onToggle: (rowId: string, selected: boolean) => void;
  onUpdate: (rowId: string, field: BankImportColumnId, value: string | boolean) => void;
  onPasteCell: (rowId: string, field: BankImportColumnId, text: string) => void;
  onMoveRow: (sourceRowId: string, targetRowId: string, position: "before" | "after") => void;
};
