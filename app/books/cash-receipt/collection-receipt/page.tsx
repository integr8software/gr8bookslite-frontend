import type { Metadata } from "next";
import { AppName } from "@gr8books/shared/constants/app/AppConstants";
import { CollectionReceiptListPage } from "@gr8books/books/ui/cash-receipt/collection-receipt/overview/CollectionReceiptListPage";

const PageTitle = "Collection Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptCollectionReceiptPage() {
  return <CollectionReceiptListPage />;
}
