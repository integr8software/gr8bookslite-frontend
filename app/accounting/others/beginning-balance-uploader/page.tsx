import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { BeginningBalanceUploaderOverviewPage } from "@/app/src/products/accounting/ui/others/beginning-balance-uploader/overview/BeginningBalanceUploaderOverviewPage";

export const metadata: Metadata = {
  title: `Beginning Balance Uploader | ${AppName}`,
};

export default function Page() {
  return <BeginningBalanceUploaderOverviewPage />;
}
