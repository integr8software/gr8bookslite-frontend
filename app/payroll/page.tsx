import { redirect } from "next/navigation";
import { PayrollDashboardHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";

export default function Page() {
  redirect(PayrollDashboardHref);
}
