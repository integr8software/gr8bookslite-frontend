import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { OcrMaintenanceListPage } from "@gr8books/books/ui/system-administration/ocr-maintenance/OcrMaintenanceListPage";

export const metadata: Metadata = {
  title: `OCR Maintenance | ${AppName}`,
  description: `Configure company-wide OCR extraction, confidence thresholds, and document review rules for ${AppName}.`,
};

export default function SystemAdministrationOcrMaintenancePage() {
  return <OcrMaintenanceListPage />;
}
