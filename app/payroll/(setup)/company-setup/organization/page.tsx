import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { OrganizationSetupPage } from "@gr8books/frontend/products/payroll/ui/company-setup/organization/OrganizationSetupPage";

const PageTitle = "Organization Setup";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function OrganizationSetupPageRoute() {
  return <OrganizationSetupPage />;
}
