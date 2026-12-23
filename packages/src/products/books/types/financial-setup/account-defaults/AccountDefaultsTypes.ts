export type AccountDefaultsScope = "general" | "setup";

export type AccountDefaultRole = {
  moduleCode: string;
  accountRole: string;
  label: string;
  section: string;
  description: string;
  required: boolean;
  accountType: string | null;
  postingAccount: boolean;
  account: { id: string; accountCode: string; accountTitle: string } | null;
  issue: string | null;
};

export type AccountDefaultMapping = {
  moduleCode: string;
  accountRole: string;
  chartAccountId: string;
};
