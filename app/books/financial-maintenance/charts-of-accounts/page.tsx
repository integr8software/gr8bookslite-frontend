import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { ChartsOfAccountsListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/charts-of-accounts/ChartsOfAccountsListPage";

const PageTitle = "Charts Of Accounts";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function ChartsOfAccountsPage() {
  return <ChartsOfAccountsListPage />;
}
