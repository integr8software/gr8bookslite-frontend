import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { OcrMaintenanceFormPage } from "@/app/src/products/accounting/ui/system-administration/ocr-maintenance/OcrMaintenanceFormPage";

export const metadata: Metadata = {
  title: `Add OCR Configuration | ${AppName}`,
  description: `Add a new company OCR document configuration for ${AppName}.`,
};

export default function SystemAdministrationOcrMaintenanceAddPage() {
  return <OcrMaintenanceFormPage mode="add" />;
}
