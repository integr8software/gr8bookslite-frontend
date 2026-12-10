import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { RecurringTransactionsListPage } from "@gr8books/frontend/products/books/ui/financial-setup/recurring-transactions/RecurringTransactionsListPage";

const PageTitle = "Recurring Transactions";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function FinancialSetupRecurringTransactionsPage() {
  return <RecurringTransactionsListPage />;
}
