export type AppCopyFromRecord = {
  amount?: string;
  currency?: string;
  grossAmount?: string | number;
  ewtAmount?: string | number;
  cashReleased?: string | number;
  documentDate?: string;
  unliquidatedBalance?: string;
  status?: string;
  id: string;
  partyName?: string;
  fundId?: string | null;
  fundName?: string | null;
  remarks?: string;
  source: string;
  sourceNo: string;
  disabled?: boolean;
  disabledReason?: string;
};

export type AppCopyFromColumnLabels = {
  amount?: string;
  documentDate?: string;
  sourceNo?: string;
};
