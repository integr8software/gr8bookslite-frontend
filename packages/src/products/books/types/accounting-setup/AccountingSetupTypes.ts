import type { SetupItemCategoryDto } from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { AccountDefaultMapping } from "@gr8books/frontend/products/books/types/financial-setup/account-defaults/AccountDefaultsTypes";

export type AccountingSetupStatusValue = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETE";

export type AccountingSetupPath = "STANDARD" | "OWN";

export type StandardRecordGroup =
  | "SERVICES"
  | "DISBURSEMENT_TYPES"
  | "CASH_ADVANCE_TYPES"
  | "COLLECTION_TYPES"
  | "ITEM_CATEGORIES"
  | "DISCOUNTS"
  | "CREDIT_DEBIT_TYPES";

/** One default record as setup lists it: what it creates and the account it uses. */
export type StandardRecordPreview = {
  name: string;
  description?: string;
  details?: string;
  accountCode?: string;
  accountTitle?: string;
  discountType?: "SALES" | "PURCHASES";
  valueType?: "PERCENTAGE" | "FIXED";
  value?: number;
  memoKind?: "CREDIT" | "DEBIT";
  /** Item Categories: the category's place in the default list (keeps its seed code) and its sub-categories. */
  seedPath?: number[];
  children?: StandardRecordPreview[];
};

/** A default record group setup can seed, with the records it creates. */
export type StandardRecordGroupItem = { group: StandardRecordGroup; records: StandardRecordPreview[] };

export type AccountingSetupStatus = {
  status: AccountingSetupStatusValue;
  /** The chart chosen while setup is open; null when it is not open. */
  setupPath: AccountingSetupPath | null;
  chartAccountCount: number;
  /** Labels of required Default Accounts (tax roles included) still unset. */
  missingRoles: string[];
  canSetUp: boolean;
};

export type ChartAccountImportRow = {
  rowNumber: number;
  accountCode?: string;
  accountTitle?: string;
  parentAccountCode?: string;
  accountLevel?: string;
  accountType?: string;
  accountNature?: string;
  statementSection?: string;
  reportAlias?: string;
  isPostingAccount?: string;
  contraAccount?: string;
  showTotal?: string;
  /** ACTIVE or INACTIVE. Blank: ACTIVE. */
  status?: string;
};

/** codeFormat: the code does not fit the structured code format in Module Settings (keeping typed codes clears it). */
export type ChartAccountImportFailure = { row: number; message: string; codeFormat?: boolean };

/** A one-line address split by the address list. */
export type PartyAddressParts = { addressLine1: string; barangay: string; cityMunicipality: string; province: string };

/** A fix for one chart preview row, applied only when the user chooses Apply (decision 2026-12-15). */
export type ChartRowSuggestion = { row: number; message: string; changes: Partial<Record<"parentAccountCode" | "accountTitle" | "accountType" | "accountNature" | "contraAccount", string>> };

/** An unused chart column that looks like one of our fields; `values` maps file values to ours. */
export type ChartMappingSuggestion = { field: "accountLevel" | "statementSection"; header: string; values: Record<string, string>; message: string };

export type SetupRecords = {
  disbursementTypes: Array<{ name: string; expenseCoaId: string }>;
  collectionTypes: Array<{ name: string; revenueCoaId: string }>;
  services: Array<{ name: string; revenueCoaId: string }>;
};

/** A one-click account for an empty Default Accounts role (decision 2026-12-16), or an existing account that has its title. */
export type NewAccountSuggestion = {
  role: string;
  existingAccountId?: string;
  parentId?: string;
  parentCode?: string;
  parentTitle?: string;
  accountCode: string;
  accountTitle: string;
  accountType?: string;
  accountLevel?: string;
  isPostingAccount?: boolean;
};

export type SetupMemoNewAccount = {
  parentId: string;
  parentCode: string;
  parentTitle: string;
  accountCode: string;
  accountTitle: string;
  accountType: string;
  accountLevel: string;
  accountNature: "DEBIT" | "CREDIT";
  isPostingAccount: boolean;
};

export type SetupMemoSuggestion = { memoKind: string; name: string; accountId?: string; newAccount?: SetupMemoNewAccount };

export type SetupRecommendations = {
  source: "AI" | "GROUPS";
  mappings: AccountDefaultMapping[];
  records: SetupRecords;
  /** AI's account for each default Credit and Debit Type, by memo kind and name. */
  memoAccounts?: SetupMemoSuggestion[];
};

/** PENDING: Finish started the row and has not recorded it yet; the next Finish adopts it when its record exists. */
export type SetupRowResultStatus = "SAVED" | "FAILED" | "SKIPPED" | "PENDING";

/** What Finish did with one row, kept on the server by row key (decision 2026-12-15). */
export type SetupRowResult = { status: SetupRowResultStatus; kind: string; name: string; message?: string; at: string };

