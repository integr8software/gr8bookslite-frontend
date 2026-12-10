import type { PettyCashVoucherCopyDocument } from "@gr8books/frontend/products/books/data/cash-disbursements/petty-cash-voucher/PettyCashVoucherCopyFromData";
import {
  fetchRequestForPaymentById,
  fetchRequestForPaymentList,
} from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentService";
import {
  fetchAccountsPayableVoucher,
  fetchAccountsPayableVouchers,
} from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import type { RequestForPaymentRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/request-for-payment/RequestForPaymentTypes";
import type { AccountsPayableVoucherRecord } from "@gr8books/frontend/products/books/types/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherTypes";

function eligible(status: string) {
  return ["Approved", "Posted", "Saved", "Closed"].includes(status);
}

function requestForPayment(record: RequestForPaymentRecord): PettyCashVoucherCopyDocument {
  return {
    id: record.id,
    source: "Request For Payment",
    sourceNo: record.transactionNo,
    documentDate: record.documentDate,
    partyCode: record.partyCode,
    partyName: record.partyName,
    currency: record.currency,
    exchangeRate: record.formValues?.exchangeRate,
    // Only what vouchers have not taken yet can be paid (the backend rejects more).
    amount: record.balanceAmount ?? record.amount,
    remarks: record.remarks,
    projectCode: record.projectCode,
    projectName: record.projectName,
    responsibilityCenterCode: record.responsibilityCenterCode,
    responsibilityCenterName: record.responsibilityCenterName,
    lines: record.formValues?.items.filter((item) => item.availableAmount === undefined || item.availableAmount > 0).map((item) => ({
      sourceDetailId: item.id,
      amount: item.availableAmount ?? (Number(item.amount) || 0),
      particulars: item.particulars || item.sourceTransactionNoSnapshot || "",
      responsibilityCenterCode: item.responsibilityCenterCode,
      responsibilityCenterName: item.responsibilityCenterName,
    })),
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
        sourceDetailId: line.id,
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

export async function fetchPettyCashVoucherCopyDocuments(branchUnitId?: number | null) {
  const requests = [
    fetchRequestForPaymentList({ page: 1, limit: 100 }).then((response) =>
      // A Request for Payment is paid only while Approved; Closed ones are fully paid.
      response.data.filter((item) => item.status === "Approved").map(requestForPayment),
    ),
    fetchAccountsPayableVouchers({ branchUnitId, limit: 100 }).then((response) =>
      response.records.filter((item) => eligible(item.status)).map(accountsPayableVoucher),
    ),
  ];
  const settled = await Promise.allSettled(requests);
  const remote = settled.flatMap((result) => (result.status === "fulfilled" ? result.value : []));
  return remote.filter((document) => document.amount > 0);
}

export async function fetchPettyCashVoucherCopyDocument(document: PettyCashVoucherCopyDocument, branchUnitId?: number | null) {
  switch (document.source) {
    case "Request For Payment":
      return requestForPayment(await fetchRequestForPaymentById(document.id));
    case "Accounts Payable Voucher":
      return accountsPayableVoucher(await fetchAccountsPayableVoucher(document.id, { branchUnitId }));
  }
}
