import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { OcrMaintenanceFormPage } from "@gr8books/frontend/products/books/ui/system-administration/ocr-maintenance/OcrMaintenanceFormPage";

export const metadata: Metadata = {
  title: `Add OCR Configuration | ${AppName}`,
  description: `Add a new company OCR document configuration for ${AppName}.`,
};

export default function SystemAdministrationOcrMaintenanceAddPage() {
  return <OcrMaintenanceFormPage mode="add" />;
}
