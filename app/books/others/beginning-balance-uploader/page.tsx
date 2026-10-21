import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { BeginningBalanceUploaderOverviewPage } from "@gr8books/books/ui/others/beginning-balance-uploader/overview/BeginningBalanceUploaderOverviewPage";

export const metadata: Metadata = {
  title: `Beginning Balance Uploader | ${AppName}`,
};

export default function Page() {
  return <BeginningBalanceUploaderOverviewPage />;
}
