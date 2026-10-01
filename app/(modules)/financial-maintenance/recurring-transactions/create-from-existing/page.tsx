import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { RecurringTransactionsFromExistingPage } from "@/app/src/ui/modules/financial-maintenance/recurring-transactions/RecurringTransactionsFromExistingPage";

const PageTitle = "Create Recurring Template from Existing";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function FinancialMaintenanceRecurringTransactionsFromExistingPage() {
  return <RecurringTransactionsFromExistingPage />;
}
