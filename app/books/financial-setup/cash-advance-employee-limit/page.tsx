import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CashAdvanceEmployeeLimitListPage } from "@gr8books/frontend/products/books/ui/financial-setup/cash-advance-employee-limit/CashAdvanceEmployeeLimitListPage";

export const metadata: Metadata = {
  title: `Employee Cash Advance Limits | ${AppName}`,
  description: `Employee Cash Advance Limit maintenance for ${AppName}.`,
};

export default function Page() {
  return <CashAdvanceEmployeeLimitListPage />;
}
