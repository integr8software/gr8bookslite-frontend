import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BankAccountsListPage } from "@gr8books/frontend/products/books/ui/financial-setup/bank-accounts/BankAccountsListPage";

const PageTitle = "Bank Accounts";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function MaintenanceBankAccountsPage() {
  return <BankAccountsListPage />;
}
