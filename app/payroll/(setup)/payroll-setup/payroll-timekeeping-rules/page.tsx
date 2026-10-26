import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PayrollTimekeepingRulesPage } from "@gr8books/payroll/ui/payroll-setup/payroll-timekeeping-rules/PayrollTimekeepingRulesPage";

const PageTitle = "Payroll & Timekeeping Rules";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PayrollTimekeepingRulesPageRoute() {
  return <PayrollTimekeepingRulesPage />;
}
