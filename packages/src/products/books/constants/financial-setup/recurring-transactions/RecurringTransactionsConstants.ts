import type {
  RecurringFrequency,
  RecurringGenerationMode,
  RecurringTransactionStatus,
  RecurringTransactionType,
  RecurringTransactionTypeCode,
} from "@gr8books/frontend/products/books/types/financial-setup/recurring-transactions/RecurringTransactionsTypes";

export const RecurringTransactionsHref = "/books/financial-setup/recurring-transactions";
export const RecurringTransactionsAddHref = "/books/financial-setup/recurring-transactions/add";
export const RecurringTransactionsEditHref = (recordId: string) =>
  `/books/financial-setup/recurring-transactions/edit/${recordId}`;
export const RecurringTransactionsViewHref = (recordId: string) =>
  `/books/financial-setup/recurring-transactions/view/${recordId}`;

export const RecurringTransactionsTitle = "Recurring Transactions";
export const RecurringTransactionsDescription =
  "Automate recurring accounting, billing, and payables transactions.";
export const RecurringTransactionsParentLabel = "Financial Management";

export const RecurringTransactionStatuses = {
  Active: "Active",
  Paused: "Paused",
  Completed: "Completed",
  Draft: "Draft",
} as const satisfies Record<string, RecurringTransactionStatus>;

export const RecurringTransactionsTablePaginationStorageKey =
  "gr8booksneo.financial-setup.recurring-transactions.pagination";

export const TransactionTypeOptions: {
  label: string;
  value: RecurringTransactionType;
  code: RecurringTransactionTypeCode;
}[] = [
  { label: "Accounts Payable Voucher", value: "Accounts Payable Voucher", code: "APV" },
  { label: "Billing Invoice", value: "Billing Invoice", code: "INV" },
  { label: "Journal Entry", value: "Journal Entry", code: "JV" },
  { label: "Cash Disbursement", value: "Cash Disbursement", code: "CDV" },
  { label: "Cash Receipt", value: "Cash Receipt", code: "CRV" },
];

export const FrequencyOptions: { label: string; value: RecurringFrequency }[] = [
  { label: "Daily", value: "Daily" },
  { label: "Weekly", value: "Weekly" },
  { label: "Bi-weekly", value: "Bi-weekly" },
  { label: "Monthly", value: "Monthly" },
  { label: "Quarterly", value: "Quarterly" },
  { label: "Semi-Annually", value: "Semi-Annually" },
  { label: "Annually", value: "Annually" },
];

export const GenerationModeOptions: { label: string; value: RecurringGenerationMode }[] = [
  { label: "Generate for Approval", value: "Generate for Approval" },
  { label: "Automatic", value: "Automatic" },
  { label: "Manual", value: "Manual" },
];

export const ResponsibilityCenterOptions = [
  { label: "Admin - General & Support", value: "Admin - General & Support" },
  { label: "Finance & Accounting", value: "Finance & Accounting" },
  { label: "Operations", value: "Operations" },
  { label: "Sales & Marketing", value: "Sales & Marketing" },
  { label: "Information Technology", value: "Information Technology" },
];

export const CurrencyOptions = [
  { label: "PHP - Philippine Peso", value: "PHP" },
  { label: "USD - US Dollar", value: "USD" },
  { label: "EUR - Euro", value: "EUR" },
  { label: "JPY - Japanese Yen", value: "JPY" },
];

export const VatTypeOptions = [
  { label: "VAT Exempt", value: "VAT Exempt" },
  { label: "Vatable (12%)", value: "Vatable (12%)" },
  { label: "Zero Rated (0%)", value: "Zero Rated (0%)" },
];

export const EwtCodeOptions = [
  { label: "Not Applicable", value: "Not Applicable" },
  { label: "WC100 - Rental Real Property (5%)", value: "WC100" },
  { label: "WC157 - Professional Fees (10%)", value: "WC157" },
  { label: "WC160 - Contractors (2%)", value: "WC160" },
];

export const DefaultParticularAccountOptions = [
  { label: "6100-00 - Rental Expense", value: "6100-00 - Rental Expense", title: "Rental Expense" },
  { label: "6290-00 - Association Dues", value: "6290-00 - Association Dues", title: "Association Dues" },
  { label: "6110-00 - Utilities Expense - Electric", value: "6110-00 - Utilities Expense - Electric", title: "Utilities Expense" },
  { label: "6120-00 - Communication & Internet", value: "6120-00 - Communication & Internet", title: "Communication Expense" },
  { label: "6150-00 - Software Subscription & Cloud", value: "6150-00 - Software Subscription & Cloud", title: "Software Subscription" },
  { label: "6300-00 - Depreciation Expense", value: "6300-00 - Depreciation Expense", title: "Depreciation Expense" },
  { label: "1110-00 - Cash in Bank - Operations", value: "1110-00 - Cash in Bank - Operations", title: "Cash in Bank" },
  { label: "2110-00 - Accounts Payable - Trade", value: "2110-00 - Accounts Payable - Trade", title: "Accounts Payable" },
];

export const PartyLookupOptions = [
  { label: "Prime Land Corp.", value: "Prime Land Corp." },
  { label: "ABC Trading Co.", value: "ABC Trading Co." },
  { label: "PLDT Inc.", value: "PLDT Inc." },
  { label: "Meralco", value: "Meralco" },
  { label: "Globe Telecom", value: "Globe Telecom" },
  { label: "Microsoft Philippines", value: "Microsoft Philippines" },
  { label: "Google Asia Pacific", value: "Google Asia Pacific" },
];

export const ProjectLookupOptions = [
  { label: "BLDG001 - Main Office Building", value: "BLDG001 - Main Office Building" },
  { label: "WH002 - Logistics Hub North", value: "WH002 - Logistics Hub North" },
  { label: "RET003 - Retail Flagship BGC", value: "RET003 - Retail Flagship BGC" },
];
