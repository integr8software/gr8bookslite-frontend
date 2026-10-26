import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { StatutoryReferencesPage } from "@gr8books/payroll/ui/payroll-setup/statutory-references/StatutoryReferencesPage";

const PageTitle = "Statutory References";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function StatutoryReferencesPageRoute() {
  return <StatutoryReferencesPage />;
}
