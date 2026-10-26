import { redirect } from "next/navigation";
import { PayrollCompanyInformationHref } from "@gr8books/payroll/constants/PayrollRoutes";

export default function Page() {
  redirect(PayrollCompanyInformationHref);
}
