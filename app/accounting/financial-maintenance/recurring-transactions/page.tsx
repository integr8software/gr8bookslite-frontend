import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { RecurringTransactionsListPage } from "@/app/src/products/accounting/ui/financial-maintenance/recurring-transactions/RecurringTransactionsListPage";

const PageTitle = "Recurring Transactions";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function FinancialMaintenanceRecurringTransactionsPage() {
  return <RecurringTransactionsListPage />;
}
