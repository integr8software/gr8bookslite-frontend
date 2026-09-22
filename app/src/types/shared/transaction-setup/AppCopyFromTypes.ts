export type AppCopyFromRecord = {
  amount?: string;
  grossAmount?: string | number;
  ewtAmount?: string | number;
  cashReleased?: string | number;
  documentDate?: string;
  id: string;
  partyName?: string;
  remarks?: string;
  source: string;
  sourceNo: string;
  disabled?: boolean;
  disabledReason?: string;
};
