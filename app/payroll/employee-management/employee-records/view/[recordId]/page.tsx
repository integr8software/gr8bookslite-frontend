import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { Employee201FilePage } from "@gr8books/frontend/products/payroll/ui/employee-management/employee-records/Employee201FilePage";

export const metadata: Metadata = { title: `Employee 201 File | ${AppName}` };

export default async function Page({ params }: { params: Promise<{ recordId: string }> }) {
  const { recordId } = await params;
  return <Employee201FilePage id={recordId} />;
}
