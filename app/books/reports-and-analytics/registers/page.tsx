import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { RegistersReportPage } from "@gr8books/frontend/products/books/ui/reports-and-analytics/registers/RegistersReportPage";

const PageTitle = "Registers";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function RegistersModulePage() {
  return <RegistersReportPage />;
}
