import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { AccountDefaultsPage } from "@gr8books/frontend/products/books/ui/financial-setup/account-defaults/AccountDefaultsPage";

const PageTitle = "Default Accounts";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function DefaultAccountsRoutePage() {
  return <AccountDefaultsPage />;
}
