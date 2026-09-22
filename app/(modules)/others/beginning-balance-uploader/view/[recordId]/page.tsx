import type { Metadata } from "next";
import { AppName } from "@/app/src/constants/shared/app/AppConstants";
import { BeginningBalanceUploaderActionPage } from "@/app/src/ui/modules/others/beginning-balance-uploader/action/BeginningBalanceUploaderActionPage";

export const metadata: Metadata = {
  title: `View Beginning Balance | ${AppName}`,
};

export default function ViewPage() {
  return <BeginningBalanceUploaderActionPage mode="view" />;
}
