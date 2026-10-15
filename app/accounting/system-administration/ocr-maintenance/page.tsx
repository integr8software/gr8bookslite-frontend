import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { OcrMaintenanceListPage } from "@/app/src/products/accounting/ui/system-administration/ocr-maintenance/OcrMaintenanceListPage";

export const metadata: Metadata = {
  title: `OCR Maintenance | ${AppName}`,
  description: `Configure company-wide OCR extraction, confidence thresholds, and document review rules for ${AppName}.`,
};

export default function SystemAdministrationOcrMaintenancePage() {
  return <OcrMaintenanceListPage />;
}
