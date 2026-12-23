import { StandardRecordGroupDtoGroup as RecordGroup } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { ChartGroupOptions, ItemCategoryAccountField, SetupRecordKind, SetupRowResultStatus, SetupStepId, StandardRecordGroup, WorkbookSheetKind } from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

/** Where a finished setup sends users; the setup page is closed once setup is complete. */
export const DashboardHref = "/books/dashboard";
/** Set by Finish, read once by the dashboard's welcome dialog (decision 2026-12-16). */
export const AccountingSetupWelcomeStorageKey = "gr8booksneo.accountingSetupWelcome";

/** What each record group step explains in its (?) help. */
export const StandardRecordGroupHints: Record<StandardRecordGroup, string> = {
  DISBURSEMENT_TYPES:
    "Reasons for paying out money. Each one links to any active posting account: an expense, Accounts Payable for supplier payments, or an employee advance account.",
  COLLECTION_TYPES:
    "Reasons for receiving money other than sales. Each one links to any active posting account, for example a revenue account or Accounts Receivable for customer collections.",
  SERVICES: "Services you sell. Each one links to a Revenue posting account, as the Services module requires.",
  CREDIT_DEBIT_TYPES: "Reasons for credit and debit memos. Each row makes a memo type of its kind, with its purpose and default account.",
  CASH_ADVANCE_TYPES: "Reasons for cash advances. They start with your Employee Advances account; change it on any row.",
  ITEM_CATEGORIES:
    "Item categories as a tree. A top-level category gets its Inventory, Sales, Cost of Sales and Expense accounts; its sub-categories use the same accounts.",
  DISCOUNTS: "Sales and purchase discounts. The Discounts module creates each discount's account under the Sales or Purchase Discount Group.",
};

/** Every setup screen, on both paths. MainSetupSteps groups them into the four steps (decision 2026-12-22). */
export const SetupSteps: ReadonlyArray<{ id: SetupStepId; label: string }> = [
  { id: "chart", label: "Chart of Accounts" },
  { id: "defaultAccounts", label: "Default Accounts" },
  { id: RecordGroup.DISBURSEMENT_TYPES, label: "Disbursement Types" },
  { id: RecordGroup.COLLECTION_TYPES, label: "Collection Types" },
  { id: RecordGroup.SERVICES, label: "Service Types" },
  { id: RecordGroup.CREDIT_DEBIT_TYPES, label: "Credit and Debit Types" },
  { id: RecordGroup.CASH_ADVANCE_TYPES, label: "Cash Advance Types" },
  { id: "bankAccounts", label: "Bank Accounts" },
  { id: "parties", label: "Parties" },
  { id: RecordGroup.ITEM_CATEGORIES, label: "Item Categories" },
  { id: RecordGroup.DISCOUNTS, label: "Discounts" },
  { id: "review", label: "Review and Finish" },
];

export const SetupStepIds = SetupSteps.map((step) => step.id);

/** Position of a step in SetupSteps. */
export const setupStepIndex = (id: SetupStepId) => SetupStepIds.indexOf(id);

/** The four steps the customer goes through (decision 2026-12-22), each with the screen it opens on. */
export const MainSetupSteps: ReadonlyArray<{ id: SetupStepId; label: string }> = [
  { id: "chart", label: "Chart of Accounts" },
  { id: "defaultAccounts", label: "Default Accounts" },
  { id: RecordGroup.DISBURSEMENT_TYPES, label: "Maintenance" },
  { id: "review", label: "Review and Finish" },
];

/** The screens of the Maintenance step, in its side list order: every screen that is not a step of its own. */
export const MaintenanceStepIds: readonly SetupStepId[] = SetupStepIds.filter((id) => id !== "chart" && id !== "defaultAccounts" && id !== "review");

/** Position in MainSetupSteps of the step a screen belongs to. */
export const mainSetupStepIndex = (id: SetupStepId) => MainSetupSteps.findIndex((step) => step.id === (MaintenanceStepIds.includes(id) ? MaintenanceStepIds[0] : id));

