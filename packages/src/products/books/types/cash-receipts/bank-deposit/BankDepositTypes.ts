import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";

export type BankDepositStatus = "DRAFT" | "FOR_APPROVAL" | "DISAPPROVED" | "POSTED" | "CANCELLED";

export type BankDepositSource = {
  sourceType: "OR" | "CR";
  sourceId: string;
  sourceNo: string;
  date: string;
  party: string;
  currencyCode: string;
  exchangeRate: number;
  amount: number;
  sourceAccountId: string;
  sourceAccountCode: string;
  sourceAccountTitle: string;
};

export type BankDepositRecord = {
  id: string;
  depositNo: string;
  depositDate: string;
  bankAccountId: string;
  bankName: string;
  bankAccountNo: string;
  bankAccountCode: string;
  bankAccountTitle: string;
  depositSlipNo: string | null;
  currencyCode: string;
  totalAmount: number;
  remarks: string | null;
  attachments: TransactionAttachment[];
  status: BankDepositStatus;
  branchUnitId: number;
  createdAt: string;
  items: Array<Pick<BankDepositSource, "sourceType" | "sourceId" | "sourceNo" | "sourceAccountId" | "amount"> & {
    sourceAccountCode: string;
    sourceAccountTitle: string;
    partyName: string | null;
  }>;
};

export type BankDepositBank = { id: string; bankName: string; accountNumber: string; currencyCode: string | null; accountCode: string; accountTitle: string };

export type BankDepositAccountingColumnId = "accountCode" | "accountTitle" | "debit" | "credit" | "partyName" | "particulars";

export type BankDepositAccountingSource = Pick<BankDepositSource, "sourceType" | "sourceId" | "sourceNo" | "sourceAccountCode" | "sourceAccountTitle" | "amount"> & {
  party?: string;
  partyName?: string | null;
};

export type BankDepositAccountingRow = {
  id: string;
  accountCode: string;
  accountTitle: string;
  debit: number;
  credit: number;
  partyName: string;
  particulars: string;
};
