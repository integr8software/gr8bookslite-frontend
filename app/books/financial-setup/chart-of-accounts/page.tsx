import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ChartOfAccountsListPage } from "@gr8books/frontend/products/books/ui/financial-setup/chart-of-accounts/ChartOfAccountsListPage";

const PageTitle = "Charts Of Accounts";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ChartOfAccountsPage() {
  return <ChartOfAccountsListPage />;
}
