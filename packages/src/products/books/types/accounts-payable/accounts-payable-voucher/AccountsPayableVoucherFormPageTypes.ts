import type { ChangeEventHandler, ReactNode } from "react";
import type { useAccountsPayableVoucherFormPage } from "@gr8books/frontend/products/books/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucherFormPage";
import type {
  AccountsPayableVoucherLookupAccount,
  AccountsPayableVoucherLookupParty,
} from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

export type AccountsPayableVoucherPageFormState = ReturnType<typeof useAccountsPayableVoucherFormPage>;

export type AccountsPayableVoucherTextFieldProps = {
  disabled: boolean;
  error?: string;
  isRequired?: boolean;
  label: string;
  name: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  value: string;
  type?: string;
  min?: string;
  maxLength?: number;
  readOnly?: boolean;
  step?: string;
};

export type AccountsPayableVoucherTextareaFieldProps = Omit<AccountsPayableVoucherTextFieldProps, "onChange"> & {
  onChange: ChangeEventHandler<HTMLTextAreaElement>;
  placeholder?: string;
};

export type AccountsPayableVoucherFieldShellProps = {
  children: ReactNode;
  controlId?: string;
  error?: string;
  isRequired?: boolean;
  label: string;
};

export type AccountsPayableVoucherSupplierInformationProps = {
  page: AccountsPayableVoucherPageFormState;
  canCreateParty: boolean;
  partyOptions: AppAdvancedDropdownOption[];
  partyRecords: AccountsPayableVoucherLookupParty[];
  partyEmptyMessage: string;
  projectOptions: AppAdvancedDropdownOption[];
  projectEmptyMessage: string;
  onAddParty: () => void;
  onAddProject: () => void;
  onRefreshPartyOptions: () => void;
  onSelectParty: (record: AccountsPayableVoucherLookupParty | null, fallbackName?: string) => void;
  onSelectProject: (projectName: string) => void;
};

export type AccountsPayableVoucherInvoiceInformationProps = {
  page: AccountsPayableVoucherPageFormState;
  canCreateTerms: boolean;
  isPayableAccountLoading: boolean;
  isResponsibilityCenterLoading: boolean;
  defaultPayableAccounts: AccountsPayableVoucherLookupAccount[];
  termOptions: AppAdvancedDropdownOption[];
  costCenterOptions: AppAdvancedDropdownOption[];
  termEmptyMessage: string;
  onAddTerms: () => void;
  onOpenPaymentSchedule: () => void;
  onSelectTerm: (termId: string) => void;
  onUpdateDocumentDate: (date: string) => void;
  onUpdateSupplierInvoiceDate: (date: string) => void;
  onSelectCostCenter: (responsibilityCenterId: string) => void;
};
