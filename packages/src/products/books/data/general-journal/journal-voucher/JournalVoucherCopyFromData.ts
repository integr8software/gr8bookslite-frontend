import type { JournalVoucherCopyFromCandidate } from "@gr8books/frontend/products/books/services/general-journal/journal-voucher/JournalVoucherService";
import type { CashVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/cash-voucher/CashVoucherTypes";
import type { DisbursementVoucherRecord } from "@gr8books/frontend/products/books/types/cash-disbursements/disbursement-voucher/DisbursementVoucherTypes";
import type { JournalVoucherCashAdvanceCopyFromRecord, JournalVoucherPaymentSourceUsage } from "@gr8books/frontend/products/books/types/general-journal/journal-voucher/JournalVoucherTypes";
import type { AppCopyFromRecord } from "@gr8books/frontend/products/books/types/transaction-setup/AppCopyFromTypes";
import { getJournalVoucherPaymentSourceBalance } from "./JournalVoucherData";

export const JournalVoucherCopyFromSource = "Journal Voucher";
// The Cash Advance liquidation copy: posted CV/DV releases grouped by Cash Advance.
export const CashAdvanceDisbursementSource = "Cash Advance Liquidation";
export const JournalVoucherCopySources = [CashAdvanceDisbursementSource];

type CashAdvanceReleaseVoucher = Pick<CashVoucherRecord | DisbursementVoucherRecord,
  "id" | "voucherNo" | "voucherDate" | "sourceModule" | "amount" | "currency" | "partyName" | "remarks">;

export function buildCashAdvanceDisbursementCopyFromRecords(
  cashVouchers: CashAdvanceReleaseVoucher[],
  disbursementVouchers: CashAdvanceReleaseVoucher[],
  usages: JournalVoucherPaymentSourceUsage[],
  hasCopiedSource: boolean,
  currentVoucherId?: string,
): JournalVoucherCashAdvanceCopyFromRecord[] {
  const byAdvance = new Map<string, JournalVoucherCashAdvanceCopyFromRecord>();
  const seenReleases = new Set<string>();
  for (const [source, vouchers] of [["CV", cashVouchers], ["DV", disbursementVouchers]] as const) {
    for (const voucher of vouchers) {
      if (voucher.sourceModule !== "EMPLOYEE_ADVANCE") continue;
      const releaseKey = `${source}:${voucher.id}`;
      if (seenReleases.has(releaseKey)) continue;
      const usage = usages.find((item) => item.id === `source:${releaseKey}`);
      if (usage?.awaitingCheckRelease && usage.cashAdvanceId && usage.cashAdvanceNo) {
        seenReleases.add(releaseKey);
        const pending = byAdvance.get(usage.cashAdvanceId) ?? {
          amount: "0", cashAdvanceId: usage.cashAdvanceId, currency: voucher.currency, documentDate: voucher.voucherDate,
          id: `CA:${usage.cashAdvanceId}`, partyName: voucher.partyName, remarks: voucher.remarks,
          source: CashAdvanceDisbursementSource, sourceNo: usage.cashAdvanceNo,
          status: usage.cashAdvanceStatus === "CLOSED" ? "Closed" : "Posted",
          unliquidatedBalance: "0", releaseSources: [], unreleasedVoucherNos: [],
        };
        pending.unreleasedVoucherNos.push(voucher.voucherNo);
        byAdvance.set(usage.cashAdvanceId, pending);
        continue;
      }
      if (!usage?.cashAdvanceId || !usage.cashAdvanceNo || !usage.releasedAmount || usage.releasedAmount <= 0) continue;
      seenReleases.add(releaseKey);
      const availableAmount = getJournalVoucherPaymentSourceBalance(source, voucher, usages, currentVoucherId);
      const existing = byAdvance.get(usage.cashAdvanceId);
      const releaseDate = usage.releaseDate ?? voucher.voucherDate;
      const releaseSource = {
        source, voucherId: voucher.id, voucherNo: voucher.voucherNo,
        releasedAmount: usage.releasedAmount, availableAmount, releaseDate,
      };
      if (existing) {
        existing.amount = String(Math.round((Number(existing.amount) + usage.releasedAmount) * 100) / 100);
        existing.unliquidatedBalance = String(Math.round((Number(existing.unliquidatedBalance) + availableAmount) * 100) / 100);
        existing.documentDate = existing.documentDate && existing.documentDate > releaseDate ? existing.documentDate : releaseDate;
        existing.releaseSources.push(releaseSource);
      } else {
        byAdvance.set(usage.cashAdvanceId, {
          amount: String(usage.releasedAmount),
          cashAdvanceId: usage.cashAdvanceId,
          currency: voucher.currency,
          documentDate: releaseDate,
          id: `CA:${usage.cashAdvanceId}`,
          partyName: voucher.partyName,
          remarks: voucher.remarks,
          source: CashAdvanceDisbursementSource,
          sourceNo: usage.cashAdvanceNo,
          status: usage.cashAdvanceStatus === "CLOSED" ? "Closed" : "Posted",
          unliquidatedBalance: String(availableAmount),
          releaseSources: [releaseSource],
          unreleasedVoucherNos: [],
        });
      }
    }
  }
  return [...byAdvance.values()].map((record) => {
    const unliquidatedBalance = Number(record.unliquidatedBalance);
    return {
      ...record,
      unliquidatedBalance: String(unliquidatedBalance),
      disabled: hasCopiedSource || unliquidatedBalance <= 0,
      disabledReason: hasCopiedSource
        ? "Only one Cash Advance can be copied to a journal voucher"
        : unliquidatedBalance > 0 ? undefined
          : record.unreleasedVoucherNos.length ? getJournalVoucherNotReleasedMessage(record.unreleasedVoucherNos)
            : "No unliquidated release is available",
      releaseSources: record.releaseSources.sort((a, b) => a.releaseDate.localeCompare(b.releaseDate) ||
        a.source.localeCompare(b.source) || a.voucherId.localeCompare(b.voucherId)),
    };
  });
}

export function getJournalVoucherNotReleasedMessage(voucherNos: string[]) {
  return `Cannot liquidate yet: ${voucherNos.join(", ")} is not released. Release its cash or checks in Cash and Check Release first.`;
}

export function allocateCashAdvanceReleaseAmounts(
  record: JournalVoucherCashAdvanceCopyFromRecord,
  cashVouchers: CashAdvanceReleaseVoucher[],
  disbursementVouchers: CashAdvanceReleaseVoucher[],
  usages: JournalVoucherPaymentSourceUsage[],
  currentVoucherId?: string,
) {
  const amounts = new Map<string, number>();
  let remaining = Number(record.unliquidatedBalance);
  for (const { source, voucherId } of record.releaseSources) {
    const voucher = (source === "CV" ? cashVouchers : disbursementVouchers).find((candidate) => candidate.id === voucherId);
    if (!voucher || !usages.some((usage) => usage.id === `source:${source}:${voucherId}` &&
      usage.cashAdvanceId === record.cashAdvanceId)) continue;
    const available = getJournalVoucherPaymentSourceBalance(source, voucher, usages, currentVoucherId);
    const amount = Math.round(Math.min(available, remaining) * 100) / 100;
    if (amount <= 0) continue;
    amounts.set(`${source}:${voucherId}`, amount);
    remaining = Math.round((remaining - amount) * 100) / 100;
  }
  return amounts;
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
