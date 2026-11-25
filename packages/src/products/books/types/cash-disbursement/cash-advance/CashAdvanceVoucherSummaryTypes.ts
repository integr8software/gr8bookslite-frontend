import type { useCashAdvanceProcessTracker } from "@gr8books/frontend/products/books/hooks/cash-disbursement/cash-advance/useCashAdvanceProcessTracker";

export type CashAdvanceProcessState = ReturnType<typeof useCashAdvanceProcessTracker>;

export type CashAdvanceVoucherSummaryEntry = {
  cashAdvanceDetailId?: string;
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
