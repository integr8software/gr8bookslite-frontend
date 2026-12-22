import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { AccountingSetupPage } from "@gr8books/frontend/products/books/ui/accounting-setup/AccountingSetupPage";

const PageTitle = "Accounting Setup";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function AccountingSetupRoutePage() {
  return <AccountingSetupPage />;
}
