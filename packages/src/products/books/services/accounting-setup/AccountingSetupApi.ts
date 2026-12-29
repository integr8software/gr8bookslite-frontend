import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type { ChartCodePatterns } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsCodeSettingsTypes";
import type {
  PartyAddressParts,
  AccountingSetupDraft,
  AccountingSetupStatus,
  ChartGroupOptions,
  ChartWorkbookPreview,
  ChartAccountImportFailure,
  ChartAccountImportRow,
  CompleteAccountingSetupResult,
  ItemCategoryAccountsPreview,
  ItemCategorySuggestions,
  SetupRecommendations,
  NewAccountSuggestion,
  SetupRecordKind,
  SetupRecords,
  SetupCompleteRecords,
  SetupRowResult,
  StandardRecordGroupItem,
  WorkbookAnalysis,
  WorkbookSheetMapping,
} from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

const BasePath = "/accounting-setup";
const AiRequestConfig = { timeout: 100_000 };

export const AccountingSetupQueryKeys = {
  all: ["accounting-setup"] as const,
  status: (companyId: number | null) => ["accounting-setup", "status", companyId] as const,
  recommendations: (companyId: number | null) => ["accounting-setup", "recommendations", companyId] as const,
  standardRecords: (companyId: number | null) => ["accounting-setup", "standard-records", companyId] as const,
  draft: (companyId: number | null) => ["accounting-setup", "draft", companyId] as const,
  postingAccounts: (companyId: number | null) => ["accounting-setup", "posting-accounts", companyId] as const,
  itemCategorySuggestions: (companyId: number | null) => ["accounting-setup", "item-category-suggestions", companyId] as const,
  itemCategoryAccounts: (companyId: number | null, names: string[]) => ["accounting-setup", "item-category-accounts", companyId, names] as const,
};

export async function fetchAccountingSetupStatus() {
  return (await ApiClient.get<AccountingSetupStatus>(`${BasePath}/status`)).data;
}

export async function applyStandardChartOfAccounts() {
  return (await ApiClient.post<AccountingSetupStatus>(`${BasePath}/standard`)).data;
}

export async function importChartOfAccounts(rows: ChartAccountImportRow[]) {
  return (await ApiClient.post<{ importedCount: number; failures: ChartAccountImportFailure[] }>(`${BasePath}/import`, { rows })).data;
}

export async function analyzeSetupWorkbook(sheets: Array<{ name: string; headers: string[]; sampleRows: string[][]; distinctValues: Record<string, string[]> }>) {
  return (await ApiClient.post<WorkbookAnalysis>(`${BasePath}/workbook/analyze`, { sheets }, AiRequestConfig)).data;
}

export async function previewChartWorkbook(
  rows: Array<{ rowNumber: number; cells: Record<string, string> }>,
  mapping: WorkbookSheetMapping,
  groups: ChartGroupOptions,
) {
  return (await ApiClient.post<ChartWorkbookPreview>(`${BasePath}/chart/preview`, { rows, mapping, groups }, AiRequestConfig)).data;
}

export async function suggestChartCodePatterns(rows: Array<{ accountCode: string; accountLevel: string }>) {
  return (await ApiClient.post<{ patterns: ChartCodePatterns; source: "AI" | "SHAPES" }>(`${BasePath}/chart/code-patterns`, { rows }, AiRequestConfig)).data;
}

export async function resolvePartyAddresses(addresses: string[]) {
  return (await ApiClient.post<{ addresses: Array<PartyAddressParts | null> }>(`${BasePath}/parties/addresses`, { addresses })).data.addresses;
}

export async function analyzeSetupRecords(headers: string[], rows: string[][], kind: SetupRecordKind) {
  return (await ApiClient.post<SetupRecords>(`${BasePath}/records/analyze`, { headers, rows, kind }, AiRequestConfig)).data;
}

export async function suggestItemCategories(headers?: string[], rows?: string[][]) {
  return (await ApiClient.post<ItemCategorySuggestions>(`${BasePath}/item-categories/suggest`, { headers, rows }, AiRequestConfig)).data;
}

export async function previewItemCategoryAccounts(names: string[]) {
  return (await ApiClient.post<ItemCategoryAccountsPreview[]>(`${BasePath}/item-categories/accounts`, { names })).data;
}

export async function fetchNewAccountSuggestions(roles: string[], usedAccountIds: string[] = []) {
  return (await ApiClient.post<NewAccountSuggestion[]>(`${BasePath}/default-accounts/new-account-suggestions`, { roles, usedAccountIds }, AiRequestConfig)).data;
}

export async function fetchAccountingSetupRecommendations() {
  return (await ApiClient.post<SetupRecommendations>(`${BasePath}/recommendations`, undefined, AiRequestConfig)).data;
}

export async function resetAccountingSetup() {
  return (await ApiClient.post<AccountingSetupStatus>(`${BasePath}/reset`)).data;
}

export async function fetchStandardRecordGroups() {
  return (await ApiClient.get<StandardRecordGroupItem[]>(`${BasePath}/standard/records`)).data;
}

export async function completeAccountingSetup(records: SetupCompleteRecords, skipKeys: string[]) {
  return (await ApiClient.post<CompleteAccountingSetupResult>(`${BasePath}/complete`, { mappings: [], records, skipKeys })).data;
}

export async function fetchAccountingSetupDraft() {
  return (await ApiClient.get<{ draft: unknown; savedAt: string | null; results?: Record<string, SetupRowResult> }>(`${BasePath}/draft`)).data;
}

export async function saveAccountingSetupDraft(draft: AccountingSetupDraft) {
  return (await ApiClient.put<{ savedAt: string }>(`${BasePath}/draft`, { draft })).data;
}
