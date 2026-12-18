import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { TransactionUploaderHistoryPage } from "@gr8books/frontend/products/books/ui/others/transaction-uploader/TransactionUploaderHistoryPage";

export const metadata: Metadata = { title: `Transaction Upload | ${AppName}` };

export default async function Page({ params }: { params: Promise<{ recordId: string }> }) {
  const { recordId } = await params;
  return <TransactionUploaderHistoryPage recordId={recordId} />;
}
