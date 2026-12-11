import type { PaymentVoucherLineSource } from "@gr8books/frontend/products/books/data/cash-disbursements/cash-voucher/PaymentVoucherSource";
import type { useCashAdvanceProcessTracker } from "@gr8books/frontend/products/books/hooks/cash-disbursements/cash-advance/useCashAdvanceProcessTracker";

export type CashAdvanceProcessState = ReturnType<typeof useCashAdvanceProcessTracker>;

export type CashAdvanceVoucherSummaryEntry = {
  source?: PaymentVoucherLineSource;
  copiedFrom?: "Cash Advance" | "Cash Advance Reimbursement" | "Fund";
  refId?: string;
  debit: number;
  credit: number;
};

export type CashAdvanceVoucherSummaryContext = {
  documentType: "CV" | "DV";
  documentId?: string;
  status: string;
  entries: CashAdvanceVoucherSummaryEntry[];
};

export type CashAdvanceVoucherSummaryRow = {
  label: string;
  amount: number | null;
  highlighted?: boolean;
};

export type CashAdvanceVoucherHistoryRow = {
  key: string;
  number: string;
  date: string | null;
  status: string;
  amount: number | null;
  href: string;
  note?: string;
};
