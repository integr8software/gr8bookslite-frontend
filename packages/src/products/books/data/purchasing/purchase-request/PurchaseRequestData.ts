import { FormatTinNumber } from "@gr8books/frontend/shared/data/tax/TaxData";
import type {
  PurchaseRequestAccountingEntry,
  PurchaseRequestFormValues,
  PurchaseRequestItem,
  PurchaseRequestRecord,
  PurchaseRequestStatus,
} from "@gr8books/frontend/products/books/types/purchasing/purchase-request/PurchaseRequestTypes";
import type { WorkspaceCompanyRecord } from "@gr8books/frontend/platform/types/workspace/WorkspaceCompanyTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";

type PurchaseRequestPrintCompany = Pick<WorkspaceCompanyRecord, "address" | "contactNumber" | "logoUrl" | "name" | "tin" | "website">;

const DefaultPurchaseRequestPrintHeader = {
  companyAddress: "Abc, 123, Sample, Malamig, City Of Mandaluyong, Ncr, Second District",
  companyName: "Your Company Name Here",
  logoFileName: "",
  logoImageUrl: "",
  telephoneNo: "0967-237-4514",
  vatRegTin: "000-000-000-000",
};

export const emptyPurchaseRequestItem: PurchaseRequestItem = {
  id: "draft-item",
  itemId: "",
  serviceMaintenanceId: "",
  itemCode: "",
  barcode: "",
  description: "",
  uom: "PC",
  quantity: 1,
  lotNo: "",
  expiryDate: "",
  cost: 0,
  vatInclusive: false,
  responsibilityCenterId: "",
  responsibilityCenter: "",
};

export function enrichPurchaseRequestPrintRecord(
  record: PurchaseRequestRecord,
  company?: PurchaseRequestPrintCompany | null,
  fallbackLogoUrl = "",
): PurchaseRequestRecord {
  return {
    ...record,
    companyName: company?.name ?? record.companyName,
    companyAddress: company?.address ?? record.companyAddress,
    telephoneNo: company?.contactNumber ?? record.telephoneNo,
    companyWebsite: company?.website ?? "",
    vatRegTin: company?.tin ? FormatTinNumber(company.tin) : record.vatRegTin,
    logoImageUrl: company?.logoUrl ?? (record.logoImageUrl || fallbackLogoUrl),
  };
}

export function createBlankPurchaseRequestAccountingEntry(): PurchaseRequestAccountingEntry {
  return createPurchaseRequestAccountingEntry();
}

export const PurchaseRequestMaterialPlanRecords: Array<
  AppCopyFromRecord & {
  items: PurchaseRequestItem[];
  }
> = [];

export function createPurchaseRequestFormValues(record?: PurchaseRequestRecord): PurchaseRequestFormValues {
  if (record) {
    const normalizedRecord = normalizePurchaseRequestRecordDefaults(record);

    return {
      ...normalizedRecord,
      items: normalizedRecord.items.map((item) => ({ ...item })),
      accountingEntries: normalizedRecord.accountingEntries.map((entry) => ({ ...entry })),
    };
  }

  const transNo = "";

  return {
    ...DefaultPurchaseRequestPrintHeader,
    vceCode: "",
    vceName: "",
    purchaseType: "",
    transNo,
    prDate: new Date().toISOString().slice(0, 10),
    status: "Draft",
    currency: "PHP",
    exchangeRate: 1,
    bomNo: "",
    projectCode: "",
    projectName: "",
    projectResponsibilityCenterId: "",
    vendorAddress: "",
    deliveryAddress: "",
    deliveryLocation: "",
    requestorPartyId: "",
    requestorCode: "",
    requestorName: "",
    partialDelivery: false,
    vatInclusive: false,
    remarks: "",
    forDepartment: "",
    responsibilityCenterId: "",
    responsibilityCenter: "",
    preparedBy: "",
    preparedByLabel: "Prepared by",
    preparedBySignatureFileName: "",
    preparedBySignatureImageUrl: "",
    approvedBy: "",
    approvedByLabel: "Approved by",
    approvedBySignatureFileName: "",
    approvedBySignatureImageUrl: "",
    accountingEntries: createPurchaseRequestAccountingEntries({
      refNo: transNo,
    }),
    items: [{ ...emptyPurchaseRequestItem, id: createPurchaseRequestId("item") }],
    attachments: [],
  };
}

