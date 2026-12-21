import type { BankDepositAccountingColumnId } from "@gr8books/frontend/products/books/types/cash-receipts/bank-deposit/BankDepositTypes";

export const BankDepositHref = "/books/cash-receipts/bank-deposit";

export const BankDepositAccountingColumnIds = ["accountCode", "accountTitle", "debit", "credit", "partyName", "particulars"] as const;
export const BankDepositAccountingColumnLabels = {
  accountCode: "Account Code",
  accountTitle: "Account Title",
  debit: "Debit",
  credit: "Credit",
  partyName: "Party Name",
  particulars: "Particulars",
};
export const BankDepositAccountingColumnWidths = {
  accountCode: 170,
  accountTitle: 390,
  debit: 150,
  credit: 150,
  partyName: 210,
  particulars: 190,
};
export const BankDepositAccountingRequiredColumns = new Set<BankDepositAccountingColumnId>(["accountCode", "accountTitle", "debit", "credit"]);
export const BankDepositAccountingPreferencesKey = "gr8books:bank-deposit-accounting-columns:v4";
