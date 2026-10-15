import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { AccountingBooksJournalsReportPage } from "@/app/src/products/accounting/ui/reports/accounting-books-journals/AccountingBooksJournalsReportPage";

const PageTitle = "Accounting Books & Journals";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function AccountingBooksJournalsModulePage() {
  return <AccountingBooksJournalsReportPage />;
}
