/**
 * Which roles a screen edits: Default Accounts (general, tax roles included),
 * Cash Voucher Settings (Cash on Hand roles) or the Accounting Setup wizard (every role).
 */
export type AccountDefaultsScope = "general" | "cashVoucher" | "setup";

export type AccountDefaultRole = {
  moduleCode: string;
  accountRole: string;
  label: string;
  section: string;
  description: string;
  required: boolean;
  accountType: string | null;
  /** true: pick a posting account; false: pick a group (non-posting) account. */
  postingAccount: boolean;
  account: { id: string; accountCode: string; accountTitle: string } | null;
  issue: string | null;
};

export type AccountDefaultMapping = {
  moduleCode: string;
  accountRole: string;
  chartAccountId: string;
};
