import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { TransactionUploaderActionPage } from "@gr8books/frontend/products/books/ui/others/transaction-uploader/TransactionUploaderActionPage";

export const metadata: Metadata = { title: `Add Transaction Upload | ${AppName}` };

export default function Page() {
  return <TransactionUploaderActionPage />;
}