/** The screen the step before or after the given screen's step opens on; null at either end. */
export const adjacentSetupStep = (id: SetupStepId, offset: 1 | -1): SetupStepId | null => MainSetupSteps[mainSetupStepIndex(id) + offset]?.id ?? null;

/** Finish result of one setup row. */
export const SetupRowStatus = { Saved: "SAVED", Failed: "FAILED", Skipped: "SKIPPED", Pending: "PENDING" } as const satisfies Record<string, SetupRowResultStatus>;

/** Record group steps shown by RecordGroupStep (Item Categories has its own tree step). */
export const RecordGroupStepIds: readonly StandardRecordGroup[] = [RecordGroup.DISBURSEMENT_TYPES, RecordGroup.COLLECTION_TYPES, RecordGroup.SERVICES, RecordGroup.CREDIT_DEBIT_TYPES, RecordGroup.CASH_ADVANCE_TYPES, RecordGroup.DISCOUNTS];

/** Record groups shown together as "Transaction types" on Review. */
export const TransactionTypeStepIds: readonly StandardRecordGroup[] = RecordGroupStepIds.filter((id) => id !== RecordGroup.DISCOUNTS);

/** Labels of the record groups, as their steps name them. */
export const StandardRecordGroupLabels: Record<StandardRecordGroup, string> = {
  DISBURSEMENT_TYPES: "Disbursement Types",
  COLLECTION_TYPES: "Collection Types",
  SERVICES: "Service Types",
  CREDIT_DEBIT_TYPES: "Credit and Debit Types",
  CASH_ADVANCE_TYPES: "Cash Advance Types",
  ITEM_CATEGORIES: "Item Categories",
  DISCOUNTS: "Discounts",
};

/**
 * Drafts saved before 2026-12-15 kept a step number (index after "Choose a chart") in the old order:
 * chart, Default Accounts, Disbursement, Cash Advance, Collection, Services, Discounts, Item Categories, Debit & Credit, Banks, Parties, Review.
 */
export const LegacySetupStepIds: readonly SetupStepId[] = [
  "chart",
  "defaultAccounts",
  RecordGroup.DISBURSEMENT_TYPES,
  RecordGroup.CASH_ADVANCE_TYPES,
  RecordGroup.COLLECTION_TYPES,
  RecordGroup.SERVICES,
  RecordGroup.DISCOUNTS,
  RecordGroup.ITEM_CATEGORIES,
  RecordGroup.CREDIT_DEBIT_TYPES,
  "bankAccounts",
  "parties",
  "review",
];

/** The record kind each record step holds. */
export const RecordKindByGroup: Record<StandardRecordGroup, SetupRecordKind> = {
  DISBURSEMENT_TYPES: "disbursementTypes",
  CASH_ADVANCE_TYPES: "cashAdvanceTypes",
  COLLECTION_TYPES: "collectionTypes",
  SERVICES: "services",
  DISCOUNTS: "discounts",
  ITEM_CATEGORIES: "itemCategories",
  CREDIT_DEBIT_TYPES: "creditDebitTypes",
};

/** Module whose create permission each record kind needs (the backend checks the same in each module). */
export const RecordModuleCodes: Record<SetupRecordKind, string> = {
  disbursementTypes: "DTM",
  collectionTypes: "CTM",
  services: "SM",
  creditDebitTypes: "CDM",
  cashAdvanceTypes: "CATM",
  itemCategories: "IC",
  discounts: "DSM",
};

/**
 * The accounts a top-level item category posts to, as the backend preview labels them (its title prefixes) and as Finish sends
 * a picked account (decision 2026-12-16).
 */
export const ItemCategoryAccountRoles = [
  { label: "Inventory", field: "inventoryAccountId", accountType: "ASSET" },
  { label: "Sales", field: "salesAccountId", accountType: "REVENUE" },
  { label: "Cost of Sales", field: "costOfSalesAccountId", accountType: "EXPENSE" },
  { label: "Expense", field: "expenseAccountId", accountType: "EXPENSE" },
] as const satisfies ReadonlyArray<{ label: string; field: ItemCategoryAccountField; accountType: string }>;

