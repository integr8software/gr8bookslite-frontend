import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { Employee201MaintenancePage } from "@gr8books/frontend/products/payroll/ui/employee-management/employee-records/Employee201MaintenancePage";

export const metadata: Metadata = { title: `Add Employee | ${AppName}` };

export default function Page() {
  return <Employee201MaintenancePage />;
}
