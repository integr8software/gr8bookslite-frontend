import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CollectionReceiptListPage } from "@gr8books/frontend/products/books/ui/cash-receipts/collection-receipt/overview/CollectionReceiptListPage";

const PageTitle = "Collection Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptCollectionReceiptPage() {
  return <CollectionReceiptListPage />;
}
