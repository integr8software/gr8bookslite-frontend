import type { TransactionAttachment } from "@gr8books/frontend/products/books/types/transaction-setup/TransactionAttachmentTypes";

export type PcfRfCountSheetFundType = "PETTY_CASH" | "REVOLVING_FUND";
/** API status codes. Submitting is FOR_APPROVAL when PRCS has an active approval rule, otherwise APPROVED at once. */
export type PcfRfCountSheetStatus = "DRAFT" | "FOR_APPROVAL" | "APPROVED" | "DISAPPROVED" | "CANCELLED";
/** Form-only status of a new sheet that has not been saved yet (as in Petty Cash Voucher); the first save makes it DRAFT. */
export type PcfRfCountSheetFormStatus = "OPEN" | PcfRfCountSheetStatus;
/** What a save sends: keep as a draft, or submit. */
export type PcfRfCountSheetSaveStatus = "DRAFT" | "FOR_APPROVAL";
export type PcfRfDenominationKind = "BILL" | "COIN";

/** One counted denomination. Quantity is a whole number; amount = denomination x quantity. */
export type PcfRfCountSheetDenominationItem = {
  id?: string;
  denomination: number;
  kind: PcfRfDenominationKind | null;
  label: string;
  quantity: number;
  amount: number;
};

/** Unreleased check pulled from a Disbursement Voucher (Date, DV No., Bank, Check No., Payee, Amt.). */
export type PcfRfCountSheetCheckItem = {
  id?: string | null;
  dvId: string | null;
  dvNo: string | null;
  checkDate: string | null;
  bankName: string;
  checkNo: string;
  payee: string;
  /** Combined text kept for checks entered by hand before the DV pull. */
  bankPayee: string;
  amount: number;
};

/** Outstanding PCV (petty cash) or RF (revolving fund). */
export type PcfRfCountSheetVoucherItem = {
  id?: string | null;
  sourceModule: "PCV" | "RF";
  sourceId: string | null;
  voucherNo: string;
  date: string | null;
  payee: string;
  particulars: string;
  amount: number;
};

export type PcfRfCountSheetRecord = {
  id: string;
  sheetNo: string;
  temporarySheetNo?: string | null;
  countDate: string;
  countTime: string;
  fundType: PcfRfCountSheetFundType;
  custodianPartyId: string | null;
  /** Custodian code and name as saved on the sheet. */
  custodianCodeSnapshot: string | null;
  custodianNameSnapshot: string;
  responsibilityCenterId: string | null;
  responsibilityCenterCode: string | null;
  responsibilityCenterName: string | null;
  remarks: string;
  attachments: TransactionAttachment[];
  totalCashOnHand: number;
  totalUnreleasedChecks: number;
  totalCashAndChecks: number;
  totalOutstandingPcvs: number;
  actualPettyCashOnHand: number;
  authorizedFundAmount: number;
  overShortAmount: number;
  status: PcfRfCountSheetStatus;
  createdByUserId?: number | null;
  updatedByUserId?: number | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  approvedByUserId?: number | null;
  approvedBy?: string | null;
  approvedAt?: string | null;
  disapprovedAt?: string | null;
  cancelledAt?: string | null;
  denominations: PcfRfCountSheetDenominationItem[];
  checks: PcfRfCountSheetCheckItem[];
  vouchers: PcfRfCountSheetVoucherItem[];
  createdAt: string;
  updatedAt?: string | null;
};

/** The authorized fund amount is entered on the sheet; the sheet number comes from the fund type's sequence. */
export type PcfRfCountSheetFormValues = {
  id?: string;
  sheetNo: string;
  countDate: string;
  /** 24-hour HH:mm from the time picker. */
  countTime: string;
  fundType: PcfRfCountSheetFundType;
  custodianPartyId: string;
  custodianCodeSnapshot: string;
  custodianNameSnapshot: string;
  responsibilityCenterId: string;
  responsibilityCenterCode: string;
  responsibilityCenterName: string;
  remarks: string;
  attachments: TransactionAttachment[];
  authorizedFundAmount: number;
  status: PcfRfCountSheetFormStatus;
  denominations: PcfRfCountSheetDenominationItem[];
};

/** A submitted (For Approval or Approved) sheet of the same fund type, custodian and count date. */
export type PcfRfCountSheetDuplicate = {
  id: string;
  sheetNo: string;
  countTime: string;
  status: string;
};

/** Totals shown while editing; the server recomputes them on save. */
export type PcfRfCountSheetTotals = {
  totalCashOnHand: number;
  totalUnreleasedChecks: number;
  totalCashAndChecks: number;
  totalOutstandingPcvs: number;
  actualPettyCashOnHand: number;
  overShortAmount: number;
};

export type PcfRfCountSheetCustodianOption = {
  value: string;
  name: string;
  label: string;
};

export type PcfRfCountSheetFormErrors = Partial<
  Record<"sheetNo" | "countDate" | "countTime" | "custodianPartyId" | "fundType" | "authorizedFundAmount" | "denominations", string>
>;

/** Everything the print view needs, whether it renders a saved record or an unsaved form. */
export type PcfRfCountSheetPrintData = Omit<PcfRfCountSheetFormValues, "status" | "custodianPartyId" | "attachments"> &
  PcfRfCountSheetTotals & {
    status: PcfRfCountSheetFormStatus;
    checks: PcfRfCountSheetCheckItem[];
    vouchers: PcfRfCountSheetVoucherItem[];
    /** Prepared By is the creator and Approved By the approver; Witnessed By is left blank for signing. */
    preparedBy: string | null;
    preparedAt: string | null;
    approvedBy: string | null;
    approvedAt: string | null;
  };

/** One Customized Reports count sheet report per fund type, each with its own saved layout. */
export type PcfRfCountSheetReportDefinition = {
  reportId: string;
  /** Backend customized-report layout code (the module itself stays PRCS). */
  layoutCode: string;
  label: string;
};

/** Formatted values the PCF/RF Count Sheet Customized Report renders; every value is display text. */
export type PcfRfCountSheetReportData = {
  companyName: string;
  companyAddress: string;
  companyTinLine: string;
  companyContactLine: string;
  logoImageUrl: string;
  reportTitle: string;
  fundTypeLabel: string;
  custodianName: string;
  custodianCode: string;
  responsibilityCenter: string;
  responsibilityCenterCode: string;
  countDate: string;
  countTime: string;
  sheetNo: string;
  remarks: string;
  /** Section A rows (the Customized Reports table). */
  items: Array<{ denomination: string; denominationType: string; quantity: string; amount: string }>;
  checks: Array<{ checkDate: string; dvNo: string; bankName: string; checkNo: string; payee: string; amount: string }>;
  vouchers: Array<{ voucherNo: string; date: string; payee: string; particulars: string; amount: string }>;
  outstandingSectionTitle: string;
  voucherNumberLabel: string;
  outstandingTotalLabel: string;
  outstandingLessLabel: string;
  actualFundLabel: string;
  totalCashOnHand: string;
  totalUnreleasedChecks: string;
  totalCashAndChecks: string;
  totalOutstandingVouchers: string;
  actualFundOnHand: string;
  authorizedFundAmount: string;
  overShortAmount: string;
  preparedByName: string;
  preparedAt: string;
  witnessedByName: string;
  witnessedAt: string;
  approvedByName: string;
  approvedAt: string;
};
