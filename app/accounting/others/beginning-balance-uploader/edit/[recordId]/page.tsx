import type { Metadata } from "next";
import { AppName } from "@/app/src/shared/constants/app/AppConstants";
import { BeginningBalanceUploaderActionPage } from "@/app/src/products/accounting/ui/others/beginning-balance-uploader/action/BeginningBalanceUploaderActionPage";

export const metadata: Metadata = {
  title: `Edit Beginning Balance | ${AppName}`,
};

export default function EditPage() {
  return <BeginningBalanceUploaderActionPage mode="edit" />;
}
