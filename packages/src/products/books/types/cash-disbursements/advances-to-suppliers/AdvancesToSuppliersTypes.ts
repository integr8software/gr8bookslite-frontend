import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { useAdvancesToSuppliersActionPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/advances-to-suppliers/useAdvancesToSuppliersActionPage";
import type { useAdvancesToSuppliersOverviewPage } from "@gr8books/frontend/products/books/hooks/cash-disbursements/advances-to-suppliers/useAdvancesToSuppliersOverviewPage";

export type AdvancesToSuppliersStatus = "Draft" | "For Approval" | "Posted" | "Disapproved" | "Cancelled" | "Closed";
export type AdvancesToSuppliersFormStatus = "Open" | AdvancesToSuppliersStatus;
export type AdvancesToSuppliersActionMode = "add" | "edit" | "view";
export type AdvancesToSuppliersConfirmationAction =
  | "save"
  | "draft"
  | "approve"
  | "disapprove"
  | "returnDraft"
  | "undoDisapproval"
  | "cancel"
  | "deleteDraft";
export type AdvancesToSuppliersActionPageState = ReturnType<typeof useAdvancesToSuppliersActionPage>;
export type AdvancesToSuppliersOverviewPageState = ReturnType<typeof useAdvancesToSuppliersOverviewPage>;

export type AdvancesToSuppliersPaymentType = "Percentage" | "Fixed Amount";

export type AdvancesToSuppliersFormValues = {
  transactionNo: string;
  documentDate: string;
  status: AdvancesToSuppliersFormStatus;
  partyId?: string;
  partyCode: string;
  partyName: string;
  accountId?: string;
  disbursementTypeId?: string;
  disbursementType: string;
  responsibilityCenter: string;
  responsibilityCenterCode: string;
  projectCode: string;
  projectName: string;
  accountCode: string;
  accountTitle: string;
  currency: string;
  exchangeRate: string;
  poReference: string;
  /** Purchase Order copied by Copy From. */
  purchaseOrderId?: string;
  totalPoAmount: string;
  advancePaymentType: AdvancesToSuppliersPaymentType;
  advancePaymentPercentage: string;
  advancePaymentAmount: string;
  remarks: string;
  attachments: TransactionAttachment[];
};

export type AdvancesToSuppliersRecord = {
  id: string;
  transactionNo: string;
  documentDate: string;
  partyId?: string;
  partyCode: string;
  partyName: string;
  accountCode: string;
  accountTitle: string;
  accountId?: string;
  disbursementTypeId?: string;
  disbursementType: string;
  responsibilityCenter?: string;
  responsibilityCenterCode?: string;
  projectCode?: string;
  projectName?: string;
  currency?: string;
  exchangeRate?: string;
  poReference: string;
  purchaseOrderId?: string;
  totalPoAmount: number;
  advancePaymentType?: AdvancesToSuppliersPaymentType;
  advancePaymentPercentage: number;
  amount: number;
  remarks: string;
  status: AdvancesToSuppliersStatus;
  createdBy: string;
  createdAt: string;
  updatedBy: string;
  updatedAt: string;
  formValues?: AdvancesToSuppliersFormValues;
};

export type AdvancesToSuppliersFormErrors = Partial<Record<keyof AdvancesToSuppliersFormValues, string>>;
export type AdvancesToSuppliersUpdateStatusHandler = (record: AdvancesToSuppliersRecord, status: AdvancesToSuppliersStatus, reason?: string) => void;