export function createPurchaseRequestRecord(values: PurchaseRequestFormValues, id = createPurchaseRequestId("pr")): PurchaseRequestRecord {
  return {
    id,
    ...values,
    vatRegTin: FormatTinNumber(values.vatRegTin),
    status: normalizePurchaseRequestStatus(values.status),
    accountingEntries: (
      values.accountingEntries ??
      createPurchaseRequestAccountingEntries({
        partyCode: values.vceCode,
        partyName: values.vceName,
        refNo: values.transNo,
      })
    ).map((entry) => ({
      ...createBlankPurchaseRequestAccountingEntry(),
      ...entry,
      debit: Number(entry.debit) || 0,
      credit: Number(entry.credit) || 0,
    })),
    items: values.items.map((item) => ({
      ...item,
      id: item.id || createPurchaseRequestId("item"),
      quantity: Number(item.quantity) || 0,
      cost: Number(item.cost) || 0,
      vatInclusive: Boolean(item.vatInclusive ?? values.vatInclusive),
    })),
  };
}

export function getPurchaseRequestTotal(record: Pick<PurchaseRequestRecord, "items">) {
  return record.items.reduce((total, item) => total + getPurchaseRequestItemAmount(item), 0);
}

export function getPurchaseRequestItemAmount(item: PurchaseRequestItem) {
  return (Number(item.quantity) || 0) * (Number(item.cost) || 0);
}

