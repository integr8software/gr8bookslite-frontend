import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { ChartsOfAccountsListPage } from "@/app/src/products/accounting/ui/financial-maintenance/charts-of-accounts/ChartsOfAccountsListPage";

const PageTitle = "Charts Of Accounts";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ChartsOfAccountsPage() {
  return <ChartsOfAccountsListPage />;
}
