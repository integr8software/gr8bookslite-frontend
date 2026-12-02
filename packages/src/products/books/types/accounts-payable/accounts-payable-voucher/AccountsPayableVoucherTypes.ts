import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { AtcTreatment } from "@gr8books/frontend/shared/types/tax/TaxTypes";
import type { TermsMaintenanceType } from "@gr8books/frontend/products/books/types/financial-maintenance/terms-maintenance/TermsMaintenanceTypes";
import type { PaymentScheduleItem } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";

export type AccountsPayableVoucherStatus = "Draft" | "For Approval" | "Posted" | "Disapproved" | "Cancelled" | "Closed";

export type AccountsPayableVoucherPayableType =
  "Trade Payable" | "Non-Trade Payable" | "Employee Payable" | "Tax Payable" | "Accrued Payable";

export type AccountsPayableVoucherLookupAddress = {
  id: string;
  addressName: string;
  addressLine1: string;
  addressLine2: string;
  barangay: string;
  barangayCode: string;
  cityMunicipality: string;
  cityMunicipalityCode: string;
  isBilling: boolean;
  isBuilding?: boolean;
  isDefault: boolean;
  isDelivery: boolean;
  isForeign?: boolean;
  isHome?: boolean;
  province: string;
  provinceCode: string;
  region: string;
  regionCode: string;
};

export type AccountsPayableVoucherLookupParty = {
  id: string;
  partyCodeNo: string;
  classification: "INDIVIDUAL" | "NON_INDIVIDUAL" | "Individual" | "Non-Individual";
  partyTypes: Array<"VENDOR" | "EMPLOYEE" | "Vendor" | "Employee" | string>;
  status: "ACTIVE" | "Active";
  name: string;
  address: AccountsPayableVoucherLookupAddress;
  addresses: AccountsPayableVoucherLookupAddress[];
  defaultPayableAccount: string;
  termId: string;
  termName: string;
  defaultPurchaseInputVatTaxSourceKey: string;
  defaultPurchaseEwtTaxSourceKey: string;
  defaultTaxTreatment?: "Gross Up" | "Inclusive" | "None";
  defaultPurchaseFwtTaxSourceKey: string;
  defaultPurchaseWvatTaxSourceKey: string;
  contactPerson: string;
  email: string;
  contactNo: string;
  tin?: string;
};

export type AccountsPayableVoucherLookupTerm = {
  id: string;
  name: string;
  termType?: TermsMaintenanceType;
  dateMode: "DAY" | "MONTH" | "YEAR";
  period: number;
  status: string;
};

export type AccountsPayableVoucherLookupResponsibilityCenter = {
  id: string;
  code: string;
  name: string;
  classificationName: string;
  financialType: "COST_CENTER" | "PROFIT_CENTER" | "REVENUE_CENTER" | "INVESTMENT_CENTER";
  typeName: string;
  status: string;
};

export type AccountsPayableVoucherLookupAccount = {
  id: string;
  accountNumber: string;
  accountName: string;
  accountType: string;
  statementGroup: string;
  statementSection: string;
  normalBalance: "Debit" | "Credit";
  accountCategory: string;
  description: string;
  status: "Active" | "Inactive";
};

export type AccountsPayableVoucherLookupAccountOptions = {
  defaultPayableAccount: AccountsPayableVoucherLookupAccount[];
  employeePayableAccount: AccountsPayableVoucherLookupAccount[];
};

export type AccountsPayableVoucherLookupDefaultAccounts = {
  defaultPayableAccount: string;
  employeePayableAccount: string;
};

export type AccountsPayableVoucherExpenseLine = {
  id: string;
  sourceDocumentId?: string;
  sourceDocumentName?: string;
  isOcrGenerated?: boolean;
  companyId?: number;
  branchUnitId?: number;
  partyId?: string;
  expenseAccountId?: string;
  lineNumber: number;
  expenseAccountCode: string;
  expenseType: string;
  currencyCode?: string;
  exchangeRate?: number;
  amount: number;
  enteredAmount?: number;
  netAmount: number;
  vat: string;
  vatPercent: number;
  vatAmount: number;
  atc: string;
  atcTreatment?: AtcTreatment;
  atcPercent: number;
  atcAmount: number;
  totalAmountDue: number;
  partyCode: string;
  partyName: string;
  particulars: string;
  responsibilityCenterId?: string;
  responsibilityCenter: string;
  referenceNo: string;
  /** Purchase Order line this row was copied from. */
  purchaseOrderEntryId?: string;
};

