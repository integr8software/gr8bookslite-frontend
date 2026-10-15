import type { ChangeEventHandler, ReactNode } from "react";
import type { useAccountsPayableVoucherFormPage } from "@/app/src/products/accounting/hooks/accounts-payable/accounts-payable-voucher/useAccountsPayableVoucherFormPage";
import type {
  AccountsPayableVoucherLookupAccount,
  AccountsPayableVoucherLookupParty,
} from "@/app/src/products/accounting/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { AppAdvancedDropdownOption } from "@/app/src/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";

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
  onAddParty: () => void;
  onRefreshPartyOptions: () => void;
  onSelectParty: (record: AccountsPayableVoucherLookupParty | null, fallbackName?: string) => void;
};

export type AccountsPayableVoucherInvoiceInformationProps = {
  page: AccountsPayableVoucherPageFormState;
  canCreateTerms: boolean;
  isPayableAccountLoading: boolean;
  isResponsibilityCenterLoading: boolean;
  defaultPayableAccounts: AccountsPayableVoucherLookupAccount[];
  termOptions: AppAdvancedDropdownOption[];
  projectOptions: AppAdvancedDropdownOption[];
  costCenterOptions: AppAdvancedDropdownOption[];
  termEmptyMessage: string;
  projectEmptyMessage: string;
  onAddTerms: () => void;
  onOpenPaymentSchedule: () => void;
  onSelectTerm: (termId: string) => void;
  onUpdateDocumentDate: (date: string) => void;
  onUpdateSupplierInvoiceDate: (date: string) => void;
  onAddProject: () => void;
  onSelectProject: (projectName: string) => void;
  onSelectCostCenter: (responsibilityCenterId: string) => void;
};