export type CompleteAccountingSetupResult = {
  message: string;
  /** Rows saved by this request. */
  createdCount: number;
  recordFailures: Array<{ key: string; name: string; message: string }>;
  /** Every row result so far, by row key. */
  results: Record<string, SetupRowResult>;
  /** True only when setup is finished; false keeps it in progress with its draft. */
  complete: boolean;
  status: AccountingSetupStatus;
};

export type WorkbookSheetKind = "CHART_OF_ACCOUNTS" | "BANK_ACCOUNTS" | "PARTIES" | "RECORDS" | "UNUSED";

/** One worksheet as text: headers from its first filled row, then its data rows. */
export type WorkbookSheet = {
  name: string;
  headers: string[];
  /** Spreadsheet row number of each data row, for messages. */
  rowNumbers: number[];
  rows: string[][];
};

export type WorkbookSheetMapping = {
  name: string;
  kind: WorkbookSheetKind;
  /** Our field to the sheet header that holds it. */
  columns: Record<string, string>;
  /** Our field to a map of file value to our value. */
  values: Record<string, Record<string, string>>;
};

export type WorkbookAnalysis = { source: "AI" | "HEADERS"; sheets: WorkbookSheetMapping[] };

export type ChartWorkbookPreview = {
  rows: ChartAccountImportRow[];
  addedRowNumbers: number[];
  failures: ChartAccountImportFailure[];
  suggestions: ChartRowSuggestion[];
  mappingSuggestions: ChartMappingSuggestion[];
};

/** How Sub Account 1 groups added under a Major are named and coded. `{title}` is the major's title. */
export type ChartGroupOptions = { titleTemplate: string; codeMode: "NEXT_FREE" | "SUFFIX"; codeSuffix: string };

/** The wizard's steps, in order (decision 2026-12-15). Record steps use their group as id. */
export type SetupStepId =
  | "chart"
  | "defaultAccounts"
  | "DISBURSEMENT_TYPES"
  | "COLLECTION_TYPES"
  | "SERVICES"
  | "CREDIT_DEBIT_TYPES"
  | "CASH_ADVANCE_TYPES"
  | "bankAccounts"
  | "parties"
  | "ITEM_CATEGORIES"
  | "DISCOUNTS"
  | "review";

/** Every kind of record the setup's record steps create: the own chart's suggestion kinds plus the other default lists. */
export type SetupRecordKind = keyof SetupRecords | "cashAdvanceTypes" | "discounts" | "itemCategories" | "creditDebitTypes";

/** suggested: AI or account groups; file: the user's own list; standard: a default record; added: a row the user added. */
export type SetupRecordSource = "suggested" | "file" | "standard" | "added";

/** A record the wizard may create. Nothing is saved until Finish. */
export type SetupRecordItem = {
  key: string;
  kind: SetupRecordKind;
  name: string;
  /** Chart account id; Disbursement, Collection, Services and Cash Advance Types need one. */
  accountId: string;
  selected: boolean;
  source: SetupRecordSource;
  /** Read-only notes from the default list; Debit & Credit Types use it as their purpose. */
  description?: string;
  details?: string;
  /** Discounts: the account the Discounts module names after the discount. */
  accountTitle?: string;
  discountType?: "SALES" | "PURCHASES";
  valueType?: "PERCENTAGE" | "FIXED";
  value?: number;
  memoKind?: "CREDIT" | "DEBIT";
  /** Whether the account came from the default list, a suggestion or the user. */
  accountSource?: SetupRecordAccountSource;
  newAccount?: SetupMemoNewAccount;
};

/** Where an account choice came from, so the grid can say it was suggested and the user can review it. */
export type SetupRecordAccountSource = "default" | "suggested" | "manual";

/** One category of the editable tree in the Item Categories step (decision 2026-12-15). */
export type SetupItemCategoryNode = {
  key: string;
  name: string;
  /** A default category's place in the default list; it keeps its seed code when renamed. */
  seedPath?: number[];
  children: SetupItemCategoryNode[];
  /** Own chart: the account titles the suggestion came from. */
  basedOn?: string[];
  source: SetupRecordSource;
};

/** A top-level category's accounts: existing ones (accountId) and ones Finish would create (accountId null). */
export type ItemCategoryAccountsPreview = {
  name: string;
  /** groupTitle: the group the account is in, or would be created under. An exact-title account anywhere is reused (decision 2026-12-15). */
  accounts: Array<{ label: string; accountTitle: string; accountId: string | null; groupTitle?: string }>;
  message: string | null;
};

/** The accounts a top-level category posts to, as Finish sends them (decision 2026-12-16). */
export type ItemCategoryAccountField = "inventoryAccountId" | "salesAccountId" | "costOfSalesAccountId" | "expenseAccountId";

/** Accounts the user picked for a top-level category, by field; a missing field keeps the account found by title, or creates one. */
export type SetupCategoryAccountPicks = Partial<Record<ItemCategoryAccountField, string>>;

