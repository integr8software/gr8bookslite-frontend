export type BankDepositStatus = "DRAFT" | "POSTED" | "CANCELLED";

export type BankDepositSource = {
  sourceType: "OR" | "CR";
  sourceId: string;
  sourceNo: string;
  date: string;
  party: string;
  currencyCode: string;
  amount: number;
  sourceAccountId: string;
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
  status: BankDepositStatus;
  branchUnitId: number;
  createdAt: string;
  items: Array<Pick<BankDepositSource, "sourceType" | "sourceId" | "sourceNo" | "sourceAccountId" | "amount"> & {
    sourceAccountCode: string;
    sourceAccountTitle: string;
  }>;
};

export type BankDepositBank = { id: string; bankName: string; accountNumber: string; currencyCode: string | null };
