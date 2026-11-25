import type {
  BankDeposit,
  BankDepositListFilters,
} from "@gr8books/frontend/products/books/types/cash-receipt/bank-deposit/BankDepositTypes";

export function filterBankDeposits(records: BankDeposit[], filters: BankDepositListFilters) {
  const query = filters.query.trim().toLowerCase();
  return records.filter((record) => {
    if (filters.status !== "all" && record.status !== filters.status) return false;
    if (filters.dateRange.from && record.depositDate < filters.dateRange.from) return false;
    if (filters.dateRange.to && record.depositDate > filters.dateRange.to) return false;
    if (!query) return true;
    return [
      record.transactionNo,
      record.bankAccount.bankName,
      record.bankAccount.accountName,
      record.bankAccount.accountNumber,
      record.bankAccount.accountCode,
      record.depositSlipNo,
      record.currencyCode,
    ].some((value) => value?.toLowerCase().includes(query));
  });
}

export function getBankDepositStatistics(records: BankDeposit[]) {
  return {
    total: records.length,
    draft: records.filter((record) => record.status === "DRAFT").length,
    posted: records.filter((record) => record.status === "POSTED").length,
    cancelled: records.filter((record) => record.status === "CANCELLED").length,
  };
}
