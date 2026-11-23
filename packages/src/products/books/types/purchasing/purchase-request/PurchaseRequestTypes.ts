import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { PurchasingAccountingEntry } from "@gr8books/frontend/products/books/types/purchasing/PurchasingAccountingTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";

export type PurchaseRequestFieldUpdater<TValues> = <Key extends keyof TValues>(key: Key, value: TValues[Key]) => void;

export type PurchaseRequestStatus = "Draft" | "For Approval" | "Returned for Revision" | "Closed" | "Disapproved" | "Cancelled";

export type PurchaseRequestItem = {
  id: string;
  itemId: string;
  serviceMaintenanceId: string;
  itemCode: string;
  barcode: string;
  description: string;
  uom: string;
  quantity: number;
  lotNo: string;
  expiryDate: string;
  cost: number;
  vatInclusive: boolean;
  responsibilityCenterId: string;
  responsibilityCenter: string;
  sourceDocumentId?: string;
  sourceDocumentName?: string;
  isOcrGenerated?: boolean;
};

export type PurchaseRequestRecord = {
  id: string;
  branchUnitId?: number;
  companyAddress: string;
  companyName: string;
  companyWebsite?: string;
  logoFileName: string;
  logoImageUrl: string;
  telephoneNo: string;
  vatRegTin: string;
  vceCode: string;
  vceName: string;
  purchaseType: string;
  transNo: string;
  prDate: string;
  status: PurchaseRequestStatus;
  currency: string;
  exchangeRate: number;
  bomNo: string;
  projectCode: string;
  projectName: string;
  projectResponsibilityCenterId: string;
  vendorAddress: string;
  deliveryAddress: string;
  /** Legacy value kept for older records; no longer shown on the form. */
  deliveryLocation: string;
  requestorPartyId: string;
  requestorCode: string;
  requestorName: string;
  partialDelivery: boolean;
  vatInclusive: boolean;
  remarks: string;
  forDepartment: string;
  responsibilityCenterId: string;
  responsibilityCenter: string;
  preparedBy: string;
  preparedByLabel: string;
  preparedBySignatureFileName: string;
  preparedBySignatureImageUrl: string;
  approvedBy: string;
  approvedByLabel: string;
  approvedBySignatureFileName: string;
  approvedBySignatureImageUrl: string;
  accountingEntries: PurchaseRequestAccountingEntry[];
  items: PurchaseRequestItem[];
  attachments?: TransactionAttachment[];
};

export type PurchaseRequestFormValues = Omit<PurchaseRequestRecord, "id" | "branchUnitId">;
export type PurchaseRequestAccountingEntry = PurchasingAccountingEntry;

export type PurchaseRequestFormMode = "add" | "edit" | "view";

export type PurchaseRequestFormErrors = Partial<Record<keyof Omit<PurchaseRequestFormValues, "items"> | "items", string>>;

export type PurchaseRequestUpdateField = <TKey extends keyof PurchaseRequestFormValues>(
  field: TKey,
  value: PurchaseRequestFormValues[TKey],
) => void;

export type PurchaseRequestFormSignatoryOption = FormSignatoryRow & {
  branch: string;
  setupId: string;
};
