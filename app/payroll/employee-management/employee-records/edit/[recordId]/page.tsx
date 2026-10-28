import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { Employee201MaintenancePage } from "@gr8books/frontend/products/payroll/ui/employee-management/employee-records/Employee201MaintenancePage";

export const metadata: Metadata = { title: `Edit Employee | ${AppName}` };

export default async function Page({ params }: { params: Promise<{ recordId: string }> }) {
  const { recordId } = await params;
  return <Employee201MaintenancePage id={recordId} />;
}
