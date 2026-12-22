// To be removed once the legacy copy from candidates are removed from the API
import {
  getPaymentVoucherLineSourceKey,
  type PaymentVoucherLineSource,
} from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import type { AccountsPayableVoucherCopyFromCandidate } from "@gr8books/frontend/products/books/services/accounts-payable/accounts-payable-voucher/AccountsPayableVoucherApi";
import type { AdvanceToSupplierCopyFromCandidate } from "@gr8books/frontend/products/books/services/cash-disbursements/advances-to-suppliers/AdvancesToSuppliersApi";
import type { CashAdvanceCopyFromCandidate, CashAdvanceSettlementCandidate } from "@gr8books/frontend/products/books/services/cash-disbursements/cash-advance/CashAdvanceApi";
import type { PettyCashReplenishmentCopyFromCandidate } from "@gr8books/frontend/products/books/services/cash-disbursements/petty-cash-replenishment/PettyCashReplenishmentApi";
import type { RevolvingFundReplenishmentCopyFromCandidate } from "@gr8books/frontend/products/books/services/cash-disbursements/revolving-fund-replenishment/RevolvingFundReplenishmentApi";
import type { JournalVoucherCopyFromCandidate } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import type { RequestForPaymentVoucherCandidate } from "@gr8books/frontend/products/books/services/cash-disbursements/request-for-payment/RequestForPaymentVoucherSourceService";

export type PaymentVoucherCopiedFrom = "Cash Advance" | "Cash Advance Reimbursement" | "Fund";

export const PaymentVoucherCopyPrefixes = {
  AccountsPayableVoucher: "APV",
  AdvancesToSuppliers: "ATS",
  CashAdvance: "CA",
  CashAdvanceReimbursement: "CAR",
  JournalVoucher: "JV",
  PettyCashReplenishment: "PCR",
  PettyCashVoucher: "PCV",
  PurchaseOrder: "PO",
  RequestForPayment: "RFP",
  RevolvingFund: "RF",
  RevolvingFundReplenishment: "RFR",
} as const;

type ReferencedVoucherEntry = {
  id: string;
  refId?: string;
  source?: PaymentVoucherLineSource;
  copiedFrom?: PaymentVoucherCopiedFrom;
  particulars?: string;
  remarks?: string;
  debit?: number;
  credit?: number;
  taxDetails?: { refId?: string };
};

/** Copied Cash Advance release rows: the line links the released Cash Advance. */
export function isCashAdvanceReleaseEntry(entry: ReferencedVoucherEntry) {
  return entry.copiedFrom === "Cash Advance" || Boolean(entry.source?.cashAdvanceId);
}

/** Copied Cash Advance reimbursement rows (the voucher links the reimbursed Cash Advance; rows carry no line link). */
export function isCashAdvanceReimbursementEntry(entry: ReferencedVoucherEntry) {
  return entry.copiedFrom === "Cash Advance Reimbursement";
}

/** Copied Cash Advance release or reimbursement rows. Their account is fixed; only Amount and Particulars are editable. */
export function isCashAdvanceSettlementEntry(entry: ReferencedVoucherEntry) {
  return isCashAdvanceReleaseEntry(entry) || isCashAdvanceReimbursementEntry(entry);
}

/** Copied Fund establishment/increase row (the voucher links the fund; the row carries the Fund Account Title). */
export function isFundPaymentEntry(entry: ReferencedVoucherEntry) {
  return entry.copiedFrom === "Fund";
}

/** Copied rows whose account is fixed but whose Amount stays editable: Cash Advance settlement and Fund payment rows. */
export function isAmountEditableSourceEntry(entry: ReferencedVoucherEntry) {
  return isCashAdvanceSettlementEntry(entry) || isFundPaymentEntry(entry);
}

export function isPaymentVoucherSourceLockedEntry(entry: ReferencedVoucherEntry) {
  return isAmountEditableSourceEntry(entry) || Boolean(entry.source?.pettyCashReplenishmentId || entry.source?.revolvingFundReplenishmentId);
}

