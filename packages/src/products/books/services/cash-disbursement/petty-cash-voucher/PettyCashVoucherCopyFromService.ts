import { getInitialReceivingReports } from "@gr8books/frontend/products/books/data/inventory/receiving-report/ReceivingReportData";
import { getPurchaseOrderItemAmounts, getPurchaseOrderTotals } from "@gr8books/frontend/products/books/data/purchasing/purchase-order/PurchaseOrderData";
import {
  PettyCashVoucherMockCopyDocuments,
  type PettyCashVoucherCopyDocument,
} from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-voucher/PettyCashVoucherCopyFromData";
import {
  fetchRequestForPaymentById,
  fetchRequestForPaymentList,
} from "@gr8books/frontend/products/books/services/cash-disbursement/request-for-payment/RequestForPaymentService";
import { fetchPurchaseOrder, fetchPurchaseOrders } from "@gr8books/frontend/products/books/services/purchasing/purchase-order/PurchaseOrderApi";
import {
  fetchAccountsPayableVoucher,
  fetchAccountsPayableVouchers,
} from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import { fetchCashAdvanceById, fetchCashAdvanceList } from "@gr8books/frontend/products/books/services/cash-disbursement/cash-advance/CashAdvanceApi";
import {
  fetchAdvancesToSuppliersById,
  fetchAdvancesToSuppliersList,
} from "@gr8books/frontend/products/books/services/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersApi";
import type { RequestForPaymentRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/request-for-payment/RequestForPaymentTypes";
import type { PurchaseOrderRecord } from "@gr8books/frontend/products/books/types/purchasing/purchase-order/PurchaseOrderTypes";
import type { AccountsPayableVoucherRecord } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";
import type { CashAdvanceRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-advance/CashAdvanceTypes";
import type { AdvancesToSuppliersRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/advances-to-suppliers/AdvancesToSuppliersTypes";

function eligible(status: string) {
  return ["Approved", "Posted", "Saved", "Closed"].includes(status);
}

function requestForPayment(record: RequestForPaymentRecord): PettyCashVoucherCopyDocument {
  return {
    id: record.id,
    source: "Request for Payment",
    sourceNo: record.transactionNo,
    documentDate: record.documentDate,
    partyCode: record.partyCode,
    partyName: record.partyName,
    currency: record.currency,
    exchangeRate: record.formValues?.exchangeRate,
    amount: record.amount,
    remarks: record.remarks,
    projectCode: record.projectCode,
    projectName: record.projectName,
    responsibilityCenterCode: record.responsibilityCenterCode,
    responsibilityCenterName: record.responsibilityCenterName,
    lines: record.formValues?.items.map((item) => ({
      amount: Number(item.amount) || 0,
      particulars: item.particulars || item.refNumber,
      responsibilityCenterCode: item.responsibilityCenterCode,
      responsibilityCenterName: item.responsibilityCenterName,
    })),
  };
}

function purchaseOrder(record: PurchaseOrderRecord): PettyCashVoucherCopyDocument {
  return {
    id: record.id,
    source: "Purchase Order",
    sourceNo: record.transNo,
    documentDate: record.documentDate,
    partyCode: record.vceCode,
    partyName: record.vceName,
    currency: record.currency,
    exchangeRate: record.exchangeRate,
    amount: getPurchaseOrderTotals(record).netAmount,
    remarks: record.remarks,
    projectCode: record.projectCode,
    projectName: record.projectName,
    lines: record.items.map((item) => {
      const amounts = getPurchaseOrderItemAmounts(item);
      const isVatInclusive = String(item.vatInclusive ?? "").toLowerCase() === "true";
      return {
        amount: amounts.grossAfterDiscount + (isVatInclusive ? 0 : amounts.vatAmount),
        particulars: item.itemName || item.itemCode,
        responsibilityCenterName: item.responsibilityCenter,
        vatType: item.vatType,
        atcCode: item.atcCode,
      };
    }),
  };
}

function accountsPayableVoucher(record: AccountsPayableVoucherRecord): PettyCashVoucherCopyDocument {
  return {
    id: record.id,
    source: "Accounts Payable Voucher",
    sourceNo: record.transactionNo,
    documentDate: record.documentDate,
    partyCode: record.partyCode,
    partyName: record.partyName,
    currency: record.currency,
    exchangeRate: record.exchangeRate,
    amount: record.amount,
    remarks: record.remarks,
    projectCode: record.projectCode,
    projectName: record.projectName,
    responsibilityCenterName: record.responsibilityCenter,
    lines: record.expenseLines.map((line) => {
      const accountingEntry = record.accountingEntries.find(
        (entry) => entry.accountCode.trim() === line.expenseAccountCode.trim(),
      );
      return {
        amount: Number(line.amount) || 0,
        particulars: line.particulars || record.remarks,
        disbursementType: line.expenseType,
        responsibilityCenterName: line.responsibilityCenter,
        supplierCode: line.partyCode || record.partyCode,
        supplierName: line.partyName || record.partyName,
        vatType: accountingEntry?.vatType ?? "",
        atcCode: accountingEntry?.atcCode ?? "",
      };
    }),
  };
}

function cashAdvance(record: CashAdvanceRecord): PettyCashVoucherCopyDocument {
  return {
    id: record.id,
    source: "Cash Advance",
    sourceNo: record.transNo,
    documentDate: record.documentDate,
    partyCode: record.partyCode,
    partyName: record.partyName,
    currency: record.currency || "PHP",
    exchangeRate: record.exchangeRate,
    amount: record.amount,
    remarks: record.remarks,
    projectCode: record.projectCode,
    projectName: record.projectName,
    lines: record.formValues?.items.map((item) => ({
      amount: Number(item.amount) || 0,
      particulars: item.particulars || record.remarks,
      responsibilityCenterName: item.responsibilityCenter,
      supplierCode: item.partyCode || record.partyCode,
      supplierName: item.partyName || record.partyName,
    })),
  };
}

function advancesToSuppliers(record: AdvancesToSuppliersRecord): PettyCashVoucherCopyDocument {
  return {
    id: record.id,
    source: "Advances To Suppliers",
    sourceNo: record.transactionNo,
    documentDate: record.documentDate,
    partyCode: record.partyCode,
    partyName: record.partyName,
    currency: record.currency || "PHP",
    exchangeRate: record.exchangeRate,
    amount: record.amount,
    remarks: record.remarks,
    projectCode: record.projectCode,
    projectName: record.projectName,
    responsibilityCenterCode: record.responsibilityCenterCode,
    responsibilityCenterName: record.responsibilityCenter,
    lines: [{ amount: record.amount, particulars: record.remarks || record.poReference, disbursementType: record.disbursementType }],
  };
}

export async function fetchPettyCashVoucherCopyDocuments(branchUnitId?: number | null) {
  const requests = [
    fetchRequestForPaymentList({ page: 1, limit: 100 }).then((response) =>
      response.data.filter((item) => eligible(item.status)).map(requestForPayment),
    ),
    fetchPurchaseOrders().then((records) => records.filter((item) => eligible(item.status)).map(purchaseOrder)),
    fetchAccountsPayableVouchers({ branchUnitId, limit: 100 }).then((response) =>
      response.records.filter((item) => eligible(item.status)).map(accountsPayableVoucher),
    ),
    fetchCashAdvanceList({ page: 1, limit: 100 }).then((response) =>
      response.data.filter((item) => eligible(item.status)).map(cashAdvance),
    ),
    fetchAdvancesToSuppliersList({ page: 1, limit: 100 }).then((response) =>
      response.data.filter((item) => eligible(item.status)).map(advancesToSuppliers),
    ),
  ];
  const settled = await Promise.allSettled(requests);
  const remote = settled.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
  const receiving = getInitialReceivingReports()
    .filter((item) => eligible(item.status))
    .map((record): PettyCashVoucherCopyDocument => ({
      id: record.id,
      source: "Receiving Report",
      sourceNo: record.transactionNo,
      documentDate: record.documentDate,
      partyCode: record.vceCode,
      partyName: record.vceName,
      currency: record.formValues?.currency || "PHP",
      exchangeRate: record.formValues?.exchangeRate,
      amount: record.netAmount,
      remarks: record.formValues?.remarks || "",
      projectCode: record.formValues?.projectCode,
      projectName: record.formValues?.projectName,
      responsibilityCenterName: record.formValues?.responsibilityCenter,
      lines: record.formValues?.lines.map((line) => ({
        amount: Number(line.netAmount) || Number(line.grossAmount) || 0,
        particulars: line.description || line.itemCode,
        responsibilityCenterName: line.responsibilityCenter,
      })),
    }));
  return [...remote, ...receiving, ...PettyCashVoucherMockCopyDocuments].filter((document) => document.amount > 0);
}

export async function fetchPettyCashVoucherCopyDocument(document: PettyCashVoucherCopyDocument, branchUnitId?: number | null) {
  switch (document.source) {
    case "Request for Payment":
      return requestForPayment(await fetchRequestForPaymentById(document.id));
    case "Purchase Order":
      return purchaseOrder(await fetchPurchaseOrder(document.id));
    case "Accounts Payable Voucher":
      return accountsPayableVoucher(await fetchAccountsPayableVoucher(document.id, { branchUnitId }));
    case "Cash Advance":
      return cashAdvance(await fetchCashAdvanceById(document.id));
    case "Advances To Suppliers":
      return advancesToSuppliers(await fetchAdvancesToSuppliersById(document.id));
    default:
      return document;
  }
}