export type AccountsPayableVoucherAccountingEntry = {
  id: string;
  referenceType?: string;
  referenceId?: string;
  accountId?: string;
  lineNumber: number;
  accountCode: string;
  accountTitle: string;
  currencyCode?: string;
  exchangeRate?: number;
  particulars: string;
  debit: number;
  credit: number;
  vatType: string;
  atcCode: string;
  partyCode: string;
  partyName: string;
  responsibilityCenterId?: string;
  responsibilityCenter: string;
  refNo: string;
};

export type AccountsPayableVoucherRecord = {
  id: string;
  branchUnitId?: number;
  transactionNo: string;
  documentDate: string;
  supplierInvoiceNo: string;
  supplierInvoiceDate: string;
  partyId?: string;
  partyCode: string;
  partyName: string;
  address: string;
  contactPerson: string;
  contactNo: string;
  projectCode: string;
  projectName: string;
  responsibilityCenterId?: string;
  responsibilityCenter: string;
  currency: string;
  exchangeRate: number;
  amount: number;
  termId: string;
  terms: string;
  dueDate: string;
  paymentSchedules: PaymentScheduleItem[];
  referenceNo: string;
  /** Purchase Order this voucher was copied from. */
  purchaseOrderId?: string;
  creditAccountId?: string;
  creditAccountCode: string;
  creditAccountTitle: string;
  payableType: AccountsPayableVoucherPayableType;
  remarks: string;
  status: AccountsPayableVoucherStatus;
  expenseLines: AccountsPayableVoucherExpenseLine[];
  accountingEntries: AccountsPayableVoucherAccountingEntry[];
  attachments?: TransactionAttachment[];
  createdAt: string;
  updatedAt: string;
};

export type AccountsPayableVoucherFormValues = Omit<AccountsPayableVoucherRecord, "id" | "createdAt" | "updatedAt">;

export type AccountsPayableVoucherExpenseLineField = keyof AccountsPayableVoucherExpenseLine;

export type AccountsPayableVoucherAccountingEntryField = keyof AccountsPayableVoucherAccountingEntry;

export type AccountsPayableVoucherFormErrors = Partial<Record<keyof AccountsPayableVoucherFormValues | "balance", string>> & {
  expenseLineErrors?: Record<string, Partial<Record<keyof AccountsPayableVoucherExpenseLine, string>>>;
  accountingEntryErrors?: Record<string, Partial<Record<keyof AccountsPayableVoucherAccountingEntry, string>>>;
};

export type AccountsPayableVoucherActionMode = "add" | "edit" | "view";

export type AccountsPayableVoucherStatistics = {
  cancelledVouchers: number;
  disapprovedVouchers: number;
  draftVouchers: number;
  forApprovalVouchers: number;
  postedVouchers: number;
  totalVouchers: number;
};

export type AccountsPayableVoucherPermissions = {
  canApprove: boolean;
  canCancel: boolean;
  canClose: boolean;
  canCreate: boolean;
  canDisapprove: boolean;
  canExport: boolean;
  canUpdate: boolean;
  canView: boolean;
};

export type AccountsPayableVoucherPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type AccountsPayableVoucherListData = {
  records: AccountsPayableVoucherRecord[];
  statistics: AccountsPayableVoucherStatistics;
  pagination: AccountsPayableVoucherPagination;
  permissions: AccountsPayableVoucherPermissions;
};

export type AccountsPayableVoucherExpenseColumnId =
  | "expenseType"
  | "amount"
  | "netAmount"
  | "vat"
  | "vatPercent"
  | "vatAmount"
  | "atc"
  | "atcTreatment"
  | "atcPercent"
  | "atcAmount"
  | "totalAmountDue"
  | "partyCode"
  | "partyName"
  | "particulars"
  | "responsibilityCenter"
  | "referenceNo";

export type AccountsPayableVoucherAccountingColumnId =
  | "accountCode"
  | "accountTitle"
  | "debit"
  | "credit"
  | "partyCode"
  | "partyName"
  | "particulars"
  | "vatType"
  | "atcCode"
  | "responsibilityCenter"
  | "refNo";
