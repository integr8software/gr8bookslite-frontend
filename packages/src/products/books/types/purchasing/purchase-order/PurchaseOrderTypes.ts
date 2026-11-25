import type { PurchasingAccountingEntry } from "@gr8books/frontend/products/books/types/purchasing/PurchasingAccountingTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";

export type PurchaseOrderFieldUpdater<TValues> = <Key extends keyof TValues>(key: Key, value: TValues[Key]) => void;

export type PurchaseOrderStatus = "Draft" | "For Approval" | "Closed" | "Disapproved" | "Cancelled";
export type PurchaseOrderCopySource = "Purchase Request" | "Canvass" | "";

export type PaymentScheduleItem = {
  id: string;
  installmentNo: number;
  dueDate: string;
  percentage: number;
  amount: number;
  remarks: string;
};

export type PurchaseOrderItem = {
  id: string;
  purchaseRequestEntryId?: string;
  responsibilityCenterId?: string;
  serviceMaintenanceId?: string;
  itemId?: string;
  itemCode: string;
  barcode: string;
  itemName: string;
  lotNo: string;
  itemCategory: string;
  color: string;
  brand: string;
  size: string;
  model: string;
  quantity: number;
  uom: string;
  expiryDate: string;
  freightCost: number;
  rateDelivery: number;
  cost: number;
  vatAmount: number;
  ewt: string;
  atcCode?: string;
  discountAmount: number;
  discountRate: number;
  vatable: string;
  vatInclusive: string;
  vatType: string;
  responsibilityCenter: string;
  budgetCode: string;
  prQuantity: number;
  linePrNo: string;
  canvassNo: string;
  sourceDocumentId?: string;
  sourceDocumentName?: string;
  isOcrGenerated?: boolean;
};

export type PurchaseOrderRecord = {
  id: string;
  branchUnitId?: number;
  partyId?: string;
  vceCode: string;
  vceName: string;
  purchaseType: string;
  transNo: string;
  documentDate: string;
  prNo: string;
  purchaseRequestId?: string;
  copyFromSource?: PurchaseOrderCopySource;
  status: PurchaseOrderStatus;
  vatInclusiveMode?: "VAT Inc" | "VAT Ex";
  currency: string;
  exchangeRate: number;
  address: string;
  deliveryAddress: string;
  deliveryLocation: string;
  partialDelivery: boolean;
  contactNo: string;
  contactPerson: string;
  emailAddress: string;
  deliveryDate: string;
  termId?: string;
  termsOfPayment: string;
  paymentSchedules?: PaymentScheduleItem[];
  remarks: string;
  discountAmount: number;
  vatAmount: number;
  projectCode: string;
  projectName: string;
  projectResponsibilityCenterId?: string;
  importationNo: string;
  partialPayment: boolean;
  accountingEntries: PurchaseOrderAccountingEntry[];
  items: PurchaseOrderItem[];
  attachments?: TransactionAttachment[];
};

export type PurchaseOrderFormValues = Omit<PurchaseOrderRecord, "id">;
export type PurchaseOrderAccountingEntry = PurchasingAccountingEntry;

export type PurchaseOrderFormMode = "add" | "edit" | "view";

export type PurchaseOrderFormErrors = Partial<Record<keyof Omit<PurchaseOrderFormValues, "items"> | "items", string>>;

export type PurchaseOrderFormHeaderProps = {
  copyFromRecords: AppCopyFromRecord[];
  isSaving: boolean;
  mode: PurchaseOrderFormMode;
  recordId?: string;
  values: PurchaseOrderFormValues;
  onCopyFromSource: (recordIds: string[]) => void;
  onPreview: () => void;
  onSave: () => void;
};
