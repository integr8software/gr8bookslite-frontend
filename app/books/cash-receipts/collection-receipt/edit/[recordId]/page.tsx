import type { Metadata } from "next";
import { AppName } from "@gr8books/frontend/shared/constants/app/AppConstants";
import { CollectionReceiptActionPage } from "@gr8books/frontend/products/books/ui/cash-receipts/collection-receipt/form/CollectionReceiptActionPage";

const PageTitle = "Edit Collection Receipt";

export const metadata: Metadata = {
  title: `${PageTitle} | ${AppName}`,
  description: `${PageTitle} page for ${AppName}.`,
};

export default function CashReceiptCollectionReceiptEditPage() {
  return <CollectionReceiptActionPage />;
}
