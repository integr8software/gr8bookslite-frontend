import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { RecurringTransactionsActionPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsActionPage";

const PageTitle = "View Recurring Transaction";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function FinancialMaintenanceRecurringTransactionsViewPage() {
  return <RecurringTransactionsActionPage />;
}
