import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { HolidaysPage } from "@gr8books/frontend/products/payroll/ui/timekeeping-setup/holidays/HolidaysPage";

const PageTitle = "Holidays";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function HolidaysPageRoute() {
  return <HolidaysPage />;
}
