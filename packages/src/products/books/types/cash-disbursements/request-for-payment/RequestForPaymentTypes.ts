import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { AppAdvancedDropdownOption } from "@gr8books/frontend/shared/types/advanced-dropdown/AppAdvancedDropdownTypes";
import type { useRequestForPaymentActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/request-for-payment/useRequestForPaymentActionPage";
import type { useRequestForPaymentOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/request-for-payment/useRequestForPaymentOverviewPage";

export type RequestForPaymentStatus =
  | "Draft"
  | "For Approval"
  | "Approved"
  | "Disapproved"
  | "Cancelled"
  | "Closed";

export type RequestForPaymentFormStatus = "Open" | RequestForPaymentStatus;
export type RequestForPaymentActionMode = "add" | "edit" | "view";
export type RequestForPaymentConfirmationAction =
  | "save"
  | "draft"
  | "approve"
  | "disapprove"
  | "returnDraft"
  | "undoApproval"
  | "undoDisapproval"
  | "cancel";

export type RequestForPaymentActionPageState = ReturnType<typeof useRequestForPaymentActionPage>;
export type RequestForPaymentOverviewPageState = ReturnType<typeof useRequestForPaymentOverviewPage>;

export type RequestForPaymentOpenResponsibilityCenterDrawerHandler = (rowId: string) => void;
export type RequestForPaymentOpenSupplierDrawerHandler = (rowId: string) => void;
export type RequestForPaymentOpenDisbursementTypeDrawerHandler = (rowId: string) => void;

export type RequestForPaymentEntrySectionProps = {
  page: RequestForPaymentActionPageState;
  canAddDisbursementType?: boolean;
  canAddResponsibilityCenter?: boolean;
  canAddSupplier?: boolean;
  onOpenDisbursementTypeDrawer?: RequestForPaymentOpenDisbursementTypeDrawerHandler;
  onOpenResponsibilityCenterDrawer?: RequestForPaymentOpenResponsibilityCenterDrawerHandler;
  onOpenSupplierDrawer?: RequestForPaymentOpenSupplierDrawerHandler;
};

/** Lookup options and handlers passed from the entry section to the item table and its columns. */
export type RequestForPaymentItemLookupProps = {
  disbursementTypeOptions: AppAdvancedDropdownOption[];
  ewtOptions: AppAdvancedDropdownOption[];
  responsibilityCenterOptions: AppAdvancedDropdownOption[];
  supplierOptions: AppAdvancedDropdownOption[];
  taxCodes: AlphanumericTaxCode[];
  vatOptions: AppAdvancedDropdownOption[];
  onDisbursementTypeLookupOpen?: () => void;
  onDisbursementTypeSearchChange?: (value: string) => void;
  onResponsibilityCenterLookupOpen?: () => void;
  onResponsibilityCenterSearchChange?: (value: string) => void;
  onSupplierLookupOpen?: () => void;
  onSupplierSearchChange?: (value: string) => void;
  onTaxLookupOpen?: () => void;
};

export type RequestForPaymentDetailEntryTableProps = RequestForPaymentEntrySectionProps & RequestForPaymentItemLookupProps;

export type RequestForPaymentItemColumnsParams = RequestForPaymentItemLookupProps & {
  canAddDisbursementType?: boolean;
  canAddResponsibilityCenter?: boolean;
  canAddSupplier?: boolean;
  columnLabels: Record<RequestForPaymentItemColumnId, string>;
  columnWidths: Record<RequestForPaymentItemColumnId, number>;
  hasItemErrors: boolean;
  isReadonly: boolean;
  onOpenDisbursementTypeDrawer?: RequestForPaymentOpenDisbursementTypeDrawerHandler;
  onOpenResponsibilityCenterDrawer?: RequestForPaymentOpenResponsibilityCenterDrawerHandler;
  onOpenSupplierDrawer?: RequestForPaymentOpenSupplierDrawerHandler;
  updateItem: (rowId: string, updates: Partial<RequestForPaymentItem>) => void;
};

export type RequestForPaymentEntryColumnConfig = {
  id: RequestForPaymentItemColumnId;
  label: string;
  width: number;
  defaultVisible: boolean;
  protected: boolean;
};


export type RequestForPaymentItem = {
  /** Net payable of the saved line not yet taken by vouchers (from the server). */
  availableAmount?: number;
  id: string;
  date: string;
  sourceModule?: "PO" | "APV";
  sourceRecordId?: string;
  sourceDetailId?: string;
  sourceTransactionNoSnapshot?: string;
  sourcePartyCodeSnapshot?: string;
  sourcePartyNameSnapshot?: string;
  sourceCurrencyCodeSnapshot?: string;
  sourceAmountSnapshot?: number;
  particulars: string;
  responsibilityCenterCode: string;
  responsibilityCenterName: string;
  /** Supplier/payee on the line. Defaults to the header payee; copied lines stay on the header payee. */
  partyId?: string;
  supplierCode: string;
  supplierName: string;
  disbursementType: string;
  disbursementTypeId?: string;
  accountCode?: string;
  accountTitle?: string;
  vatType: string;
  vatTypeId?: string;
  atcCode: string;
  atcTaxId?: string;
  /** Entered amount; the backend recalculates every derived amount below on save. */
  amount: string;
  atcTreatment?: AtcTreatment;
  vatPercent: string;
  vatAmount: string;
  netAmount: string;
  atcPercent: string;
  atcAmount: string;
  grossAmount: string;
  disburseAmount: string;
  remarks?: string;
};

export type RequestForPaymentItemColumnId =
  | "supplierName"
  | "disbursementType"
  | "amount"
  | "grossAmount"
  | "vatType"
  | "vatPercent"
  | "vatAmount"
  | "netAmount"
  | "atcTreatment"
  | "atcCode"
  | "atcPercent"
  | "atcAmount"
  | "disburseAmount"
  | "responsibilityCenterName"
  | "particulars"
  | "date";

export type RequestForPaymentVoucherType = "CV" | "DV";

/** A Cash, Disbursement or Petty Cash Voucher that reserves or pays the request (from the server). */
export type RequestForPaymentVoucherReference = {
  type: RequestForPaymentVoucherType | "PCV";
  id: string;
  transactionNo: string;
  status: string;
  /** Voucher document date (YYYY-MM-DD). */
  documentDate: string;
  amount: number;
  /** Posted Cash Voucher whose cash, or posted Disbursement Voucher whose checks, are not all released yet. */
  awaitingCheckRelease: boolean;
};

export type RequestForPaymentFormValues = {
  transactionNo: string;
  documentDate: string;
  dateNeeded: string;
  status: RequestForPaymentFormStatus;
  partyCode: string;
  partyName: string;
  termId?: string;
  termName?: string;
  paymentTypeId?: string;
  paymentTypeName?: string;
  bankId?: string;
  bankAccountNo?: string;
  bankName?: string;
  toBank?: string;
  toAccountNo?: string;
  /** Several Cash and/or Disbursement Vouchers may pay the request until its balance is zero. */
  allowPartialPayments: boolean;
  responsibilityCenter: string;
  responsibilityCenterCode: string;
  projectCode: string;
  projectName: string;
  currency: string;
  exchangeRate: string;
  remarks: string;
  items: RequestForPaymentItem[];
  attachments: TransactionAttachment[];
};

export type RequestForPaymentRecord = {
  id: string;
  transactionNo: string;
  documentDate: string;
  dateNeeded: string;
  partyCode: string;
  partyName: string;
  termId?: string;
  termName?: string;
  paymentTypeId?: string;
  paymentTypeName?: string;
  responsibilityCenterCode: string;
  responsibilityCenterName: string;
  projectCode?: string;
  projectName?: string;
  bankId?: string;
  bankName?: string;
  bankAccountNo?: string;
  toBank?: string;
  toAccountNo?: string;
  amount: number;
  currency: string;
  remarks: string;
  status: RequestForPaymentStatus;
  allowPartialPayments?: boolean;
  /** Vouchers that may pay the request (from Payment Method classification and Allow Partial Payments). */
  allowedVoucherTypes?: RequestForPaymentVoucherType[];
  reservedAmount?: number;
  paidAmount?: number;
  balanceAmount?: number;
  vouchers?: RequestForPaymentVoucherReference[];
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
  formValues?: RequestForPaymentFormValues;
};

export type RequestForPaymentFormErrors = Partial<Record<keyof RequestForPaymentFormValues | "items", string>>;
export type RequestForPaymentUpdateStatusHandler = (
  record: RequestForPaymentRecord,
  status: RequestForPaymentStatus,
  reason?: string,
) => void;
