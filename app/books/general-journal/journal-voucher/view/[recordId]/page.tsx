import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { JournalVoucherActionPage } from "@gr8books/books/ui/general-journal/journal-voucher/action/JournalVoucherActionPage";

const PageTitle = "View Journal Voucher";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function GeneralJournalJournalVoucherViewPage() {
  return <JournalVoucherActionPage />;
}


