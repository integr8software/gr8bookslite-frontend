import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { RegistersReportPage } from "@/app/src/ui/modules/reports/registers/RegistersReportPage";

const PageTitle = "Registers";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function RegistersModulePage() {
  return <RegistersReportPage />;
}
