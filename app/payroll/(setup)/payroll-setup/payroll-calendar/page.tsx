import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { PayrollCalendarPage } from "@gr8books/payroll/ui/payroll-setup/payroll-calendar/PayrollCalendarPage";

const PageTitle = "Payroll Calendar";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function PayrollCalendarPageRoute() {
  return <PayrollCalendarPage />;
}
