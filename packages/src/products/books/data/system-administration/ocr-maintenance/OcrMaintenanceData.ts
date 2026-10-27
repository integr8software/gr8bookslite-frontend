import type {
  OcrFieldRule,
  OcrMaintenanceFormValues,
  OcrMaintenanceStatistics,
  OcrModuleConfigRecord,
} from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { SupportedOcrModules } from "@gr8books/frontend/products/books/constants/system-administration/ocr-maintenance/OcrMaintenanceConstants";

export const DefaultOcrFormValues: OcrMaintenanceFormValues = {
  moduleCode: SupportedOcrModules[0].moduleCode,
  moduleName: SupportedOcrModules[0].moduleName,
  documentType: SupportedOcrModules[0].defaultDocumentType,
  category: SupportedOcrModules[0].category,
  ocrEnabled: true,
  reviewPolicy: "Always Require Review",
  defaultConfidenceThreshold: 85,
  extractLineItems: true,
  status: "Active",
  fieldRules: SupportedOcrModules[0].defaultFieldRules.map((f) => ({ ...f })),
};

export function createFormValuesFromRecord(
  record: OcrModuleConfigRecord,
): OcrMaintenanceFormValues {
  return {
    moduleCode: record.moduleCode,
    moduleName: record.moduleName,
    documentType: record.documentType,
    category: record.category,
    ocrEnabled: record.ocrEnabled,
    reviewPolicy: record.reviewPolicy,
    defaultConfidenceThreshold: record.defaultConfidenceThreshold,
    extractLineItems: record.extractLineItems,
    status: record.status,
    fieldRules: record.fieldRules.map((f) => ({ ...f })),
  };
}

export function getDefaultFieldRulesForModule(moduleCode: string): OcrFieldRule[] {
  const mod = SupportedOcrModules.find((m) => m.moduleCode === moduleCode);
  if (!mod) return [];
  return mod.defaultFieldRules.map((f) => ({ ...f }));
}

export type FieldConfidenceStats = {
  average: number;
  min: number;
  max: number;
  hasVariation: boolean;
};

export function calculateFieldConfidenceStats(
  fieldRules: OcrFieldRule[],
  defaultFallback = 85,
): FieldConfidenceStats {
  const activeRules = fieldRules.filter((r) => r.extractionEnabled);
  const rulesToUse = activeRules.length > 0 ? activeRules : fieldRules;
  if (rulesToUse.length === 0) {
    return {
      average: defaultFallback,
      min: defaultFallback,
      max: defaultFallback,
      hasVariation: false,
    };
  }

  const thresholds = rulesToUse.map((r) => r.confidenceThreshold);
  const min = Math.min(...thresholds);
  const max = Math.max(...thresholds);
  const sum = thresholds.reduce((acc, val) => acc + val, 0);
  const average = Math.round(sum / thresholds.length);

  return {
    average,
    min,
    max,
    hasVariation: min !== max,
  };
}

export function calculateOcrStatistics(
  records: OcrModuleConfigRecord[],
): OcrMaintenanceStatistics {
  const activeCount = records.filter((r) => r.status === "Active").length;
  return {
    totalConfigurations: records.length,
    activeConfigurationsCount: activeCount,
    reviewRequiredCount: records.filter(
      (r) => r.status === "Active" && r.reviewPolicy === "Always Require Review",
    ).length,
    inactiveConfigurationsCount: records.length - activeCount,
    ocrEnabledCount: activeCount,
  };
}

export function getOcrMaintenanceTableMinWidthClassName(visibleColumnCount: number) {
  if (visibleColumnCount >= 8) return "min-w-[95rem]";
  if (visibleColumnCount === 7) return "min-w-[82rem]";
  if (visibleColumnCount === 6) return "min-w-[70rem]";
  if (visibleColumnCount === 5) return "min-w-[58rem]";
  if (visibleColumnCount === 4) return "min-w-[46rem]";
  return "min-w-full";
}
