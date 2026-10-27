import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { JournalVoucherOverviewPage } from "@gr8books/frontend/products/books/ui/general-journal/journal-voucher/overview/JournalVoucherOverviewPage";

const PageTitle = "Journal Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function GeneralJournalJournalVoucherPage() {
  return <JournalVoucherOverviewPage />;
}


