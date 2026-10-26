import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PayrollDashboardPage } from "@gr8books/payroll/ui/dashboard/PayrollDashboardPage";

const PageTitle = "Payroll Dashboard";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function Page() {
  return <PayrollDashboardPage />;
}
