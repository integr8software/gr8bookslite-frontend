import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BeginningBalanceUploaderActionPage } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/action/BeginningBalanceUploaderActionPage";

export const metadata: Metadata = {
  title: `View Beginning Balance | ${AppName}`,
};

export default function ViewPage() {
  return <BeginningBalanceUploaderActionPage mode="view" />;
}
