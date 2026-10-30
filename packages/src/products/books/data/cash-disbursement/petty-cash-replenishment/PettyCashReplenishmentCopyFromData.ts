import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";

export const PaymentVoucherCopyPrefixes = {
  PettyCashVoucher: "PCV",
} as const;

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
};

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
  mixedCurrencyMessage,
  mixedPartyMessage,
  prefix,
  records,
}: {
  allowMixedParties?: boolean;
  copiedReferences: Set<string>;
  duplicateMessage: string;
  getReferencePrefix?: (candidate: TCandidate) => string;
  mixedCurrencyMessage: (currency: string) => string;
  mixedPartyMessage: (partyName: string) => string;
  prefix: string;
  records: TCandidate[];
}) {
  if (
    records.some((record) =>
      isPaymentVoucherCopyAlreadyAdded(record, getReferencePrefix ? getReferencePrefix(record) : prefix, copiedReferences),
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

export function buildCashDisbursementCopyRecordSet<TCandidate extends PaymentVoucherCopyCandidate>({
  candidates,
  copiedReferences,
  getAmount,
  getReferencePrefix,
  getRemarks,
  getSourceNo,
  isAlreadyAdded,
  prefix,
  source,
}: PaymentVoucherCopyRecordOptions<TCandidate>): AppCopyFromRecord[] {
  return candidates.map((candidate) => {
    const referencePrefix = getReferencePrefix ? getReferencePrefix(candidate) : prefix;
    const disabled = isAlreadyAdded
      ? isAlreadyAdded(candidate)
      : isPaymentVoucherCopyAlreadyAdded(candidate, referencePrefix, copiedReferences);

    return {
      amount: String(getAmount ? (getAmount(candidate) ?? 0) : candidate.availableGrossAmount || 0),
      grossAmount: candidate.grossAmount ?? candidate.amount ?? 0,
      ewtAmount: candidate.ewtAmount ?? 0,
      cashReleased: candidate.cashReleased ?? getAmount?.(candidate) ?? candidate.amount ?? 0,
      disabled,
      disabledReason: disabled ? "Already added" : undefined,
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
    copiedReferences.has(candidate.id)
  );
}

