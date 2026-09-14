import type {
  OcrFieldRule,
  OcrMaintenanceFormValues,
  OcrMaintenanceStatistics,
  OcrModuleConfigRecord,
} from "@/app/src/types/modules/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { SupportedOcrModules } from "@/app/src/constants/modules/system-administration/ocr-maintenance/OcrMaintenanceConstants";
import { getInitialSeedOcrConfigs } from "@/app/src/data/modules/system-administration/ocr-maintenance/OcrMaintenanceMockData";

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

export function calculateOcrStatistics(
  records: OcrModuleConfigRecord[],
): OcrMaintenanceStatistics {
  return {
    totalConfigurations: records.length,
    ocrEnabledCount: records.filter((r) => r.ocrEnabled).length,
    reviewRequiredCount: records.filter(
      (r) => r.ocrEnabled && r.reviewPolicy === "Always Require Review",
    ).length,
    activeConfigurationsCount: records.filter((r) => r.status === "Active").length,
  };
}

const OcrStoragePrefix = "gr8books_neo_ocr_config_company_";

export function loadOcrRecordsFromStorage(companyId: number): OcrModuleConfigRecord[] {
  if (typeof window === "undefined") {
    return getInitialSeedOcrConfigs(companyId);
  }

  try {
    const raw = localStorage.getItem(`${OcrStoragePrefix}${companyId}`);
    if (!raw) {
      const seeded = getInitialSeedOcrConfigs(companyId);
      localStorage.setItem(`${OcrStoragePrefix}${companyId}`, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return getInitialSeedOcrConfigs(companyId);
  } catch {
    return getInitialSeedOcrConfigs(companyId);
  }
}

export function saveOcrRecordsToStorage(
  companyId: number,
  records: OcrModuleConfigRecord[],
): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${OcrStoragePrefix}${companyId}`, JSON.stringify(records));
  } catch (error) {
    console.error("Failed to save OCR configuration to localStorage:", error);
  }
}
