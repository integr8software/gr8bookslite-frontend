import type { OcrModuleConfigRecord } from "@gr8books/frontend/products/books/types/system-administration/ocr-maintenance/OcrMaintenanceTypes";
import { SupportedOcrModules } from "@gr8books/frontend/products/books/constants/system-administration/ocr-maintenance/OcrMaintenanceConstants";

function getModuleOption(code: string) {
  const found = SupportedOcrModules.find((m) => m.moduleCode === code);
  if (!found) throw new Error(`Module ${code} not supported`);
  return found;
}

export const SeedOcrConfigsCompany1: OcrModuleConfigRecord[] = [
  {
    id: "ocr-cfg-apv",
    companyId: 1,
    moduleCode: "APV",
    moduleName: "Accounts Payable Voucher",
    documentType: "Supplier Invoice / Billing Statement",
    category: "Accounts Payable",
    ocrEnabled: true,
    reviewPolicy: "Always Require Review",
    defaultConfidenceThreshold: 85,
    extractLineItems: true,
    status: "Active",
    fieldRules: getModuleOption("APV").defaultFieldRules.map((f) => ({ ...f })),
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-09-05T14:22:10.000Z",
    updatedBy: "System Administrator",
  },
  {
    id: "ocr-cfg-gr",
    companyId: 1,
    moduleCode: "GR",
    moduleName: "Goods Receipt",
    documentType: "Delivery Receipt / Packing Slip",
    category: "Inventory",
    ocrEnabled: true,
    reviewPolicy: "Always Require Review",
    defaultConfidenceThreshold: 80,
    extractLineItems: true,
    status: "Active",
    fieldRules: getModuleOption("GR").defaultFieldRules.map((f) => ({ ...f })),
    createdAt: "2026-08-02T09:30:00.000Z",
    updatedAt: "2026-09-08T11:15:45.000Z",
    updatedBy: "Warehouse Admin",
  },
  {
    id: "ocr-cfg-pcv",
    companyId: 1,
    moduleCode: "PCV",
    moduleName: "Petty Cash Voucher",
    documentType: "Receipt / Cash Register Slip",
    category: "Cash Management",
    ocrEnabled: true,
    reviewPolicy: "Review Low-Confidence Fields",
    defaultConfidenceThreshold: 80,
    extractLineItems: false,
    status: "Active",
    fieldRules: getModuleOption("PCV").defaultFieldRules.map((f) => ({ ...f })),
    createdAt: "2026-08-10T10:00:00.000Z",
    updatedAt: "2026-09-02T16:40:00.000Z",
    updatedBy: "Finance Lead",
  },
  {
    id: "ocr-cfg-rfp",
    companyId: 1,
    moduleCode: "RFP",
    moduleName: "Request for Payment",
    documentType: "Billing Statement / Supplier Invoice",
    category: "Cash Management",
    ocrEnabled: true,
    reviewPolicy: "Standard Review",
    defaultConfidenceThreshold: 85,
    extractLineItems: false,
    status: "Active",
    fieldRules: getModuleOption("RFP").defaultFieldRules.map((f) => ({ ...f })),
    createdAt: "2026-08-15T13:45:00.000Z",
    updatedAt: "2026-09-10T09:05:30.000Z",
    updatedBy: "Finance Lead",
  },
  {
    id: "ocr-cfg-si",
    companyId: 1,
    moduleCode: "SI",
    moduleName: "Sales Invoice",
    documentType: "Signed Customer Invoice / Order",
    category: "Sales",
    ocrEnabled: false,
    reviewPolicy: "Standard Review",
    defaultConfidenceThreshold: 80,
    extractLineItems: true,
    status: "Inactive",
    fieldRules: getModuleOption("SI").defaultFieldRules.map((f) => ({ ...f })),
    createdAt: "2026-08-20T11:20:00.000Z",
    updatedAt: "2026-08-20T11:20:00.000Z",
    updatedBy: "System Administrator",
  },
];

export const SeedOcrConfigsCompany2: OcrModuleConfigRecord[] = [
  {
    id: "ocr-cfg-co2-apv",
    companyId: 2,
    moduleCode: "APV",
    moduleName: "Accounts Payable Voucher",
    documentType: "Supplier Invoice / Billing Statement",
    category: "Accounts Payable",
    ocrEnabled: true,
    reviewPolicy: "Always Require Review",
    defaultConfidenceThreshold: 90,
    extractLineItems: true,
    status: "Active",
    fieldRules: getModuleOption("APV").defaultFieldRules.map((f) => ({ ...f })),
    createdAt: "2026-09-01T08:00:00.000Z",
    updatedAt: "2026-09-01T08:00:00.000Z",
    updatedBy: "Admin Company 2",
  },
];

export function getInitialSeedOcrConfigs(companyId: number): OcrModuleConfigRecord[] {
  if (companyId === 2) {
    return SeedOcrConfigsCompany2.map((rec) => ({
      ...rec,
      fieldRules: rec.fieldRules.map((f) => ({ ...f })),
    }));
  }
  return SeedOcrConfigsCompany1.map((rec) => ({
    ...rec,
    companyId,
    fieldRules: rec.fieldRules.map((f) => ({ ...f })),
  }));
}
