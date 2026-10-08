export type PettyCashCountDenominationItem = {
  id?: string;
  denomination: number;
  label?: string;
  quantity: number;
  amount: number;
};

export type PettyCashCountCheckItem = {
  id?: string;
  bankPayee: string;
  checkNo: string;
  checkDate?: string | null;
  amount: number;
};

export type PettyCashCountVoucherItem = {
  id?: string;
  pcvId?: string | null;
  pcvNo: string;
  pcvDate?: string | null;
  payeeParticulars?: string;
  amount: number;
};

export type PettyCashCountSheetRecord = {
  id: string;
  sheetNo: string;
  temporarySheetNo?: string | null;
  countDate: string;
  countTime: string;
  fundType: "PETTY_CASH" | "REVOLVING_FUND";
  pettyCashFundId?: string | null;
  pettyCashFundName: string;
  fundCode: string;
  custodianName: string;
  countedBy: string;
  location: string;
  remarks?: string;
  totalCashOnHand: number;
  totalChecksOnHand: number;
  totalCashAndChecks: number;
  totalOutstandingPcvs: number;
  actualPettyCashOnHand: number;
  authorizedFundAmount: number;
  overShortAmount: number;
  status: string;
  createdByUserId?: number | null;
  updatedByUserId?: number | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  preparedByName?: string;
  preparedByTitle?: string;
  preparedAt?: string | null;
  witnessedByName?: string;
  witnessedByTitle?: string;
  witnessedAt?: string | null;
  approvedByName?: string;
  approvedByTitle?: string;
  approvedAt?: string | null;
  denominations: PettyCashCountDenominationItem[];
  checks: PettyCashCountCheckItem[];
  vouchers: PettyCashCountVoucherItem[];
  createdAt: string;
  updatedAt?: string | null;
};

export type PettyCashCountSheetFormValues = {
  id?: string;
  sheetNo: string;
  countDate: string;
  countTime: string;
  fundType: "PETTY_CASH" | "REVOLVING_FUND";
  pettyCashFundId?: string;
  pettyCashFundName: string;
  fundCode: string;
  custodianName: string;
  countedBy: string;
  location: string;
  remarks?: string;
  totalCashOnHand: number;
  totalChecksOnHand: number;
  totalCashAndChecks: number;
  totalOutstandingPcvs: number;
  actualPettyCashOnHand: number;
  authorizedFundAmount: number;
  overShortAmount: number;
  status: string;
  preparedByName?: string;
  preparedByTitle?: string;
  witnessedByName?: string;
  witnessedByTitle?: string;
  approvedByName?: string;
  approvedByTitle?: string;
  denominations: PettyCashCountDenominationItem[];
  checks: PettyCashCountCheckItem[];
  vouchers: PettyCashCountVoucherItem[];
};