export const ItemCategoryAccountFields: readonly ItemCategoryAccountField[] = ItemCategoryAccountRoles.map((role) => role.field);

/** Kinds whose rows can be read from the user's own uploaded list. */
export const UploadableRecordKinds: readonly SetupRecordKind[] = ["disbursementTypes", "collectionTypes", "services"];

/** Rows of an uploaded list read per request; longer lists are read in parts (the backend's limit). */
export const UploadedRecordPageSize = 100;

/** Own chart: groups whose rows are suggested from its chart or read from its own lists instead of the default list. */
export const OwnSuggestionGroups: readonly StandardRecordGroup[] = [RecordGroup.DISBURSEMENT_TYPES, RecordGroup.COLLECTION_TYPES, RecordGroup.SERVICES];

/** Own chart: groups whose rows are read from its own posting accounts (toChartRecordItems) instead of the default list. */
export const ChartRecordGroups: readonly StandardRecordGroup[] = [RecordGroup.CREDIT_DEBIT_TYPES, RecordGroup.CASH_ADVANCE_TYPES, RecordGroup.DISCOUNTS];

/**
 * Kinds posting to an account the user picks, with the account type to pick from. null: any active posting account
 * (decision 2026-12-15: disbursement and collection types, Accounts Payable and Receivable included).
 */
export const RecordAccountTypes: Partial<Record<SetupRecordKind, string | null>> = {
  disbursementTypes: null,
  collectionTypes: null,
  services: "REVENUE",
  cashAdvanceTypes: "ASSET",
};

/** Account type a picked discount account needs: the type of the Sales or Purchase Discount Group (backend check is the same). */
export const DiscountAccountTypes: Record<"SALES" | "PURCHASES", string> = { SALES: "REVENUE", PURCHASES: "EXPENSE" };

/** The standard disbursement type whose account Cash Advance Types use; kept while they are ticked. */
export const AdvancesToEmployeesDisbursementType = "Advances To Employees";

/** What the standard chart choice sets up, listed on its card. */
export const StandardChartIncludes = [
  "A ready-made Chart of Accounts for most businesses",
  "Review the Default Accounts, tax accounts included, it fills in",
  "Edit the chart, then pick which default records to add: disbursement types, services, item categories and more",
  "Add your bank accounts and parties, or skip them for later",
] as const;

/** What the own-chart choice offers, listed on its card. */
export const OwnChartIncludes = [
  "AI maps your columns and suggests default accounts and records",
  "You review every step before anything is saved",
  "Get lists based on your own accounts: cash advance types, discounts, item categories and more",
  "Bank accounts and parties in the same file can follow",
] as const;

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
    reportAlias: "Report Alias",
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

/** Wizard cards and controls use square corners (decision 2026-12-15); shared components keep their own styles. */
export const AccountingSetupCardClassName = "min-w-0 rounded-none border border-black/10 bg-white p-4 text-black shadow-sm sm:p-6";
/** A step's card fills the screen between the stepper and the button bar (18rem: everything above and below it). */
export const AccountingSetupStepCardClassName = `${AccountingSetupCardClassName} min-h-[calc(100dvh-18rem)]`;

export const ChartPreviewPageSize = 50;

/** Choices for the editable chart preview. */
export const ChartPreviewOptions = {
  accountLevel: ["MAJOR", "SUB1", "SUB2", "SUB3", "SPECIFIC"],
  accountType: ["ASSET", "LIABILITY", "EQUITY", "REVENUE", "EXPENSE"],
  accountNature: ["DEBIT", "CREDIT"],
  isPostingAccount: ["Yes", "No"],
  status: ["ACTIVE", "INACTIVE"],
} as const;


export const DefaultChartGroupOptions: ChartGroupOptions = { titleTemplate: "{title} - General", codeMode: "NEXT_FREE", codeSuffix: "-G" };
