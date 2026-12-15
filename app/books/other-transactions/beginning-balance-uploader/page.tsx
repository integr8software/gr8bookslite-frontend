import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BeginningBalanceUploaderOverviewPage } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/overview/BeginningBalanceUploaderOverviewPage";

export const metadata: Metadata = {
  title: `Beginning Balance Uploader | ${AppName}`,
};

export default function Page() {
  return <BeginningBalanceUploaderOverviewPage />;
}
