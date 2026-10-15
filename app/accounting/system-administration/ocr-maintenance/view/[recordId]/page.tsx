import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { OcrMaintenanceFormPage } from "@/app/src/products/accounting/ui/system-administration/ocr-maintenance/OcrMaintenanceFormPage";

export const metadata: Metadata = {
  title: `View OCR Configuration | ${AppName}`,
  description: `View company OCR document configuration for ${AppName}.`,
};

export default function SystemAdministrationOcrMaintenanceViewPage() {
  return <OcrMaintenanceFormPage mode="view" />;
}
