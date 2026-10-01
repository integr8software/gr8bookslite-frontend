import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { RecurringTransactionsActionPage } from "@/app/src/ui/modules/financial-maintenance/recurring-transactions/RecurringTransactionsActionPage";

const PageTitle = "View Recurring Transaction";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function FinancialMaintenanceRecurringTransactionsViewPage() {
  return <RecurringTransactionsActionPage />;
}
