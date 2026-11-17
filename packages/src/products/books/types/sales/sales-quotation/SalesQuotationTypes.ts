import type { FormSignatoryRow } from "@gr8books/frontend/products/books/types/system-administration/form-signatory/FormSignatoryTypes";
import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";
import type { AccountingEntry } from "@gr8books/frontend/products/books/types/accounting/AccountingEntryTypes";

export type SalesQuotationVatMode = "VAT Ex" | "VAT Inc";
export type SalesQuotationDiscountValueType = "Percentage" | "Fixed";

export type SalesQuotationStatus = "Draft" | "Open" | "For Approval" | "Approved" | "Disapproved" | "Closed" | "Cancelled";

export type SalesQuotationItem = {
  sourceQuotationEntryId?: string;
  deliveredQuantity?: number;
  id: string;
  itemId?: string;
  itemCode: string;
  barcode: string;
  itemName: string;
  itemCategory: string;
  quantity: number;
  uom: string;
  itemPrice: number;
  vatAmount: number;
  ewtRate?: number;
  ewtAmount: number;
  discountMaintenanceId?: string;
  discountValueType?: SalesQuotationDiscountValueType;
  discountPercent?: number;
  discountAmount: number;
  vatable: "True" | "False";
  vatInclusive: "True" | "False";
  vatType: string;
  responsibilityCenter: string;
};

export type SalesQuotationRecord = {
  id: string;
  approvedAt?: string | null;
  branchUnitId?: number;
  companyAddress: string;
  companyName: string;
  logoFileName: string;
  logoImageUrl: string;
  telephoneNo: string;
  vatRegTin: string;
  partyCode: string;
  partyName: string;
  transNo: string;
  prDate: string;
  status: SalesQuotationStatus;
  vatInclusiveMode: SalesQuotationVatMode;
  currency: string;
  exchangeRate: number;
  bomNo: string;
  projectCode: string;
  projectName: string;
  partyAddress: string;
  remarks: string;
  forDepartment: string;
  preparedBy: string;
  preparedByLabel: string;
  preparedBySignatureFileName: string;
  preparedBySignatureImageUrl: string;
  approvedBy: string;
  approvedByLabel: string;
  approvedBySignatureFileName: string;
  approvedBySignatureImageUrl: string;
  attachments: TransactionAttachment[];
  accountingEntries?: AccountingEntry[];
  items: SalesQuotationItem[];
};

export type SalesQuotationFormValues = Omit<SalesQuotationRecord, "id">;

export type SalesQuotationFormMode = "add" | "edit" | "view";

export type SalesQuotationFieldUpdater<TValues> = <Key extends keyof TValues>(key: Key, value: TValues[Key]) => void;

export type SalesQuotationFormErrors = Partial<Record<keyof Omit<SalesQuotationFormValues, "items"> | "items", string>>;

export type SalesQuotationUpdateField = <TKey extends keyof SalesQuotationFormValues>(
  field: TKey,
  value: SalesQuotationFormValues[TKey],
) => void;

export type SalesQuotationFormSignatoryOption = FormSignatoryRow & {
  branch: string;
  setupId: string;
};