export function preservePaymentVoucherSourceEntries<TEntry extends ReferencedVoucherEntry>(
  currentEntries: TEntry[],
  nextEntries: TEntry[],
  isGenerated: (entry: TEntry) => boolean,
) {
  const lockedEntries = currentEntries.filter((entry) => !isGenerated(entry) && isPaymentVoucherSourceLockedEntry(entry));
  const lockedById = new Map(lockedEntries.map((entry) => [entry.id, entry]));
  const result = nextEntries.map((entry) => {
    const original = lockedById.get(entry.id);
    if (!original) return entry;
    return {
      ...original,
      particulars: entry.particulars,
      remarks: entry.remarks,
      // Copied Cash Advance release/reimbursement and Fund rows keep their edited Amount.
      ...(isAmountEditableSourceEntry(original) ? { debit: entry.debit, credit: entry.credit, taxDetails: entry.taxDetails } : {}),
    };
  });
  const nextIds = new Set(result.map((entry) => entry.id));
  return [...result, ...lockedEntries.filter((entry) => !nextIds.has(entry.id))];
}

type PaymentVoucherCopyCandidate = {
  amount?: number | string | null;
  grossAmount?: number | string | null;
  ewtAmount?: number | string | null;
  cashReleased?: number | string | null;
  availableGrossAmount?: number | string | null;
  currency?: string | null;
  documentDate?: string;
  id: string;
  partyCode?: string | null;
  partyName?: string | null;
  remarks?: string | null;
  transactionNo: string;
};

type PaymentVoucherCopyRecordOptions<TCandidate extends PaymentVoucherCopyCandidate> = {
  candidates: TCandidate[];
  copiedReferences: Set<string>;
  prefix: string;
  source: string;
  getReferencePrefix?: (candidate: TCandidate) => string;
  getAmount?: (candidate: TCandidate) => number | string | null | undefined;
  getRemarks?: (candidate: TCandidate) => string;
  getSourceNo?: (candidate: TCandidate) => string;
  isAlreadyAdded?: (candidate: TCandidate) => boolean;
  /** Keeps a source that cannot be copied in the list, with the reason. */
  getUnavailableReason?: (candidate: TCandidate) => string | undefined;
};

