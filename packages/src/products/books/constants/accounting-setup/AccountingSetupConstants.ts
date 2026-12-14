import {
  ArrowLeftRight,
  BriefcaseBusiness,
  CheckCheck,
  ClipboardList,
  FileSpreadsheet,
  HandCoins,
  Landmark,
  ListTree,
  Percent,
  Receipt,
  Settings2,
  Shapes,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { ChartGroupOptions, StandardRecordGroup, WorkbookSheetKind } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

/** Steps after "Choose a chart" when the company brings its own chart. */
export const OwnChartSteps = [
  "Upload and review chart",
  "Default Accounts",
  "Records",
  "Bank Accounts",
  "Parties",
  "Review and finish",
] as const;

/** Every step shown in the Accounting Setup stepper: "Choose a chart", then the own-chart steps. */
export const AccountingSetupSteps = ["Choose a chart", ...OwnChartSteps] as const;

/** Stepper card icons, one per entry of AccountingSetupSteps. */
export const AccountingSetupStepIcons: readonly LucideIcon[] = [
  ListTree,
  FileSpreadsheet,
  Settings2,
  ClipboardList,
  Landmark,
  Users,
  CheckCheck,
];

/** Labels of the default record groups the standard chart can add. */
export const StandardRecordGroupLabels: Record<StandardRecordGroup, string> = {
  SERVICES: "Services",
  DISBURSEMENT_TYPES: "Disbursement Types",
  CASH_ADVANCE_TYPES: "Cash Advance Types",
  COLLECTION_TYPES: "Collection Types",
  ITEM_CATEGORIES: "Item Categories",
  DISCOUNTS: "Discounts",
  CREDIT_DEBIT_TYPES: "Debit & Credit Types",
};

/** One standard-chart step per record group, in step order. Cash Advance Types follow Disbursement Types, which hold their account. */
export const StandardRecordGroupSteps: readonly StandardRecordGroup[] = [
  "DISBURSEMENT_TYPES",
  "CASH_ADVANCE_TYPES",
  "COLLECTION_TYPES",
  "SERVICES",
  "DISCOUNTS",
  "ITEM_CATEGORIES",
  "CREDIT_DEBIT_TYPES",
];

/** What each record group step explains above its list. */
export const StandardRecordGroupHints: Record<StandardRecordGroup, string> = {
  DISBURSEMENT_TYPES: "Expense payments, each linked to its expense account in the standard chart.",
  CASH_ADVANCE_TYPES: "Reasons for cash advances. They use the Advances To Employees disbursement type's account.",
  COLLECTION_TYPES: "Non-sales collections, each linked to its revenue account.",
  SERVICES: "Services you sell, each linked to its revenue account.",
  DISCOUNTS: "Sales and purchase discounts, each linked to its discount account.",
  ITEM_CATEGORIES: "Top-level item categories. Each one brings its sub-categories with it.",
  CREDIT_DEBIT_TYPES: "Reasons for credit and debit memos.",
};

/** Steps after "Choose a chart" when the company uses the standard chart. */
export const StandardChartSteps = [
  "Default Accounts",
  ...StandardRecordGroupSteps.map((group) => StandardRecordGroupLabels[group]),
  "Bank Accounts",
  "Parties",
  "Review and finish",
] as const;

export const StandardChartStep = {
  defaultAccounts: 0,
  /** Step of StandardRecordGroupSteps[0]; the other groups follow in order. */
  firstGroup: 1,
  bankAccounts: 1 + StandardRecordGroupSteps.length,
  parties: 2 + StandardRecordGroupSteps.length,
  review: 3 + StandardRecordGroupSteps.length,
} as const;

/** Stepper for the standard chart: "Choose a chart", then its steps. */
export const StandardSetupSteps = ["Choose a chart", ...StandardChartSteps] as const;
export const StandardSetupStepIcons: readonly LucideIcon[] = [
  ListTree,
  Settings2,
  Receipt,
  HandCoins,
  Wallet,
  BriefcaseBusiness,
  Percent,
  Shapes,
  ArrowLeftRight,
  Landmark,
  Users,
  CheckCheck,
];

/** The standard disbursement type whose account Cash Advance Types use; kept while they are ticked. */
export const AdvancesToEmployeesDisbursementType = "Advances To Employees";

/** What the standard chart choice sets up, listed on its card. */
export const StandardChartIncludes = [
  "A ready-made Chart of Accounts for most businesses",
  "Review the Default Accounts, tax accounts included, it fills in",
  "Pick, step by step, which default records to add: disbursement types, services, discounts, debit and credit types and more",
  "Add your bank accounts and parties, or skip them for later",
] as const;

/** What the own-chart choice offers, listed on its card. */
export const OwnChartIncludes = [
  "AI maps your columns and suggests default accounts",
  "You review every step before anything is saved",
  "Bank accounts and parties in the same file can follow",
] as const;

export const OwnChartStep = {
  chart: 0,
  defaultAccounts: 1,
  records: 2,
  bankAccounts: 3,
  parties: 4,
  review: 5,
} as const;

export const WorkbookSheetKindLabels: Record<WorkbookSheetKind, string> = {
  CHART_OF_ACCOUNTS: "Chart of Accounts",
  BANK_ACCOUNTS: "Bank Accounts",
  PARTIES: "Parties",
  RECORDS: "Records list",
  UNUSED: "Not used",
};

/** Our fields per sheet kind, as the backend workbook mapping names them. */
export const WorkbookFieldLabels: Record<Exclude<WorkbookSheetKind, "UNUSED">, Record<string, string>> = {
  CHART_OF_ACCOUNTS: {
    accountCode: "Account Code",
    accountTitle: "Account Title",
    parentAccountCode: "Parent Account Code",
    accountLevel: "Account Level",
    accountType: "Account Type",
    accountNature: "Account Nature",
    statementSection: "Statement Section",
    isPostingAccount: "Posting Account",
    contraAccount: "Contra Account",
    showTotal: "Show Total",
    status: "Status",
  },
  BANK_ACCOUNTS: {
    bankName: "Bank Name",
    branch: "Branch",
    accountNumber: "Account Number",
    accountName: "Account Name",
    accountType: "Account Type",
    seriesStart: "Series Start",
    seriesEnd: "Series End",
    seriesDigits: "Series Digits",
    accountCode: "Account Code",
    currencyCode: "Currency",
    status: "Status",
  },
  PARTIES: {
    partyCodeNo: "Party Code",
    classification: "Classification",
    partyEntityType: "Entity Type",
    partyName: "Party Name",
    tradeName: "Trade Name",
    firstName: "First Name",
    middleName: "Middle Name",
    lastName: "Last Name",
    tin: "TIN",
    address: "Address",
    contactPerson: "Contact Person",
    email: "Email",
    contactNo: "Contact No",
    landline: "Landline",
    isVendor: "Is Vendor",
    isCustomer: "Is Customer",
    isEmployee: "Is Employee",
    isMember: "Is Member",
    status: "Status",
  },
  RECORDS: { name: "Name", accountCode: "Account Code" },
};

/** Cell text legacy exports use for an empty cell. */
export const WorkbookBlankCellValues = ["null", "n/a", "--select type--"];

export const AccountingSetupCardClassName = "min-w-0 rounded-xl border border-black/10 bg-white p-4 text-black shadow-sm sm:p-6";

export const ChartPreviewPageSize = 50;

/** Choices for the editable chart preview. */
export const ChartPreviewOptions = {
  accountLevel: ["MAJOR", "SUB1", "SUB2", "SUB3", "SPECIFIC"],
  accountType: ["ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE"],
  accountNature: ["DEBIT", "CREDIT"],
  isPostingAccount: ["Yes", "No"],
  status: ["ACTIVE", "INACTIVE"],
} as const;

export const SetupRecordKinds = [
  { kind: "disbursementTypes", title: "Disbursement Types", hint: "Expense payments", accountType: "EXPENSE" },
  { kind: "collectionTypes", title: "Collection Types", hint: "Non-sales collections", accountType: "REVENUE" },
  { kind: "services", title: "Services", hint: "Services you sell", accountType: "REVENUE" },
] as const;

export const DefaultChartGroupOptions: ChartGroupOptions = { titleTemplate: "{title} - General", codeMode: "NEXT_FREE", codeSuffix: "-G" };
