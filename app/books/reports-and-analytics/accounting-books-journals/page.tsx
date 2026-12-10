import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { AccountingBooksJournalsReportPage } from "@gr8books/frontend/products/books/ui/reports-and-analytics/accounting-books-journals/AccountingBooksJournalsReportPage";

const PageTitle = "Accounting Books & Journals";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function AccountingBooksJournalsModulePage() {
  return <AccountingBooksJournalsReportPage />;
}