export function formatPurchaseRequestCurrency(amount: number) {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatPurchaseRequestMoney(amount: number, currency: string) {
  const symbol = getPurchaseRequestCurrencySymbol(currency);

  return `${symbol}${formatPurchaseRequestCurrency(amount)}`;
}

function getPurchaseRequestCurrencySymbol(currency: string) {
  const symbols: Record<string, string> = {
    EUR: "€",
    JPY: "¥",
    PHP: "₱",
    USD: "$",
  };

  if (symbols[currency]) {
    return symbols[currency];
  }

  switch (currency) {
    case "PHP":
      return "₱";
    case "USD":
      return "$";
    case "JPY":
      return "¥";
    case "EUR":
      return "€";
    default:
      return currency ? `${currency} ` : "";
  }
}

export function formatPurchaseRequestDate(value: string) {
  if (!value) {
    return "";
  }

  const [year, month, day] = value.split("-");

  if (!year || !month || !day) {
    return value;
  }

  return `${month}/${day}/${year}`;
}

function createPurchaseRequestAccountingEntries({
  partyCode = "",
  partyName = "",
  refNo = "",
}: {
  partyCode?: string;
  partyName?: string;
  refNo?: string;
} = {}) {
  return [
    createPurchaseRequestAccountingEntry({
      accountTitle: "Purchase Request Clearing",
      debit: 0,
      particulars: "Purchase request accrual",
      refNo,
    }),
    createPurchaseRequestAccountingEntry({
      accountTitle: "Accounts Payable",
      credit: 0,
      partyCode,
      partyName,
      particulars: "Purchase request accrual",
      refNo,
    }),
  ];
}

function createPurchaseRequestAccountingEntry(entry: Partial<PurchaseRequestAccountingEntry> = {}): PurchaseRequestAccountingEntry {
  return {
    id: createPurchaseRequestId("accounting"),
    accountCode: "",
    accountTitle: "",
    debit: 0,
    credit: 0,
    partyCode: "",
    partyName: "",
    particulars: "",
    vatType: "",
    atcCode: "",
    responsibilityCenter: "",
    refNo: "",
    ...entry,
  };
}

function normalizePurchaseRequestRecordDefaults(record: Partial<PurchaseRequestRecord>): PurchaseRequestRecord {
  const transNo = record.transNo ?? "";

  return {
    id: record.id ?? createPurchaseRequestId("pr"),
    companyAddress: record.companyAddress ?? DefaultPurchaseRequestPrintHeader.companyAddress,
    companyName: record.companyName ?? DefaultPurchaseRequestPrintHeader.companyName,
    logoFileName: record.logoFileName ?? DefaultPurchaseRequestPrintHeader.logoFileName,
    logoImageUrl: record.logoImageUrl ?? DefaultPurchaseRequestPrintHeader.logoImageUrl,
    telephoneNo: record.telephoneNo ?? DefaultPurchaseRequestPrintHeader.telephoneNo,
    vatRegTin: record.vatRegTin ?? DefaultPurchaseRequestPrintHeader.vatRegTin,
    vceCode: record.vceCode ?? "",
    vceName: record.vceName ?? "",
    purchaseType: record.purchaseType ?? "",
    transNo,
    prDate: record.prDate ?? new Date().toISOString().slice(0, 10),
    status: normalizePurchaseRequestStatus(record.status),
    currency: record.currency ?? "PHP",
    exchangeRate: Number(record.exchangeRate) || 1,
    bomNo: record.bomNo ?? "",
    projectCode: record.projectCode ?? "",
    projectName: record.projectName ?? "",
    projectResponsibilityCenterId: record.projectResponsibilityCenterId ?? "",
    vendorAddress: record.vendorAddress ?? "",
    deliveryAddress: record.deliveryAddress ?? "",
    deliveryLocation: record.deliveryLocation ?? "",
    requestorPartyId: record.requestorPartyId ?? "",
    requestorCode: record.requestorCode ?? "",
    requestorName: record.requestorName ?? "",
    partialDelivery: record.partialDelivery ?? false,
    vatInclusive: record.vatInclusive ?? false,
    remarks: record.remarks ?? "",
    forDepartment: record.forDepartment ?? record.responsibilityCenter ?? "",
    responsibilityCenterId: record.responsibilityCenterId ?? "",
    responsibilityCenter: record.responsibilityCenter ?? record.forDepartment ?? "",
    preparedBy: record.preparedBy ?? "",
    preparedByLabel: record.preparedByLabel ?? "Prepared by",
    preparedBySignatureFileName: record.preparedBySignatureFileName ?? "",
    preparedBySignatureImageUrl: record.preparedBySignatureImageUrl ?? "",
    approvedBy: record.approvedBy ?? "",
    approvedByLabel: record.approvedByLabel ?? "Approved by",
    approvedBySignatureFileName: record.approvedBySignatureFileName ?? "",
    approvedBySignatureImageUrl: record.approvedBySignatureImageUrl ?? "",
    accountingEntries:
      record.accountingEntries?.map((entry) =>
        createPurchaseRequestAccountingEntry({
          ...entry,
          debit: Number(entry.debit) || 0,
          credit: Number(entry.credit) || 0,
        }),
      ) ??
      createPurchaseRequestAccountingEntries({
        partyCode: record.vceCode ?? "",
        partyName: record.vceName ?? "",
        refNo: transNo,
      }),
    items: (record.items ?? [{ ...emptyPurchaseRequestItem }]).map((item) => ({
      ...emptyPurchaseRequestItem,
      ...item,
      id: item.id || createPurchaseRequestId("item"),
      quantity: Number(item.quantity) || 0,
      cost: Number(item.cost) || 0,
      vatInclusive: Boolean(item.vatInclusive ?? record.vatInclusive ?? false),
    })),
    attachments: record.attachments ?? [],
  };
}

function normalizePurchaseRequestStatus(status: unknown): PurchaseRequestStatus {
  const value = String(status ?? "");

  if (value === "Draft" || value === "For Approval" || value === "Returned for Revision" || value === "Closed" || value === "Disapproved" || value === "Cancelled") {
    return value;
  }

  if (value === "RETURNED_FOR_REVISION") return "Returned for Revision";
  if (value === "Open") return "For Approval";
  if (value === "Approved" || value === "Posted") return "Closed";

  return "Draft";
}

export function createPurchaseRequestId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Why a Purchase Request can no longer be edited, or undefined when it can.
 * A request stays editable (even when Closed) until a Purchase Order copied from it is Closed; the backend enforces the same rule.
 */
export function getPurchaseRequestEditLockReason(
  request: { id: string; status: string; transNo: string },
  purchaseOrders: Array<{ prNo: string; purchaseRequestId?: string; status: string; transNo: string }>,
) {
  // A request stays editable (even when Closed) until a Purchase Order copied from it is Closed.
  const transNo = request.transNo.trim().toLowerCase();
  const linkedOrder = purchaseOrders.find(
    (order) =>
      order.status === "Closed" &&
      (order.purchaseRequestId === request.id || (Boolean(transNo) && order.prNo.trim().toLowerCase() === transNo)),
  );
  return linkedOrder ? `${request.transNo} is already copied to Closed Purchase Order ${linkedOrder.transNo} and cannot be edited.` : undefined;
}

/**
 * Purchase Order numbers named in the backend error raised when a removed PR line is still referenced by a PO,
 * e.g. "Cannot remove Purchase Request line 3 because it is referenced by Purchase Order POTMP-000001, PO-000002."
 */
export function parseLinkedPurchaseOrderNumbers(message: string): string[] {
  const match = /referenced by Purchase Order (.+?)\.?$/.exec(message.trim());
  if (!match?.[1]) return [];
  return match[1].split(",").map((orderNo) => orderNo.trim()).filter(Boolean);
}
