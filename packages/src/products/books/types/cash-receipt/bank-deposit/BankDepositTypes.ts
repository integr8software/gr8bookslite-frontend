export type BankDepositStatus = "DRAFT" | "POSTED" | "CANCELLED";
export type BankDepositStatusFilter = BankDepositStatus | "all";
export type BankDepositListFilters = {
  query: string;
  status: BankDepositStatusFilter;
  dateRange: { from: string; to: string };
};
export type BankDepositSourceType = "OFFICIAL_RECEIPT" | "COLLECTION_RECEIPT" | "ACKNOWLEDGEMENT_RECEIPT" | "PROVISIONAL_RECEIPT";

export type BankDepositSourceWarning = {
  sourceType: BankDepositSourceType;
  sourceDetailId: string;
  sourceTransactionId: string;
  sourceTransactionNo: string;
  reason: "MISSING_CHECK_NUMBER";
};

export type BankDepositSource = {
  sourceType: BankDepositSourceType;
  sourceDetailId: string;
  sourceTransactionId: string;
  sourceTransactionNo: string;
  sourceDocumentDate: string;
  partyName: string;
  paymentMethod: string;
  checkNo: string | null;
  amount: number;
  currencyCode: string;
};

export type BankDeposit = {
  id: string;
  branchUnitId: number;
  transactionNo: string;
  depositDate: string;
  currencyCode: string;
  depositSlipNo: string | null;
  remarks: string | null;
  totalAmount: number;
  status: BankDepositStatus;
  bankAccount: { id: string; bankName: string; branch: string | null; accountNumber: string; accountName: string; accountCode: string };
  details: BankDepositSource[];
  createdAt: string;
  updatedAt: string;
  postedAt: string | null;
};

export type BankDepositFormValues = {
  branchUnitId: number;
  bankAccountId: string;
  depositDate: string;
  depositSlipNo: string;
  remarks: string;
  sources: Array<{ sourceType: BankDepositSourceType; sourceDetailId: string }>;
};
