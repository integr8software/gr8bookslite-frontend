import { RequestForPaymentStatuses } from "@gr8books/frontend/products/books/constants/cash-disbursements/request-for-payment/RequestForPaymentConstants";
import type {
  RequestForPaymentFormValues,
  RequestForPaymentItem,
  RequestForPaymentRecord,
  RequestForPaymentStatus,
} from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import { formatMoneyNumberDisplayValue, parseMoneyNumberInput } from "@gr8books/frontend/shared/utils/money.util";
import { formatAmount } from "@gr8books/frontend/shared/utils/currency.util";
import { addDays, todayDateValue, toManilaStartOfDayIso } from "@gr8books/frontend/shared/utils/date.util";
import { calculateDisbursementLineTaxFields } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/DisbursementLineTaxData";
import { PurchaseOrderHref } from "@gr8books/frontend/products/books/constants/purchasing/purchase-order/PurchaseOrderConstants";
import { AccountsPayableVoucherHref } from "@gr8books/frontend/products/books/constants/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherConstants";
import type { ModuleReferenceRow } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleReferenceTable";
import type { AlphanumericTaxCode } from "@gr8books/frontend/shared/types/tax/AlphanumericTaxCodeTypes";
import type { ModuleDataEntryClearAction } from "@gr8books/frontend/products/books/types/editable-entry-tables/DataEntryTypes";

export type RequestForPaymentHeaderPayee = { partyCode?: string; partyName?: string; remarks?: string };