export function buildPaymentVoucherCopyFromRecords({
  accountsPayableVouchers,
  advancesToSuppliers,
  cashAdvances,
  cashAdvanceReimbursements = [],
  copiedReferences,
  journalVouchers = [],
  pettyCashReplenishments,
  requestsForPayment = [],
  revolvingFundReplenishments,
}: {
  accountsPayableVouchers: AccountsPayableVoucherCopyFromCandidate[];
  advancesToSuppliers: AdvanceToSupplierCopyFromCandidate[];
  cashAdvances: CashAdvanceCopyFromCandidate[];
  cashAdvanceReimbursements?: CashAdvanceSettlementCandidate[];
  copiedReferences: Set<string>;
  journalVouchers?: JournalVoucherCopyFromCandidate[];
  pettyCashReplenishments: PettyCashReplenishmentCopyFromCandidate[];
  requestsForPayment?: RequestForPaymentVoucherCandidate[];
  revolvingFundReplenishments: RevolvingFundReplenishmentCopyFromCandidate[];
}): AppCopyFromRecord[] {
  return [
    ...buildCashDisbursementCopyRecordSet({
      candidates: accountsPayableVouchers,
      copiedReferences,
      getAmount: (apv) => apv.availableAmount,
      getRemarks: (apv) => apv.remarks || apv.referenceNo || "",
      isAlreadyAdded: (apv) => copiedReferences.has(`accountsPayableVoucherId:${apv.id}`),
      getUnavailableReason: (apv) =>
        Number(apv.availableAmount) > 0 && Number(apv.availableGrossAmount) > 0 ? undefined : "Fully used by other vouchers or requests",
      prefix: PaymentVoucherCopyPrefixes.AccountsPayableVoucher,
      source: "Accounts Payable Voucher",
    }),
    ...buildCashDisbursementCopyRecordSet({
      candidates: advancesToSuppliers,
      copiedReferences,
      getRemarks: (ats) => ats.remarks || ats.poReference || "",
      isAlreadyAdded: (ats) => copiedReferences.has(`advancesToSupplierId:${ats.id}`),
      prefix: PaymentVoucherCopyPrefixes.AdvancesToSuppliers,
      source: "Advances to Suppliers",
    }),
    ...buildCashAdvanceCopyFromRecords(cashAdvances, copiedReferences),
    ...cashAdvanceReimbursements.map((candidate) => ({
      amount: formatPaymentVoucherCopyAmount(candidate.availableAmount),
      disabled: copiedReferences.has(getCashAdvanceReimbursementCopyKey(candidate.id)),
      disabledReason: copiedReferences.has(getCashAdvanceReimbursementCopyKey(candidate.id)) ? "Already added" : undefined,
      documentDate: candidate.documentDate,
      id: `${PaymentVoucherCopyPrefixes.CashAdvanceReimbursement}:${candidate.id}`,
      partyName: candidate.partyName,
      remarks: candidate.remarks ?? "",
      source: "Cash Advance Reimbursement",
      sourceNo: candidate.journalVoucherNo ?? candidate.transactionNo,
    })),
    ...journalVouchers.map((journalVoucher) => ({
      amount: formatPaymentVoucherCopyAmount(journalVoucher.availableAmount),
      disabled: copiedReferences.has(`journalEntryDetailId:${journalVoucher.journalEntryDetailId}`),
      disabledReason: copiedReferences.has(`journalEntryDetailId:${journalVoucher.journalEntryDetailId}`) ? "Already added" : undefined,
      documentDate: journalVoucher.documentDate,
      id: journalVoucher.id,
      partyName: journalVoucher.partyName ?? undefined,
      remarks: journalVoucher.particulars ?? journalVoucher.refNo ?? undefined,
      source: "Journal Voucher",
      sourceNo: journalVoucher.id,
    })),
    ...buildCashDisbursementCopyRecordSet({
      candidates: pettyCashReplenishments,
      copiedReferences,
      isAlreadyAdded: (pcr) => copiedReferences.has(`pettyCashReplenishmentId:${pcr.id}`),
      prefix: PaymentVoucherCopyPrefixes.PettyCashReplenishment,
      source: "Petty Cash Replenishment",
    }),
    ...buildCashDisbursementCopyRecordSet({
      candidates: revolvingFundReplenishments,
      copiedReferences,
      isAlreadyAdded: (rfr) => copiedReferences.has(`revolvingFundReplenishmentId:${rfr.id}`),
      prefix: PaymentVoucherCopyPrefixes.RevolvingFundReplenishment,
      source: "Revolving Fund Replenishment",
    }),
    ...buildCashDisbursementCopyRecordSet({
      candidates: requestsForPayment,
      copiedReferences,
      getAmount: (request) => request.availableAmount,
      // Copied lines link the RFP line; any of the request's lines already present marks it added.
      isAlreadyAdded: (request) => request.details.some((line) => copiedReferences.has(`requestForPaymentDetailId:${line.id}`)),
      prefix: PaymentVoucherCopyPrefixes.RequestForPayment,
      source: "Request for Payment",
    }),
  ];
}

export function getCashAdvanceVoucherCopyReference(advance: Pick<CashAdvanceCopyFromCandidate, "transactionNo">) {
  return `${PaymentVoucherCopyPrefixes.CashAdvance}:${advance.transactionNo}`;
}

export function findCashAdvanceCopyCandidates(candidates: CashAdvanceCopyFromCandidate[], recordIds: string[]) {
  return candidates.filter((candidate) =>
    recordIds.includes(`${PaymentVoucherCopyPrefixes.CashAdvance}:${candidate.transactionNo}`),
  );
}

