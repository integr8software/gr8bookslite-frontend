import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { TransactionUploaderOverviewPage } from "@gr8books/frontend/products/books/ui/others/transaction-uploader/TransactionUploaderOverviewPage";

export const metadata: Metadata = { title: `Transaction Uploader | ${AppName}` };

export default function Page() {
  return <TransactionUploaderOverviewPage />;
}
