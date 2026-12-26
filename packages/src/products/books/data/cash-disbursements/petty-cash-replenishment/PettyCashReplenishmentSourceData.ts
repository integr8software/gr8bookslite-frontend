import type { ModuleTransactionTrackerStep } from "@gr8books/frontend/products/books/ui/transaction-screen/ModuleTransactionTracker";
import { getPettyCashVoucherViewLink } from "@gr8books/frontend/products/books/constants/cash-disbursements/petty-cash-voucher/PettyCashVoucherConstants";

export type PettyCashReplenishmentSourceVoucher = { id?: string; no?: string; date?: string };

const stripPettyCashVoucherPrefix = (value?: string | null) => value?.trim().replace(/^PCV:\s*/i, "") || undefined;

export function getPettyCashReplenishmentSourceVouchers(
  entries: ReadonlyArray<{ pettyCashVoucherId?: string | null; pettyCashNo?: string | null; pettyCashDate?: string | null }> = [],
): PettyCashReplenishmentSourceVoucher[] {
  const vouchers = new Map<string, PettyCashReplenishmentSourceVoucher>();
  for (const entry of entries) {
    const id = entry.pettyCashVoucherId?.trim() || undefined;
    const no = stripPettyCashVoucherPrefix(entry.pettyCashNo);
    const key = id ?? no?.toLowerCase();
    if (key && !vouchers.has(key)) vouchers.set(key, { id, no, date: entry.pettyCashDate?.trim() || undefined });
  }
  return Array.from(vouchers.values());
}

export function createPettyCashVoucherStep(
  currentStep: string,
  pcv: PettyCashReplenishmentSourceVoucher | undefined,
  pcvList: PettyCashReplenishmentSourceVoucher[] = [],
): ModuleTransactionTrackerStep {
  const vouchers = pcvList.length ? pcvList : pcv ? [{ ...pcv, no: stripPettyCashVoucherPrefix(pcv.no) }] : [];
  const single = vouchers.length === 1 ? vouchers[0] : undefined;
  return {
    code: "PCV",
    label: "Petty Cash Voucher",
    documentNo: single?.no,
    href: currentStep !== "PCV" && single?.id ? getPettyCashVoucherViewLink(single.id) : undefined,
    references: vouchers.length > 1
      ? vouchers.map((voucher) => ({ label: voucher.no ?? "Petty Cash Voucher", href: voucher.id ? getPettyCashVoucherViewLink(voucher.id) : undefined }))
      : undefined,
    referenceMenuLabel: "View Petty Cash Vouchers",
  };
}
