import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { AccountingBooksJournalsReportPage } from "@/app/src/ui/modules/reports/accounting-books-journals/AccountingBooksJournalsReportPage";

const PageTitle = "Accounting Books & Journals";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function AccountingBooksJournalsModulePage() {
  return <AccountingBooksJournalsReportPage />;
}
