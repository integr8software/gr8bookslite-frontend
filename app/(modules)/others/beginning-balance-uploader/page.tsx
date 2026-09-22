import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { BeginningBalanceUploaderOverviewPage } from "@/app/src/ui/modules/others/beginning-balance-uploader/overview/BeginningBalanceUploaderOverviewPage";

export const metadata: Metadata = {
  title: `Beginning Balance Uploader | ${AppName}`,
};

export default function Page() {
  return <BeginningBalanceUploaderOverviewPage />;
}
