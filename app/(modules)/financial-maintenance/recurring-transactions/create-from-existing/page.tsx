import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { RecurringTransactionsCreateFromTransactionPage } from "@/app/src/ui/modules/financial-maintenance/recurring-transactions/RecurringTransactionsCreateFromTransactionPage";

const PageTitle = "Create Recurring Template from Transaction";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function FinancialMaintenanceRecurringTransactionsCreateFromTransactionPage() {
  return <RecurringTransactionsCreateFromTransactionPage />;
}
