import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { RecurringTransactionsActionPage } from "@/app/src/products/accounting/ui/financial-maintenance/recurring-transactions/RecurringTransactionsActionPage";

const PageTitle = "Edit Recurring Transaction";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function FinancialMaintenanceRecurringTransactionsEditPage() {
  return <RecurringTransactionsActionPage />;
}
