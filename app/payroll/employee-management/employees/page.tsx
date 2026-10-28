import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { Employee201ListPage } from "@gr8books/frontend/products/payroll/ui/employee-management/employee-records/Employee201ListPage";

export const metadata: Metadata = { title: `Employee List | ${AppName}` };

export default function Page() {
  return <Employee201ListPage />;
}
