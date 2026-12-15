import { Suspense } from "react";
import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CashAdvanceSettingsPage } from "@gr8books/frontend/products/books/ui/cash-disbursements/cash-advance/settings/CashAdvanceSettingsPage";

const PageTitle = "Cash Advance Settings";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashDisbursementCashAdvanceSettingsPage() {
  // The page reads the requested branch from the URL.
  return (
    <Suspense fallback={<div className="p-6">Loading Cash Advance settings...</div>}>
      <CashAdvanceSettingsPage />
    </Suspense>
  );
}
