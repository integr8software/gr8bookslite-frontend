import type { AccountLevel, AccountType } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";

export type ChartAccountCodeMode = "STRUCTURED" | "CUSTOM";
export type ChartAccountCodeSeparator = "" | "-" | ".";

export type ChartAccountSubGroup = { accountType: AccountType; name: string; from: number; to: number };

export type ChartCodePatterns = Partial<Record<AccountLevel, string[]>>;

export type ChartOfAccountsSettings = {
  codeMode: ChartAccountCodeMode;
  segmentDigits: Record<AccountLevel, number>;
  typePrefixes: Record<AccountType, number[]>;
  subGroups: ChartAccountSubGroup[];
  separator: ChartAccountCodeSeparator;
  allowCodeOverride: boolean;
  numberingStep: number;
  reuseGaps: boolean;
  codePatterns: ChartCodePatterns;
};
