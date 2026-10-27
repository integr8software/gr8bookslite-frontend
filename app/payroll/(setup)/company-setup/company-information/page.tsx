import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CompanyInformationPage } from "@gr8books/frontend/products/payroll/ui/company-setup/company-information/CompanyInformationPage";

const PageTitle = "Company Information";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function Page() {
  return <CompanyInformationPage />;
}
