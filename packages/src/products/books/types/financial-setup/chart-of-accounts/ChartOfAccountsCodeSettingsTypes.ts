import type { AccountLevel, AccountType } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";

export type ChartAccountCodeMode = "STRUCTURED" | "CUSTOM";
export type ChartAccountCodeSeparator = "" | "-" | ".";

/** A named range of Sub Account 1 numbers under one account type, e.g. Current Assets 1-9. */
export type ChartAccountSubGroup = { accountType: AccountType; name: string; from: number; to: number };

/** Module Settings > Chart of Accounts: the account code format (company level). */
export type ChartOfAccountsSettings = {
  /** STRUCTURED: codes follow the format. CUSTOM: users type any code (uploaded charts). */
  codeMode: ChartAccountCodeMode;
  /** Digits per level; Sub Account 2 and 3 may be 0 (not used). */
  segmentDigits: Record<AccountLevel, number>;
  /** The Major Account numbers each type may use. */
  typePrefixes: Record<AccountType, number[]>;
  subGroups: ChartAccountSubGroup[];
  /** Display only; codes are stored without it. */
  separator: ChartAccountCodeSeparator;
  /** When true, users may edit the suggested code. */
  allowCodeOverride: boolean;
  numberingStep: number;
  reuseGaps: boolean;
};
