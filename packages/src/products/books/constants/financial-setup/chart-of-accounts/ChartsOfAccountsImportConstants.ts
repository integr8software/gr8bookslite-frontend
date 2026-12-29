export const ChartAccountImportFields = [
  { id: 'accountTitle', label: 'Account Title', required: true },
  { id: 'sourceAccountCode', label: 'Account Code', required: true },
  { id: 'accountLevel', label: 'Account Level', required: false },
  { id: 'parentAccount', label: 'Parent Account', required: false },
  { id: 'accountType', label: 'Account Type', required: true },
  { id: 'normalBalance', label: 'Account Nature', required: false },
  { id: 'statementSection', label: 'Statement Section', required: false },
  { id: 'description', label: 'Description', required: false },
  { id: 'reportAlias', label: 'Report Alias', required: false },
  { id: 'status', label: 'Status', required: false },
  { id: 'isPostingAccount', label: 'Posting Account', required: false },
  { id: 'showInReports', label: 'Show in Reports', required: false },
] as const;

export type ChartAccountImportField = (typeof ChartAccountImportFields)[number]['id'];
export const ChartAccountImportRequiredFields: ChartAccountImportField[] = ChartAccountImportFields.filter((field) => field.required).map((field) => field.id);

export const ChartAccountImportHeaderAliases: Partial<Record<ChartAccountImportField, string[]>> = {
  accountTitle: ['title', 'name', 'account title', 'account name', 'accounttitle', 'accountname', 'acct title', 'acct name', 'accnt title', 'accnt name', 'gl account name', 'ledger account name'],
  sourceAccountCode: ['account code', 'account number', 'code', 'old account code', 'accountcode', 'acct code', 'accnt code', 'source code'],
  accountLevel: ['level', 'hierarchy level', 'account hierarchy', 'acct level', 'account group', 'accountgroup', 'grouping level'],
  parentAccount: ['parent', 'parent code', 'parent account code', 'parent account name', 'parent title', 'parent account'],
  accountType: ['type', 'classification', 'account classification', 'acct type', 'accnt type', 'gl account type'],
  normalBalance: ['normal balance', 'nature', 'debit credit', 'accountnature', 'account nature'],
  statementSection: ['financial statement', 'report section', 'statement', 'statement type', 'statementsection', 'stmt section', 'stmt sec', 'fs section', 'financial statement section'],
  description: ['details', 'notes', 'remarks'],
  reportAlias: ['report name', 'reportalias', 'alias'],
  status: ['account status', 'active status', 'is active'],
  isPostingAccount: ['allow posting', 'is posting account', 'class', 'posting class', 'posting or grouping'],
  showInReports: ['show total', 'reporting', 'include in reports'],
};
