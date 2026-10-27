import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { RecurringTransactionsCreateFromTransactionPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/recurring-transactions/RecurringTransactionsCreateFromTransactionPage";

const PageTitle = "Create Recurring Template from Transaction";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function FinancialMaintenanceRecurringTransactionsCreateFromTransactionPage() {
  return <RecurringTransactionsCreateFromTransactionPage />;
}
