import { AccountLevels } from "@gr8books/frontend/products/books/constants/financial-setup/chart-of-accounts/ChartOfAccountsConstants";
import type { ChartOfAccountsSettings } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsCodeSettingsTypes";
import type { AccountLevel } from "@gr8books/frontend/products/books/types/financial-setup/chart-of-accounts/ChartOfAccountsTypes";

export const DefaultChartOfAccountsSettings: ChartOfAccountsSettings = {
  codeMode: "STRUCTURED",
  segmentDigits: { MAJOR: 1, SUB1: 2, SUB2: 2, SUB3: 2, SPECIFIC: 3 },
  typePrefixes: { ASSET: [1], LIABILITY: [2], EQUITY: [3], REVENUE: [4], EXPENSE: [5, 6] },
  subGroups: [],
  separator: "",
  allowCodeOverride: false,
  numberingStep: 1,
  reuseGaps: true,
  codePatterns: {},
};

export const SegmentDigitLimits: Record<AccountLevel, { min: number; max: number }> = {
  MAJOR: { min: 1, max: 2 },
  SUB1: { min: 1, max: 4 },
  SUB2: { min: 0, max: 4 },
  SUB3: { min: 0, max: 4 },
  SPECIFIC: { min: 1, max: 5 },
};

export function toChartOfAccountsSettings(value: Partial<ChartOfAccountsSettings> | undefined): ChartOfAccountsSettings {
  const defaults = DefaultChartOfAccountsSettings;
  return {
    ...defaults,
    ...value,
    codeMode: value?.codeMode === "CUSTOM" ? "CUSTOM" : "STRUCTURED",
    segmentDigits: { ...defaults.segmentDigits, ...value?.segmentDigits },
    typePrefixes: { ...defaults.typePrefixes, ...value?.typePrefixes },
    subGroups: value?.subGroups ?? [],
    codePatterns: value?.codePatterns ?? {},
  };
}

export function getCodeLength(settings: Pick<ChartOfAccountsSettings, "segmentDigits">) {
  return AccountLevels.reduce((sum, level) => sum + settings.segmentDigits[level], 0);
}

export function isCodeEditable(settings: Pick<ChartOfAccountsSettings, "codeMode" | "allowCodeOverride">) {
  return settings.codeMode === "CUSTOM" || settings.allowCodeOverride;
}

export function formatAccountCode(code: string, settings: Pick<ChartOfAccountsSettings, "segmentDigits" | "separator"> | undefined) {
  if (!settings?.separator || !/^\d+$/.test(code) || code.length !== getCodeLength(settings)) {
    return code;
  }

  let offset = 0;
  const parts: string[] = [];
  for (const level of AccountLevels) {
    const width = settings.segmentDigits[level];
    if (width > 0) parts.push(code.slice(offset, offset + width));
    offset += width;
  }
  return parts.join(settings.separator);
}

export function getSampleAccountCode(settings: ChartOfAccountsSettings) {
  const sample = AccountLevels.map((level) => (settings.segmentDigits[level] > 0 ? "1".padStart(settings.segmentDigits[level], "0") : "")).join("");
  return formatAccountCode(sample, { ...settings, separator: settings.separator || "-" });
}
