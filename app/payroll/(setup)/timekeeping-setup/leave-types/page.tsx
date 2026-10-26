import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { LeaveTypesPage } from "@gr8books/payroll/ui/timekeeping-setup/leave-types/LeaveTypesPage";

const PageTitle = "Leave Types";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function LeaveTypesPageRoute() {
  return <LeaveTypesPage />;
}
