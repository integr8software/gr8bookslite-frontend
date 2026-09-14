import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { OcrMaintenanceListPage } from "@/app/src/ui/modules/system-administration/ocr-maintenance/OcrMaintenanceListPage";

export const metadata: Metadata = {
  title: `OCR Maintenance | ${AppName}`,
  description: `Configure company-wide OCR extraction, confidence thresholds, and document review rules for ${AppName}.`,
};

export default function SystemAdministrationOcrMaintenancePage() {
  return <OcrMaintenanceListPage />;
}
