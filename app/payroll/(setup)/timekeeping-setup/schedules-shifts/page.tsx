import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { SchedulesShiftsPage } from "@gr8books/frontend/products/payroll/ui/timekeeping-setup/schedules-shifts/SchedulesShiftsPage";

const PageTitle = "Schedules & Shifts";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function SchedulesShiftsPageRoute() {
  return <SchedulesShiftsPage />;
}
