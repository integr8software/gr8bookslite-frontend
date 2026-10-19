import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { RegistersReportPage } from "@/app/src/products/books/ui/reports/registers/RegistersReportPage";

const PageTitle = "Registers";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function RegistersModulePage() {
  return <RegistersReportPage />;
}