function buildCashAdvanceCopyFromRecords(candidates: CashAdvanceCopyFromCandidate[], copiedReferences: Set<string>): AppCopyFromRecord[] {
  const groups = new Map<string, CashAdvanceCopyFromCandidate[]>();
  for (const candidate of candidates) {
    groups.set(candidate.transactionNo, [...(groups.get(candidate.transactionNo) ?? []), candidate]);
  }

  return [...groups].map(([transactionNo, details]) => {
    const first = details[0];
    const disabled = details.some((detail) => copiedReferences.has(`cashAdvanceId:${detail.id}`));
    const availableAmount = details.reduce((sum, detail) => sum + Number(detail.availableAmount || 0), 0);
    return {
      amount: formatPaymentVoucherCopyAmount(availableAmount),
      disabled,
      disabledReason: disabled ? "Already added" : undefined,
      documentDate: first.documentDate,
      id: `${PaymentVoucherCopyPrefixes.CashAdvance}:${transactionNo}`,
      partyName: first.partyName,
      remarks: first.remarks ?? undefined,
      source: "Cash Advance",
      sourceNo: transactionNo,
    };
  });
}

export function findPaymentVoucherCopyCandidates<TCandidate extends PaymentVoucherCopyCandidate>(
  candidates: TCandidate[],
  prefix: string,
  recordIds: string[],
) {
  return candidates.filter((record) => recordIds.includes(`${prefix}:${record.id}`));
}

export function validatePaymentVoucherCopySelection<TCandidate extends PaymentVoucherCopyCandidate>({
  allowMixedParties = false,
  copiedReferences,
  duplicateMessage,
  getReferencePrefix,
  sourceKey,
  mixedCurrencyMessage,
  mixedPartyMessage,
  prefix,
  records,
}: {
  allowMixedParties?: boolean;
  copiedReferences: Set<string>;
  duplicateMessage: string;
  getReferencePrefix?: (candidate: TCandidate) => string;
  /** CV/DV: the typed line link of these candidates; the copied set holds `<sourceKey>:<id>` entries. */
  sourceKey?: keyof PaymentVoucherLineSource;
  mixedCurrencyMessage: (currency: string) => string;
  mixedPartyMessage: (partyName: string) => string;
  prefix: string;
  records: TCandidate[];
}) {
  if (
    records.some((record) =>
      sourceKey
        ? copiedReferences.has(`${sourceKey}:${record.id}`)
        : isPaymentVoucherCopyAlreadyAdded(record, getReferencePrefix ? getReferencePrefix(record) : prefix, copiedReferences),
    )
  ) {
    return duplicateMessage;
  }

  if (!allowMixedParties) {
    const firstPartyCode = records[0].partyCode?.trim() || records[0].partyName?.trim() || "";
    const hasMixedParties = records.some((record) => (record.partyCode?.trim() || record.partyName?.trim() || "") !== firstPartyCode);
    if (hasMixedParties) {
      return mixedPartyMessage(records[0].partyName || "");
    }
  }

  const firstCurrency = (records[0].currency || "PHP").trim().toUpperCase();
  const hasMixedCurrencies = records.some((record) => (record.currency || "PHP").trim().toUpperCase() !== firstCurrency);
  if (hasMixedCurrencies) {
    return mixedCurrencyMessage(firstCurrency);
  }

  return null;
}

export function getPaymentVoucherCopyRatio(candidate: PaymentVoucherCopyCandidate) {
  const sourceAmount = Number(candidate.amount || 0);
  const availableAmount = Number(candidate.availableGrossAmount || 0);

  if (sourceAmount <= 0 || availableAmount <= 0) {
    return 1;
  }

  return Math.min(1, availableAmount / sourceAmount);
}

export function scalePaymentVoucherCopyAmount(
  value: number | string | null | undefined,
  ratio: number,
  roundAmount: (value: number) => number = roundCashDisbursementCopyAmount,
) {
  const amount = Number(value || 0);

  if (!Number.isFinite(amount)) {
    return 0;
  }

  return roundAmount(amount * ratio);
}

