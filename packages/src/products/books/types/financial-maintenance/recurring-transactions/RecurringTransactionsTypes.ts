export type RecurringTransactionStatus = "Active" | "Paused" | "Completed" | "Draft";

export type RecurringTransactionType =
  | "Accounts Payable Voucher"
  | "Billing Invoice"
  | "Journal Entry"
  | "Cash Disbursement"
  | "Cash Receipt";

export type RecurringTransactionTypeCode = "APV" | "INV" | "JV" | "CDV" | "CRV";

export type RecurringGenerationMode = "Automatic" | "Manual" | "Generate for Approval";

export type RecurringFrequency =
  | "Daily"
  | "Weekly"
  | "Bi-weekly"
  | "Monthly"
  | "Quarterly"
  | "Semi-Annually"
  | "Annually";

export type RecurringTransactionEntryLine = {
  id: string;
  accountCode: string;
  accountTitle: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  vatType: string;
  ewtCode: string;
  responsibilityCenter: string;
};

export type RecurringScheduleItem = {
  id: string;
  runNumber: number;
  runDate: string;
  transactionDate: string;
  amount: number;
  status: "Scheduled" | "Processing" | "Completed" | "Failed" | "Skipped";
};

export type RecurringTransactionTemplate = {
  id: string;
  templateName: string;
  transactionType: RecurringTransactionType;
  typeCode: RecurringTransactionTypeCode;
  party: string;
  partyId?: string;
  projectCostCenter?: string;
  frequency: RecurringFrequency;
  frequencyDetail: string; // e.g. "Monthly Day 1"
  repeatEvery: number;
  dayOfMonth: number;
  startDate: string;
  endDate?: string;
  noEndDate: boolean;
  nextRunDate: string;
  generationMode: RecurringGenerationMode;
  amount: number;
  currency: string;
  exchangeRate: number;
  responsibilityCenter: string;
  referenceDescription: string;
  defaultAccount: string;
  remarks: string;
  status: RecurringTransactionStatus;
  lastGeneratedDate?: string;
  lastGeneratedStatus?: "Successful" | "Failed" | "Pending";
  // Flags & toggles
  isActive: boolean;
  skipWeekendsHolidays: boolean;
  autoPauseOnFailure: boolean;
  notifyPreparer: boolean;
  routeForApproval: boolean;
  preventDuplicates: boolean;
  sendAlertOnFailure: boolean;
  // Detail line entries
  entries: RecurringTransactionEntryLine[];
  // Schedule preview items
  upcomingSchedules: RecurringScheduleItem[];
  createdAt?: string;
  updatedAt?: string;
};

export type RecurringTransactionsStatistics = {
  activeTemplates: number;
  totalTemplates: number;
  activeTemplatesChange: number;
  dueToday: number;
  generatedThisMonth: number;
  generatedThisMonthChange: number;
  pausedTemplates: number;
  withAlerts: number;
};

export type RecurringTransactionsFilterValues = {
  transactionType: string;
  frequency: string;
  status: string;
  generationMode: string;
  dateRangeStart: string;
  dateRangeEnd: string;
  searchQuery: string;
};

export type RecurringTransactionsTab =
  | "dashboard"
  | "templates"
  | "generated"
  | "history";

export type RecurringTransactionFormTab =
  | "details"
  | "rules"
  | "entries"
  | "approval"
  | "attachments";
