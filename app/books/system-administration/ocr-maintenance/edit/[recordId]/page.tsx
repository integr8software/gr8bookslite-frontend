import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { OcrMaintenanceFormPage } from "@gr8books/frontend/products/books/ui/system-administration/ocr-maintenance/OcrMaintenanceFormPage";

export const metadata: Metadata = {
  title: `Edit OCR Configuration | ${AppName}`,
  description: `Edit company OCR document configuration for ${AppName}.`,
};

export default function SystemAdministrationOcrMaintenanceEditPage() {
  return <OcrMaintenanceFormPage mode="edit" />;
}
