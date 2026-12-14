import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";
import type {
  AccountingSetupDraft,
  AccountingSetupStatus,
  ChartGroupOptions,
  ChartWorkbookPreview,
  ChartAccountImportFailure,
  ChartAccountImportRow,
  CompleteAccountingSetupResult,
  SetupRecommendations,
  SetupRecords,
  StandardRecordGroup,
  StandardRecordGroupItem,
  WorkbookAnalysis,
  WorkbookSheetMapping,
} from "@gr8books/frontend/products/books/types/accounting-setup/AccountingSetupTypes";

const BasePath = "/accounting-setup";

export const AccountingSetupQueryKeys = {
  all: ["accounting-setup"] as const,
  status: (companyId: number | null) => ["accounting-setup", "status", companyId] as const,
  recommendations: (companyId: number | null) => ["accounting-setup", "recommendations", companyId] as const,
  standardRecords: (companyId: number | null) => ["accounting-setup", "standard-records", companyId] as const,
  draft: (companyId: number | null) => ["accounting-setup", "draft", companyId] as const,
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
  return (await ApiClient.post<WorkbookAnalysis>(`${BasePath}/workbook/analyze`, { sheets })).data;
}

export async function previewChartWorkbook(
  rows: Array<{ rowNumber: number; cells: Record<string, string> }>,
  mapping: WorkbookSheetMapping,
  groups: ChartGroupOptions,
) {
  return (await ApiClient.post<ChartWorkbookPreview>(`${BasePath}/chart/preview`, { rows, mapping, groups })).data;
}

export async function analyzeSetupRecords(headers: string[], rows: string[][]) {
  return (await ApiClient.post<SetupRecords>(`${BasePath}/records/analyze`, { headers, rows })).data;
}

export async function fetchAccountingSetupRecommendations() {
  return (await ApiClient.post<SetupRecommendations>(`${BasePath}/recommendations`)).data;
}

/** Start over: deletes the unfinished setup's chart and its Default Accounts so a chart can be chosen again. */
export async function resetAccountingSetup() {
  return (await ApiClient.post<AccountingSetupStatus>(`${BasePath}/reset`)).data;
}

export async function fetchStandardRecordGroups() {
  return (await ApiClient.get<StandardRecordGroupItem[]>(`${BasePath}/standard/records`)).data;
}

/** Finishes setup: creates the own chart's records, or seeds the chosen standard record groups. */
export async function completeAccountingSetup(
  records: SetupRecords,
  standardRecordGroups: StandardRecordGroup[] = [],
  excludedStandardRecords: Array<{ group: StandardRecordGroup; name: string }> = [],
) {
  return (await ApiClient.post<CompleteAccountingSetupResult>(`${BasePath}/complete`, { mappings: [], records, standardRecordGroups, excludedStandardRecords })).data;
}

export async function fetchAccountingSetupDraft() {
  return (await ApiClient.get<{ draft: unknown; savedAt: string | null }>(`${BasePath}/draft`)).data;
}

export async function saveAccountingSetupDraft(draft: AccountingSetupDraft) {
  return (await ApiClient.put<{ savedAt: string }>(`${BasePath}/draft`, { draft })).data;
}