export type ItemCategorySuggestions = { source: "AI" | "TITLES" | "LIST"; categories: Array<{ name: string; basedOn: string[] }> };

/** A bank account row of the Bank Accounts step. Without an account number it is never created. */
export type SetupBankRow = {
  key: string;
  /** Chart posting account the bank links to. */
  accountId: string;
  bankName: string;
  branch: string;
  accountNumber: string;
  accountName: string;
  /** One of the Bank Accounts types (Checking, Savings...); never guessed, the user or the file sets it. */
  accountType: string;
  /** Check series the Bank Accounts module requires: first and last number, and how many digits a number has. */
  seriesStart: string;
  seriesEnd: string;
  seriesDigits: string;
  currencyCode: string;
  /** The file's status; an imported bank keeps it (decision 2026-12-14). Blank: Active. */
  status?: "Active" | "Inactive";
  /** The account code the file gave, kept to explain a row whose code is not in the chart. */
  fileAccountCode?: string;
  selected: boolean;
  source: "suggested" | "file" | "added";
  /** Saved through the Bank Accounts import; shown as saved and never sent again. */
  saved?: boolean;
};

/** The user's edits to a record. */
export type SetupRecordOverride = Partial<
  Pick<SetupRecordItem, "name" | "accountId" | "selected" | "description" | "accountTitle" | "discountType" | "valueType" | "value" | "memoKind" | "accountSource">
>;


/** Finish payload: every row carries its stable key, so a retry never creates it twice. */
export type SetupCompleteRecords = {
  disbursementTypes: Array<{ key: string; name: string; expenseCoaId: string }>;
  collectionTypes: Array<{ key: string; name: string; revenueCoaId: string }>;
  services: Array<{ key: string; name: string; revenueCoaId: string }>;
  cashAdvanceTypes: Array<{ key: string; name: string; advanceAccountId: string }>;
  discounts: Array<{ key: string; name: string; description?: string; type: "SALES" | "PURCHASES"; valueType: "PERCENTAGE" | "FIXED"; value: number; chartAccountId?: string }>;
  creditDebitTypes: Array<{ key: string; memoKind: "CREDIT" | "DEBIT"; name: string; description: string; defaultCoaId: string }>;
  itemCategories: Array<SetupItemCategoryDto & { key: string; approveNewAccounts: boolean }>;
};

/** The wizard's unsaved work, kept on the server until setup is finished (decision 2026-12-14). */
export type AccountingSetupDraft = {
  path: AccountingSetupPath | null;
  stepId: SetupStepId | null;
  /** Steps the user has opened; only these show what they still need on the stepper (decision 2026-12-16). */
  visitedStepIds: SetupStepId[];
  /** Only the sheets mapped to the chart, bank accounts or parties; null when the draft was too large to keep them. */
  workbook: { fileName: string; source: "AI" | "HEADERS"; sheets: WorkbookSheet[] | null } | null;
  mappings: WorkbookSheetMapping[];
  chartRows: ChartAccountImportRow[];
  chartFailures: ChartAccountImportFailure[];
  chartSuggestions: ChartRowSuggestion[];
  mappingSuggestions: ChartMappingSuggestion[];
  editedRows: number[];
  addedRowNumbers: number[];
  groupOptions: ChartGroupOptions | null;
  uploadedRecords: SetupRecordItem[];
  /** Own chart: the suggested rows as first received, kept so a reload never swaps them for a new AI answer; null until received. */
  suggestedRecords: SetupRecordItem[] | null;
  /** Own chart: AI's Credit and Debit Type accounts as first received, kept like suggestedRecords; null until received. */
  memoSuggestions: SetupMemoSuggestion[] | null;
  /** Edits on top of suggested and default records, by record key. */
  recordOverrides: Record<string, SetupRecordOverride>;
  importedCounts: { banks: number; parties: number };
  /** The edited category tree; null until the user changes the starting tree. */
  categoryTree: SetupItemCategoryNode[] | null;
  /** Top-level category keys whose new accounts the user approved. */
  approvedCategoryKeys: string[];
  /** Unticked top-level categories (kept in the tree, not created). */
  excludedCategoryKeys: string[];
  /** Accounts picked for top-level categories, by category key (decision 2026-12-16). */
  categoryAccounts: Record<string, SetupCategoryAccountPicks>;
  bankRows: SetupBankRow[];
  /** Optional rows the user chose to skip at Finish. */
  skipKeys: string[];
  /** Read only from drafts saved before 2026-12-15: item category edits made on the old flat list, applied once to the tree. */
  legacyCategories?: LegacyCategoryEdits;
};

/**
 * Old flat-list item category edits: renamed or unticked default categories (by their index in the default list) and added names.
 * TODO: remove with `legacyCategories` once no saved setup draft predates 2026-12-15.
 */
export type LegacyCategoryEdits = { renames: Record<number, string>; excluded: number[]; added: string[] };
