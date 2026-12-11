import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { BeginningBalanceUploaderActionPage } from "@gr8books/frontend/products/books/ui/other-transactions/beginning-balance-uploader/action/BeginningBalanceUploaderActionPage";

export const metadata: Metadata = {
  title: `Add Beginning Balance | ${AppName}`,
};

export default function AddPage() {
  return <BeginningBalanceUploaderActionPage mode="add" />;
}
