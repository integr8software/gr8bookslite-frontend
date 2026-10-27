import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { Employee201FilePage } from "@gr8books/frontend/products/payroll/ui/employee-management/employee-records/Employee201FilePage";

const PageTitle = "Employee 201 File";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function Page() {
  return <Employee201FilePage />;
}
