import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CashAdvanceTypeListPage } from "@gr8books/frontend/products/books/ui/financial-setup/cash-advance-types/CashAdvanceTypeListPage";

export const metadata: Metadata = {
  title: `Cash Advance Types | ${AppName}`,
  description: `Cash Advance Types for ${AppName}.`,
};

export default function Page() {
  return <CashAdvanceTypeListPage />;
}
