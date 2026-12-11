export const ChartAccountImportFields = [
  { id: 'accountName', label: 'Account Name', required: true },
  { id: 'sourceAccountCode', label: 'Source Account Code', required: false },
  { id: 'accountLevel', label: 'Account Level', required: true },
  { id: 'parentAccount', label: 'Parent Account', required: false },
  { id: 'accountType', label: 'Account Type', required: true },
  { id: 'normalBalance', label: 'Account Nature', required: true },
  { id: 'statementSection', label: 'Statement Section', required: true },
  { id: 'description', label: 'Description', required: false },
  { id: 'reportAlias', label: 'Report Alias', required: false },
  { id: 'status', label: 'Status', required: false },
  { id: 'isPostingAccount', label: 'Posting Account', required: false },
  { id: 'showInReports', label: 'Show in Reports', required: false },
  { id: 'bankName', label: 'Bank Name', required: false },
  { id: 'bankAccountNumber', label: 'Bank Account Number', required: false },
  { id: 'bankAccountType', label: 'Bank Account Type', required: false },
  { id: 'currency', label: 'Currency', required: false },
  { id: 'branch', label: 'Branch', required: false },
  { id: 'currencyExchangeRate', label: 'Exchange Rate', required: false },
] as const;

export type ChartAccountImportField = (typeof ChartAccountImportFields)[number]['id'];
export const ChartAccountImportRequiredFields: ChartAccountImportField[] = ChartAccountImportFields.filter((field) => field.required).map((field) => field.id);
