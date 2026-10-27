import { redirect } from "next/navigation";
import { PayrollCompanyInformationHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";

export default function Page() {
  redirect(PayrollCompanyInformationHref);
}
