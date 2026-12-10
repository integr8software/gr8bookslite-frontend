import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CashAdvanceQuickEntryPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/quick-entry/CashAdvanceQuickEntryPage";

export const metadata: Metadata = { title: `Cash Advance Quick Entry | ${AppName}`, description: "Create one draft Cash Advance per employee." };

export default function Page() {
  return <CashAdvanceQuickEntryPage />;
}
