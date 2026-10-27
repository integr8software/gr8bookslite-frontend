import { redirect } from "next/navigation";
import { getPayrollSetupTab, getPayrollSetupTabHref } from "@gr8books/frontend/products/payroll/constants/PayrollRoutes";

export default async function LegacyPayrollSetupPage({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  const query = await searchParams;
  const legacyTab = Array.isArray(query.tab) ? query.tab[0] : query.tab;
  redirect(getPayrollSetupTabHref(getPayrollSetupTab(legacyTab ?? null)));
}