/** New lines start with the header payee as their Supplier/Payee and the header Remarks as Particulars. */
export function createBlankRequestForPaymentItem(headerPayee: RequestForPaymentHeaderPayee = {}): RequestForPaymentItem {
  return {
    id: `rfp-item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: todayDateValue(),
    particulars: headerPayee.remarks ?? "",
    responsibilityCenterCode: "",
    responsibilityCenterName: "",
    supplierCode: headerPayee.partyCode ?? "",
    supplierName: headerPayee.partyName ?? "",
    disbursementType: "",
    vatType: "",
    atcCode: "",
    amount: "",
    atcTreatment: "None",
    vatPercent: "",
    vatAmount: "0.00",
    netAmount: "0.00",
    atcPercent: "",
    atcAmount: "0.00",
    grossAmount: "0.00",
    disburseAmount: "0.00",
    remarks: "",
  };
}

function hasRequestForPaymentItemData(item: RequestForPaymentItem, headerPayee: RequestForPaymentHeaderPayee) {
  const isHeaderPayee = item.supplierCode === (headerPayee.partyCode ?? "") && item.supplierName === (headerPayee.partyName ?? "");
  return Boolean(
    item.sourceModule ||
      item.disbursementType.trim() ||
      item.particulars.trim() ||
      item.vatType.trim() ||
      item.atcCode.trim() ||
      item.responsibilityCenterName.trim() ||
      parseMoneyNumberInput(item.amount) > 0 ||
      (!isHeaderPayee && (item.supplierCode.trim() || item.supplierName.trim())),
  );
}

function isRequestForPaymentItemComplete(item: RequestForPaymentItem) {
  return Boolean(item.disbursementType.trim() && item.supplierName.trim() && item.particulars.trim() && parseMoneyNumberInput(item.amount) > 0);
}

/** Row clearing used by the item table menu; mirrors clearPettyCashVoucherItems. */
export function clearRequestForPaymentItems(
  items: RequestForPaymentItem[],
  action: ModuleDataEntryClearAction,
  headerPayee: RequestForPaymentHeaderPayee,
) {
  const nextItems =
    action === "all"
      ? []
      : items.filter((item) => {
          const hasData = hasRequestForPaymentItemData(item, headerPayee);
          if (action === "with-data") return !hasData;
          if (action === "incomplete") return isRequestForPaymentItemComplete(item);
          return hasData;
        });
  return nextItems.length > 0 ? nextItems : [createBlankRequestForPaymentItem(headerPayee)];
}

/**
 * Keeps lines on the header payee when it changes: copied lines always follow it, and
 * manual lines follow it while they still show the previous header payee or no payee.
 */
export function syncRequestForPaymentItemsWithPayee(
  items: RequestForPaymentItem[],
  previous: RequestForPaymentHeaderPayee,
  next: RequestForPaymentHeaderPayee,
) {
  return items.map((item) => {
    const followsHeader =
      Boolean(item.sourceModule) ||
      (!item.supplierCode && !item.supplierName) ||
      (item.supplierCode === (previous.partyCode ?? "") && item.supplierName === (previous.partyName ?? ""));
    return followsHeader
      ? { ...item, partyId: undefined, supplierCode: next.partyCode ?? "", supplierName: next.partyName ?? "" }
      : item;
  });
}

/**
 * Header Remarks carry over to line Particulars, as in Cash Vouchers: manual lines follow while
 * their Particulars are empty or still show the previous Remarks; copied lines keep their source text.
 */
export function syncRequestForPaymentItemsWithRemarks(items: RequestForPaymentItem[], previousRemarks: string, nextRemarks: string) {
  return items.map((item) =>
    !item.sourceModule && (!item.particulars.trim() || item.particulars === previousRemarks) ? { ...item, particulars: nextRemarks } : item,
  );
}

export function createRequestForPaymentFormValues(
  record?: RequestForPaymentRecord,
  transactionNo = "",
  baseCurrencyCode = "PHP",
): RequestForPaymentFormValues {
  if (record?.formValues) {
    return {
      ...record.formValues,
      items: record.formValues.items.map((item) => ({ ...item })),
      attachments: record.formValues.attachments.map((item) => ({ ...item })),
    };
  }

  if (record) {
    return {
      transactionNo: record.transactionNo,
      documentDate: record.documentDate,
      dateNeeded: record.dateNeeded,
      status: record.status,
      partyCode: record.partyCode,
      partyName: record.partyName,
      termId: record.termId ?? "",
      termName: record.termName ?? "",
      paymentTypeId: record.paymentTypeId ?? "",
      paymentTypeName: record.paymentTypeName ?? "",
      responsibilityCenter: record.responsibilityCenterName,
      responsibilityCenterCode: record.responsibilityCenterCode,
      projectCode: record.projectCode ?? "",
      projectName: record.projectName ?? "",
      bankId: record.bankId ?? "",
      bankName: record.bankName ?? "",
      bankAccountNo: record.bankAccountNo ?? "",
      toBank: record.toBank ?? "",
      toAccountNo: record.toAccountNo ?? "",
      allowPartialPayments: record.allowPartialPayments ?? false,
      currency: record.currency || baseCurrencyCode,
      exchangeRate: "1.00",
      remarks: record.remarks,
      items: [
        {
          ...createBlankRequestForPaymentItem({ partyCode: record.partyCode, partyName: record.partyName }),
          date: record.documentDate,
          amount: formatMoneyNumberDisplayValue(String(record.amount)),
          particulars: record.remarks,
          responsibilityCenterCode: record.responsibilityCenterCode,
          responsibilityCenterName: record.responsibilityCenterName,
        },
      ],
      attachments: [],
    };
  }

  const today = todayDateValue();
  const nextWeek = addDays(new Date(), 7);

  return {
    transactionNo,
    documentDate: today,
    // Date Needed is a date and time; the default is 00:00 Manila time one week after today.
    dateNeeded: toManilaStartOfDayIso(nextWeek ? nextWeek.toISOString().slice(0, 10) : today),
    status: RequestForPaymentStatuses.open,
    partyCode: "",
    partyName: "",
    termId: "",
    termName: "",
    paymentTypeId: "",
    paymentTypeName: "",
    responsibilityCenter: "",
    responsibilityCenterCode: "",
    projectCode: "",
    projectName: "",
    bankId: "",
    bankName: "",
    bankAccountNo: "",
    toBank: "",
    toAccountNo: "",
    allowPartialPayments: false,
    currency: baseCurrencyCode,
    exchangeRate: "1.00",
    remarks: "",
    items: [createBlankRequestForPaymentItem()],
    attachments: [],
  };
}

/**
 * Screen preview of a line's VAT and EWT amounts, using the calculation shared with
 * Petty Cash Voucher. The backend recalculates the same figures on save.
 */
export function calculateRequestForPaymentItemTaxFields(
  item: Pick<RequestForPaymentItem, "amount" | "vatType" | "atcCode" | "atcTreatment">,
  taxCodes: AlphanumericTaxCode[] = [],
) {
  return calculateDisbursementLineTaxFields(item.amount, item.vatType, item.atcCode, taxCodes, item.atcTreatment ?? "None");
}

export function calculateRequestForPaymentTotals(items: RequestForPaymentItem[]) {
  const sum = (field: "amount" | "grossAmount" | "netAmount" | "vatAmount" | "atcAmount" | "disburseAmount") =>
    Math.round(items.reduce((total, item) => total + parseMoneyNumberInput(item[field]), 0) * 100) / 100;
  const disburseAmount = sum("disburseAmount");
  return {
    amount: sum("amount"),
    grossAmount: sum("grossAmount"),
    netAmount: sum("netAmount"),
    vatAmount: sum("vatAmount"),
    atcAmount: sum("atcAmount"),
    disburseAmount,
    /** Net amount payable; the header amount of the request. */
    totalAmount: disburseAmount,
    totalItems: items.length,
  };
}

const RequestForPaymentSourceLabels: Record<NonNullable<RequestForPaymentItem["sourceModule"]>, string> = {
  PO: "Purchase Order",
  APV: "Accounts Payable Voucher",
};

/** Reference Information rows, one per copied source document (Cash Advance pattern). */
export function createRequestForPaymentReferenceRows(items: RequestForPaymentItem[]): ModuleReferenceRow[] {
  const rows = new Map<string, { row: ModuleReferenceRow; amount: number }>();
  items.forEach((item) => {
    if (!item.sourceModule || !item.sourceRecordId) return;
    const key = `${item.sourceModule}:${item.sourceRecordId}`;
    const amount = item.sourceAmountSnapshot ?? 0;
    const existing = rows.get(key);
    if (existing) {
      existing.amount += amount;
      return;
    }
    rows.set(key, {
      amount,
      row: {
        moduleRefNo: item.sourceTransactionNoSnapshot || key,
        sourceModule: RequestForPaymentSourceLabels[item.sourceModule],
        referenceDate: item.date || undefined,
        href: `${item.sourceModule === "PO" ? PurchaseOrderHref : AccountsPayableVoucherHref}/view/${item.sourceRecordId}`,
      },
    });
  });
  return [...rows.values()].map(({ row, amount }) => ({ ...row, amount: formatAmount(amount) }));
}

export function formatRequestForPaymentAmount(value: number) {
  return formatAmount(value);
}

export function createRequestForPaymentRecord(
  values: RequestForPaymentFormValues,
  status: RequestForPaymentStatus,
  existing?: RequestForPaymentRecord,
): RequestForPaymentRecord {
  const now = new Date().toISOString();
  const totals = calculateRequestForPaymentTotals(values.items);

  return {
    id: existing?.id ?? `rfp-rec-${Date.now()}`,
    transactionNo: values.transactionNo,
    documentDate: values.documentDate,
    dateNeeded: values.dateNeeded,
    partyCode: values.partyCode,
    partyName: values.partyName,
    termId: values.termId,
    termName: values.termName,
    paymentTypeId: values.paymentTypeId,
    paymentTypeName: values.paymentTypeName,
    responsibilityCenterCode: values.responsibilityCenterCode,
    responsibilityCenterName: values.responsibilityCenter || "",
    projectCode: values.projectCode,
    projectName: values.projectName,
    bankId: values.bankId,
    bankName: values.bankName,
    bankAccountNo: values.bankAccountNo,
    toBank: values.toBank,
    toAccountNo: values.toAccountNo,
    amount: totals.totalAmount,
    currency: values.currency,
    remarks: values.remarks,
    status,
    createdBy: existing?.createdBy ?? "Raymark B. Arsicolo",
    createdAt: existing?.createdAt ?? now,
    updatedBy: "Raymark B. Arsicolo",
    updatedAt: now,
    formValues: {
      ...values,
      status,
      items: values.items.map((item) => ({ ...item })),
      attachments: values.attachments.map((item) => ({ ...item })),
    },
  };
}
