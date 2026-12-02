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
  /** `dvId:checkNo`, used to mark a released check as on hand. */
  key?: string;
  /** At the count cutoff: an unreleased check is shown only; a released one counts when it is on hand. */
  status: PcfRfCheckStatus | null;
  isOnHand: boolean;
  /** Live pull only: when the check was released to the custodian. */
  releasedAt?: string | null;
  /** Live pull only: earlier approved counts that already reported this check on hand. */
  priorOnHandCount?: number;
};

export type PcfRfCheckStatus = "UNRELEASED" | "RELEASED";
export type PcfRfCountResult = "BALANCED" | "SHORTAGE" | "OVERAGE";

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

/** Why a count is made (decision 2026-11-28, round 2). */
export type PcfRfCountPurpose = "REGULAR" | "SURPRISE" | "TURNOVER" | "CLOSURE";
export type PcfRfSettlementStatus = "NOT_REQUIRED" | "UNSETTLED" | "PARTIAL" | "SETTLED";
export type PcfRfSettlementDocument = { type: string; module: string; id: string; documentNo: string; status: string; amount: number };

export type PcfRfCountSheetRecord = {
  id: string;
  sheetNo: string;
  temporarySheetNo?: string | null;
  countDate: string;
  countTime: string;
  fundType: PcfRfCountSheetFundType;
  fundId: string | null;
  fundCode: string | null;
  fundName: string | null;
  currencyCode: string | null;
  /** Count cutoff (Date and Time of Count, Manila time). */
  countedAt: string | null;
  totalEligibleItems: number;
  totalFundAccountedFor: number;
  countResult: PcfRfCountResult | null;
  countPurpose: PcfRfCountPurpose;
  incomingCustodianPartyId: string | null;
  incomingCustodianName: string | null;
  /** Derived from the posted documents linked to the sheet; the count result never changes. */
  settlementStatus: PcfRfSettlementStatus;
  settledAmount: number;
  settlementDocuments: PcfRfSettlementDocument[];
  /** Posted documents in the opposite direction: shortage recovered or overage excess returned. */
  restoredAmount: number;
  /** Recognized overage kept in the fund by an authorized funding adjustment. */
  retainedAmount: number;
  /** Recognized overage neither returned nor retained (excess pending disposition). */
  remainingExcessAmount: number;
  retainedAt: string | null;
  retainedBy: string | null;
  retentionRemarks: string | null;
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
  settlementAdjustmentAmount?: number;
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

/**
 * The counted fund gives the custodian, responsibility center, currency and authorized amount (decision 2026-11-28);
 * the sheet number comes from the fund type's sequence.
 */
export type PcfRfCountSheetFormValues = {
  id?: string;
  sheetNo: string;
  countDate: string;
  /** 24-hour HH:mm from the time picker. */
  countTime: string;
  fundType: PcfRfCountSheetFundType;
  fundId: string;
  fundCode: string;
  fundName: string;
  countPurpose: PcfRfCountPurpose;
  /** TURNOVER only: the employee who takes over the fund. */
  incomingCustodianPartyId: string;
  incomingCustodianName: string;
  /** Released checks the counter found on hand (`dvId:checkNo`). */
  onHandCheckKeys: string[];
  /** The counter confirms the checks marked on hand are physically held (needed to submit with checks on hand). */
  onHandChecksConfirmed?: boolean;
  custodianPartyId: string;
  custodianCodeSnapshot: string;
  custodianNameSnapshot: string;
  responsibilityCenterId: string;
  responsibilityCenterCode: string;
  responsibilityCenterName: string;
  remarks: string;
  attachments: TransactionAttachment[];
  settlementAdjustmentAmount?: number;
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

/** Imprest reconciliation shown while editing; the server recomputes it on save. */
export type PcfRfCountSheetTotals = {
  totalCashOnHand: number;
  /** Shown only: unreleased checks are not fund money yet. */
  totalUnreleasedChecks: number;
  totalOutstandingPcvs: number;
  /** Released checks found on hand. */
  totalEligibleItems: number;
  totalFundAccountedFor: number;
  settlementAdjustmentAmount?: number;
  authorizedFundAmount: number;
  overShortAmount: number;
  countResult: PcfRfCountResult;
};

export type PcfRfCountSheetFormErrors = Partial<
  Record<"sheetNo" | "countDate" | "countTime" | "fundId" | "fundType" | "denominations" | "incomingCustodianPartyId", string>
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
  checks: Array<{ checkDate: string; dvNo: string; bankName: string; checkNo: string; payee: string; status: string; amount: string }>;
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
  settlementAdjustmentAmount: string;
  reconciliationBasis: string;
  authorizedFundAmount: string;
  overShortAmount: string;
  preparedByName: string;
  preparedAt: string;
  witnessedByName: string;
  witnessedAt: string;
  approvedByName: string;
  approvedAt: string;
};
