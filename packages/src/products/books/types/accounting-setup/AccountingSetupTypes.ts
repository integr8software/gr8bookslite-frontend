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

/** A default record group the standard chart can seed, with the names it creates. */
export type StandardRecordGroupItem = { group: StandardRecordGroup; names: string[] };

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
  isPostingAccount?: string;
  contraAccount?: string;
  showTotal?: string;
  /** ACTIVE or INACTIVE. Blank: ACTIVE. */
  status?: string;
};

export type ChartAccountImportFailure = { row: number; message: string };

export type SetupRecords = {
  disbursementTypes: Array<{ name: string; expenseCoaId: string }>;
  collectionTypes: Array<{ name: string; revenueCoaId: string }>;
  services: Array<{ name: string; revenueCoaId: string }>;
};

export type SetupRecommendations = {
  source: "AI" | "GROUPS";
  mappings: AccountDefaultMapping[];
  records: SetupRecords;
};

export type CompleteAccountingSetupResult = {
  message: string;
  createdCount: number;
  recordFailures: Array<{ name: string; message: string }>;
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

export type ChartWorkbookPreview = { rows: ChartAccountImportRow[]; addedRowNumbers: number[]; failures: ChartAccountImportFailure[] };

/** How Sub Account 1 groups added under a Major are named and coded. `{title}` is the major's title. */
export type ChartGroupOptions = { titleTemplate: string; codeMode: "NEXT_FREE" | "SUFFIX"; codeSuffix: string };

export type SetupRecordKind = keyof SetupRecords;

/** A record the wizard may create: an AI suggestion or a row from the user's own list. */
export type SetupRecordItem = { key: string; kind: SetupRecordKind; name: string; accountId: string; selected: boolean; fromFile: boolean };

/** The wizard's unsaved work, kept on the server until setup is finished (decision 2026-12-14). */
export type AccountingSetupDraft = {
  path: AccountingSetupPath | null;
  step: number | null;
  /** Only the sheets mapped to the chart, bank accounts or parties; null when the draft was too large to keep them. */
  workbook: { fileName: string; source: "AI" | "HEADERS"; sheets: WorkbookSheet[] | null } | null;
  mappings: WorkbookSheetMapping[];
  chartRows: ChartAccountImportRow[];
  chartFailures: ChartAccountImportFailure[];
  editedRows: number[];
  addedRowNumbers: number[];
  groupOptions: ChartGroupOptions | null;
  uploadedRecords: SetupRecordItem[];
  recordOverrides: Record<string, Partial<Pick<SetupRecordItem, "name" | "accountId" | "selected">>>;
  importedCounts: { banks: number; parties: number };
  excludedGroups: StandardRecordGroup[];
  /** Standard chart: default record names unticked inside a group. */
  excludedRecords: Partial<Record<StandardRecordGroup, string[]>>;
};
