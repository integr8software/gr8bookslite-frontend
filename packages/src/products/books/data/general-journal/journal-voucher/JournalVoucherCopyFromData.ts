import type { JournalVoucherCopyFromCandidate } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import type { CashVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/cash-voucher/CashVoucherTypes";
import type { DisbursementVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursement/disbursement-voucher/DisbursementVoucherTypes";
import type { JournalVoucherPaymentSourceUsage } from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { getJournalVoucherPaymentSourceBalance } from "./JournalVoucherData";

export const JournalVoucherCopyFromSource = "Journal Voucher";
const CashAdvanceDisbursementSource = "Cash Advance Disbursement";
export const JournalVoucherCopySources = [CashAdvanceDisbursementSource];

type CashAdvanceReleaseVoucher = Pick<CashVoucherRecord | DisbursementVoucherRecord,
  "id" | "voucherNo" | "voucherDate" | "referenceModule" | "amount" | "currency" | "partyName" | "remarks">;

export function buildCashAdvanceDisbursementCopyFromRecords(
  source: "CV" | "DV",
  vouchers: CashAdvanceReleaseVoucher[],
  usages: JournalVoucherPaymentSourceUsage[],
  hasCopiedSource: boolean,
  currentVoucherId?: string,
): AppCopyFromRecord[] {
  return vouchers.flatMap((voucher) => {
    if (voucher.referenceModule !== "Employee Advance") return [];
    const cashAdvanceNo = usages.find((usage) =>
      usage.cashAdvanceNo && (source === "CV" ? usage.cvId : usage.dvId) === voucher.id,
    )?.cashAdvanceNo;
    if (!cashAdvanceNo) return [];

    const amount = getJournalVoucherPaymentSourceBalance(source, voucher, usages, currentVoucherId);
    if (amount <= 0) return [];

    return [{
      amount: String(amount),
      currency: voucher.currency,
      documentDate: voucher.voucherDate,
      id: `${source}:${voucher.id}`,
      partyName: voucher.partyName,
      remarks: [`${source}: ${voucher.voucherNo}`, voucher.remarks].filter(Boolean).join(" | "),
      source: CashAdvanceDisbursementSource,
      sourceNo: cashAdvanceNo,
      disabled: hasCopiedSource,
      disabledReason: hasCopiedSource ? "Only one transaction can be copied to a journal voucher" : undefined,
    }];
  });
}

export function buildJournalVoucherCopyFromRecords(candidates: JournalVoucherCopyFromCandidate[]): AppCopyFromRecord[] {
  return candidates.map((candidate) => ({
    amount: formatCopyFromAmount(candidate.availableAmount),
    documentDate: candidate.documentDate,
    id: candidate.id,
    partyName: candidate.partyName ?? undefined,
    remarks: [candidate.transactionNo, candidate.particulars].filter(Boolean).join(" | ") || undefined,
    source: JournalVoucherCopyFromSource,
    sourceNo: candidate.id,
  }));
}

export function formatCopyFromAmount(value: number) {
  return new Intl.NumberFormat("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}
