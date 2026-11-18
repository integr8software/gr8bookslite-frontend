import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CashAdvanceTypeListPage } from "@gr8books/frontend/products/books/ui/financial-maintenance/cash-advance-type/CashAdvanceTypeListPage";

export const metadata: Metadata = {
  title: `Cash Advance Type Maintenance | ${AppName}`,
  description: `Cash Advance Type Maintenance for ${AppName}.`,
};

export default function Page() {
  return <CashAdvanceTypeListPage />;
}