export function roundCashDisbursementCopyAmount(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function formatPaymentVoucherCopyAmount(value: number | string | null | undefined) {
  return new Intl.NumberFormat("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value || 0));
}

export function getPaymentVoucherCopiedDisburseAmount<TEntry extends { debit?: number; taxDetails?: { amount?: number | string } }>(
  entries: TEntry[],
  isGeneratedEntry: (entry: TEntry) => boolean,
  roundAmount: (value: number) => number,
) {
  return roundAmount(
    entries
      .filter((entry) => !isGeneratedEntry(entry))
      .reduce((sum, entry) => sum + Number(entry.taxDetails?.amount ?? entry.debit ?? 0), 0),
  );
}

export function getEditablePaymentVoucherCopyEntries<TEntry extends { accountCode?: string; credit?: number; debit?: number }>(
  entries: TEntry[],
  isGeneratedEntry: (entry: TEntry) => boolean,
) {
  return entries.filter(
    (entry) => !isGeneratedEntry(entry) && (entry.accountCode || Number(entry.debit || 0) > 0 || Number(entry.credit || 0) > 0),
  );
}

export function buildCashDisbursementCopyRecordSet<TCandidate extends PaymentVoucherCopyCandidate>({
  candidates,
  copiedReferences,
  getAmount,
  getReferencePrefix,
  getRemarks,
  getSourceNo,
  getUnavailableReason,
  isAlreadyAdded,
  prefix,
  source,
}: PaymentVoucherCopyRecordOptions<TCandidate>): AppCopyFromRecord[] {
  return candidates.map((candidate) => {
    const referencePrefix = getReferencePrefix ? getReferencePrefix(candidate) : prefix;
    const alreadyAdded = isAlreadyAdded
      ? isAlreadyAdded(candidate)
      : isPaymentVoucherCopyAlreadyAdded(candidate, referencePrefix, copiedReferences);
    const disabledReason = alreadyAdded ? "Already added" : getUnavailableReason?.(candidate);

    return {
      amount: String(getAmount ? (getAmount(candidate) ?? 0) : candidate.availableGrossAmount || 0),
      grossAmount: candidate.grossAmount ?? candidate.amount ?? 0,
      ewtAmount: candidate.ewtAmount ?? 0,
      cashReleased: candidate.cashReleased ?? getAmount?.(candidate) ?? candidate.amount ?? 0,
      disabled: Boolean(disabledReason),
      disabledReason,
      documentDate: candidate.documentDate,
      id: `${prefix}:${candidate.id}`,
      partyName: candidate.partyName || "",
      remarks: getRemarks ? getRemarks(candidate) : candidate.remarks || "",
      source,
      sourceNo: getSourceNo ? getSourceNo(candidate) : candidate.transactionNo,
    };
  });
}

function isPaymentVoucherCopyAlreadyAdded(candidate: PaymentVoucherCopyCandidate, prefix: string, copiedReferences: Set<string>) {
  return (
    copiedReferences.has(`${prefix}:${candidate.transactionNo}`) ||
    copiedReferences.has(candidate.transactionNo) ||
    copiedReferences.has(candidate.id) ||
    (prefix === PaymentVoucherCopyPrefixes.CashAdvance && copiedReferences.has(getCashAdvanceVoucherCopyReference(candidate)))
  );
}

export function isPaymentVoucherCopiedApvEntry(entry: { source?: PaymentVoucherLineSource }): boolean {
  return Boolean(entry.source?.accountsPayableVoucherId);
}

/** Typed source keys of the copied lines, plus the reimbursed Cash Advance, for "already added" checks. */
export function getPaymentVoucherCopiedSourceKeys(entries: Array<{ source?: PaymentVoucherLineSource }>, cashAdvanceReimbursementId?: string) {
  const keys = new Set(entries.map((entry) => getPaymentVoucherLineSourceKey(entry.source)).filter((key): key is string => Boolean(key)));
  if (cashAdvanceReimbursementId) keys.add(getCashAdvanceReimbursementCopyKey(cashAdvanceReimbursementId));
  return keys;
}

function getCashAdvanceReimbursementCopyKey(cashAdvanceId: string) {
  return `cashAdvanceReimbursementId:${cashAdvanceId}`;
}
