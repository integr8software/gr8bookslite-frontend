import type { AiAssistantTransactionPrefill } from "@gr8books/frontend/shared/types/ai-assistant/AiAssistantTypes";
import { calculatePettyCashVoucherItemTaxFields } from "@gr8books/frontend/products/books/data/cash-disbursement/petty-cash-voucher/PettyCashVoucherData";
import { calculateRevolvingFundItemTaxFields } from "@gr8books/frontend/products/books/data/cash-disbursement/revolving-fund/RevolvingFundData";

type PrefillableValues = {
  remarks: string;
  partyCode?: string;
  partyName?: string;
  customerName?: string;
  paymentType?: string;
  paymentId?: string;
  referenceNo?: string;
  items?: Array<Record<string, unknown>>;
  lineEntries?: Array<Record<string, unknown>>;
  amount?: string;
  totalAmount?: string;
};

export function applyCashProcessPrefill<T extends PrefillableValues>(moduleCode: string, values: T, prefill: AiAssistantTransactionPrefill): T {
  const purpose = prefill.purpose?.trim();
  const amount = prefill.amount && Number.isFinite(prefill.amount) && prefill.amount > 0 ? prefill.amount.toFixed(2) : undefined;
  const next = {
    ...values,
    ...(purpose ? { remarks: purpose } : {}),
    ...(prefill.partyCode && "partyCode" in values ? { partyCode: prefill.partyCode } : {}),
    ...(prefill.partyName && !prefill.sourceReferenceNo && "partyName" in values ? { partyName: prefill.partyName } : {}),
    ...(prefill.partyName && "customerName" in values ? { customerName: prefill.partyName } : {}),
    ...(prefill.paymentMethod && "paymentType" in values ? { paymentType: prefill.paymentMethod } : {}),
    ...(prefill.paymentId && "paymentId" in values ? { paymentId: prefill.paymentId } : {}),
    ...(prefill.sourceReferenceNo && "referenceNo" in values ? { referenceNo: prefill.sourceReferenceNo } : {}),
  };

  if (moduleCode === "PCV" && next.items?.length) {
    const item = next.items[0];
    return { ...next, items: [{ ...item, ...(purpose ? { particulars: purpose } : {}),
      ...(amount ? { amount, ...calculatePettyCashVoucherItemTaxFields(amount) } : {}) }, ...next.items.slice(1)] } as T;
  }
  if (moduleCode === "RF" && next.items?.length) {
    const item = next.items[0];
    return { ...next, items: [{ ...item, ...(purpose ? { particulars: purpose } : {}),
      ...(amount ? { amount, ...calculateRevolvingFundItemTaxFields(amount) } : {}) }, ...next.items.slice(1)] } as T;
  }
  if (moduleCode === "CA" && next.items?.length) {
    const item = next.items[0];
    return { ...next, ...(amount ? { totalAmount: amount } : {}), items: [{ ...item,
      ...(purpose ? { particulars: purpose } : {}), ...(amount ? { amount } : {}),
      ...(prefill.partyName ? { partyName: prefill.partyName } : {}) }, ...next.items.slice(1)] } as T;
  }
  if ((moduleCode === "CV" || moduleCode === "DV") && amount && !prefill.sourceReferenceNo) {
    return { ...next, amount } as T;
  }
  if (["OR", "CR", "AR", "PVR"].includes(moduleCode) && next.lineEntries?.length && !prefill.sourceReferenceNo) {
    const entry = next.lineEntries[0];
    return {
      ...next,
      lineEntries: [
        {
          ...entry,
          ...(prefill.partyCode ? { partyCode: prefill.partyCode } : {}),
          ...(prefill.partyName ? { partyName: prefill.partyName, customerName: prefill.partyName } : {}),
          ...(purpose ? { particulars: purpose } : {}),
          ...(amount ? { grossReceipt: Number(amount).toFixed(4), debit: amount, credit: amount } : {}),
        },
        ...next.lineEntries.slice(1),
      ],
    } as T;
  }
  return next;
}
