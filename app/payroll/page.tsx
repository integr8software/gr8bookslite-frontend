import { redirect } from "next/navigation";
import { PayrollDashboardHref } from "@gr8books/payroll/constants/PayrollRoutes";

export default function Page() {
  redirect(PayrollDashboardHref);
}
